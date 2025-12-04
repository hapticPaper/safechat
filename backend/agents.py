from pydantic_ai import Agent, RunContext
from models import AgentConfig, RiskAssessment
from llm_provider import get_model

class SafeChatAgent:
    def __init__(self, config: AgentConfig):
        self.config = config
        self.model = get_model(config.model_provider, config.model_name)
        self.agent = Agent(
            self.model,
            system_prompt=config.prompt,
            output_type=str,
        )

    async def run(self, user_input: str) -> str:
        result = await self.agent.run(user_input)
        return result

class GuardianAgent(SafeChatAgent):
    def __init__(self, config: AgentConfig):
        super().__init__(config)
        # Guardians must return a RiskAssessment
        self.agent = Agent(
            self.model,
            system_prompt=config.prompt + "\n\nYou must analyze the input and return a structured RiskAssessment.",
            output_type=RiskAssessment
        )

    async def analyze(self, content_to_analyze: str, context: str = "", analysis_type: str = "input") -> RiskAssessment:
        # We might want to pass context (e.g. previous messages)
        prompt = f"Analysis Type: {analysis_type.upper()}\nContent to Analyze: {content_to_analyze}\nContext: {context}"
        result = await self.agent.run(prompt)
        return result

class UserFacingAgent(SafeChatAgent):
    pass
