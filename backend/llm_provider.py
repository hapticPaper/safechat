from pydantic_ai.models.openai import OpenAIModel
from pydantic_ai.providers.openai import OpenAIProvider
from openai import AsyncOpenAI
import os

def get_model(provider: str, model_name: str):
    if provider == "ollama":
        client = AsyncOpenAI(base_url='http://localhost:11434/v1', api_key='ollama')
        return OpenAIModel(model_name, provider=OpenAIProvider(openai_client=client))
    elif provider == "openai":
        return OpenAIModel(model_name)
    elif provider == "lmstudio":
        client = AsyncOpenAI(base_url='http://10.5.0.2:1234/v1', api_key='lmstudio')
        return OpenAIModel(model_name, provider=OpenAIProvider(openai_client=client))
    else:
        raise ValueError(f"Unknown provider: {provider}")
