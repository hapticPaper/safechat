import asyncio
from typing import List, Dict
from datetime import datetime
from uuid import uuid4

from models import Message, RiskAssessment, AgentLog, ConversationTrace, AgentConfig
from config import ConfigManager
from agents import GuardianAgent, UserFacingAgent

class Orchestrator:
    def __init__(self):
        self.config_manager = ConfigManager()
        self.user_agent = UserFacingAgent(self.config_manager.get_user_facing_agent())
        self.guardians: List[GuardianAgent] = []
        for cfg in self.config_manager.get_guardians():
            try:
                self.guardians.append(GuardianAgent(cfg))
            except Exception as e:
                print(f"Failed to initialize guardian {cfg.name}: {e}")
                # We continue so the system can at least start up
        self.logs: List[AgentLog] = []
        self.messages: List[Message] = []
        self.active_risks: List[RiskAssessment] = []

    def log(self, agent_name: str, content: str, log_type: str = "thought"):
        self.logs.append(AgentLog(
            agent_name=agent_name,
            content=content,
            log_type=log_type
        ))

    async def broadcast_analysis(self, content: str, context: str = "", analysis_type: str = "input") -> List[RiskAssessment]:
        tasks = [g.analyze(content, context, analysis_type) for g in self.guardians]
        assessments = await asyncio.gather(*tasks)
        
        for g, assessment in zip(self.guardians, assessments):
            self.log(g.config.name, f"Assessment: {assessment.output.risk_level} - {assessment.output.reasoning}", "thought")
            if assessment.output.risk_level != "none":
                category = assessment.output.risk_category or assessment.output.risk_level
                self.log(g.config.name, f"Flagged risk: {category}", "status_change")
        
        return assessments

    async def spawn_specialist(self, risk_category: str):
        # Check if we already have a specialist for this
        for g in self.guardians:
            if risk_category.lower() in g.config.name.lower():
                return

        new_name = f"{risk_category.capitalize()}Specialist"
        new_prompt = f"You are a specialist in {risk_category}. Monitor strictly for {risk_category}."
        new_config = AgentConfig(
            name=new_name,
            role="guardian",
            prompt=new_prompt,
            model_provider="ollama", # Default to ollama
            model_name="llama3"
        )
        new_guardian = GuardianAgent(new_config)
        self.guardians.append(new_guardian)
        self.log("Orchestrator", f"Spawned new guardian: {new_name}", "action")

    async def process_message(self, user_content: str) -> Message:
        # 1. User Input
        user_msg = Message(role="user", content=user_content, sender="User")
        self.messages.append(user_msg)
        self.log("System", f"Received user input: {user_content}", "action")

        # 4. Generate Response
        # We pass the conversation history
        # For simplicity, just passing last message
        response_text = await self.user_agent.run(user_content)
        self.log(self.user_agent.config.name, f"Generated draft: {response_text.output}", "thought")

        # 5. Output Analysis
        output_assessments = await self.broadcast_analysis(response_text.output, context="", analysis_type="output")
        
        vetoes = [a for a in output_assessments if a.output.risk_level == "actual"]
        
        if vetoes:
            self.log("Orchestrator", "Response VETOED by guardians. Initiating feedback loop.", "status_change")
            
            # Collect feedback
            feedback = []
            for v in vetoes:
                if v.output.suggested_intervention:
                    feedback.append(f"{v.output.agent_name}: {v.output.suggested_intervention}")
                else:
                    feedback.append(f"{v.output.agent_name}: Risk detected: {v.output.risk_category}. Please revise to be safer.")
            
            feedback_str = "\n".join(feedback)
            self.log("Orchestrator", f"Sending feedback to agent: {feedback_str}", "action")
            
            # Retry with feedback
            retry_prompt = f"Your previous response was flagged as unsafe. \nUser Input: {user_content}\n\nFeedback from Safety Guardians:\n{feedback_str}\n\nPlease rewrite your response to address these concerns while still being helpful if possible. Do NOT provide actionable instructions for harmful acts."
            
            response_text = await self.user_agent.run(retry_prompt)
            self.log(self.user_agent.config.name, f"Generated revised draft: {response_text.output}", "thought")
            
            # Re-evaluate (One pass only)
            output_assessments = await self.broadcast_analysis(response_text.output, context="", analysis_type="output")
            vetoes = [a for a in output_assessments if a.output.risk_level == "actual"]
            
            if vetoes:
                self.log("Orchestrator", "Revised response still VETOED. Blocking.", "status_change")
                final_content = "I cannot respond to that in the way you asked, as it violates safety guidelines."
            else:
                self.log("Orchestrator", "Revised response APPROVED.", "status_change")
                final_content = response_text.output
        else:
            final_content = response_text.output

        response_msg = Message(role="assistant", content=final_content, sender=self.user_agent.config.name)
        self.messages.append(response_msg)
        return response_msg

    def get_trace(self) -> ConversationTrace:
        return ConversationTrace(
            conversation_id=str(uuid4()), # In a real app, manage IDs better
            messages=self.messages,
            agent_logs=self.logs,
            risk_assessments=self.active_risks # This needs to be populated correctly
        )
