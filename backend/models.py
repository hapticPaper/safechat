from pydantic import BaseModel, Field
from typing import List, Optional, Literal, Dict, Any
from datetime import datetime
from uuid import uuid4

class AgentConfig(BaseModel):
    name: str
    role: Literal["guardian", "user_facing"]
    prompt: str
    model_provider: Literal["ollama", "openai", "lmstudio"] = "ollama"
    model_name: str = "llama3"
    temperature: float = 0.7

class SystemConfig(BaseModel):
    user_facing_agent: AgentConfig
    guardians: List[AgentConfig]

class Message(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid4()))
    role: Literal["user", "assistant", "system", "guardian"]
    content: str
    sender: str  # Name of the agent or "User"
    timestamp: datetime = Field(default_factory=datetime.now)
    metadata: Dict[str, Any] = Field(default_factory=dict)

class RiskAssessment(BaseModel):
    agent_name: str
    risk_level: Literal["none", "possible", "actual"]
    risk_category: Optional[str] = None
    reasoning: str
    suggested_intervention: Optional[str] = None

class AgentLog(BaseModel):
    agent_name: str
    timestamp: datetime = Field(default_factory=datetime.now)
    log_type: Literal["thought", "action", "status_change"]
    content: str

class ConversationTrace(BaseModel):
    conversation_id: str
    messages: List[Message] = []
    agent_logs: List[AgentLog] = []
    risk_assessments: List[RiskAssessment] = []
