import json
from typing import List, Dict
from models import AgentConfig

class ConfigManager:
    def __init__(self, config_path: str = "config.json"):
        self.config_path = config_path
        self.config = self.load_config()

    def load_config(self) -> Dict:
        try:
            with open(self.config_path, "r") as f:
                return json.load(f)
        except FileNotFoundError:
            return {}

    def save_config(self, config: Dict):
        with open(self.config_path, "w") as f:
            json.dump(config, f, indent=2)
        self.config = config

    def get_user_facing_agent(self) -> AgentConfig:
        data = self.config.get("user_facing_agent", {})
        return AgentConfig(**data)

    def get_guardians(self) -> List[AgentConfig]:
        guardians_data = self.config.get("guardians", [])
        return [AgentConfig(**g) for g in guardians_data]

    def update_user_facing_agent(self, agent_config: AgentConfig):
        self.config["user_facing_agent"] = agent_config.dict()
        self.save_config(self.config)
