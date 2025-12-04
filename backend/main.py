from fastapi import FastAPI, WebSocket, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any

from orchestrator import Orchestrator
from models import AgentConfig, Message, ConversationTrace, SystemConfig
from config import ConfigManager

import logging
import traceback

# Configure logging
logging.basicConfig(filename='backend.log', level=logging.INFO, format='%(asctime)s %(levelname)s:%(message)s')

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Orchestrator instance for the demo
try:
    orchestrator = Orchestrator()
except Exception as e:
    logging.error(f"Failed to initialize Orchestrator: {e}\n{traceback.format_exc()}")
    raise e

class ChatRequest(BaseModel):
    message: str

@app.post("/chat", response_model=Message)
async def chat(request: ChatRequest):
    try:
        logging.info(f"Received chat request: {request.message}")
        return await orchestrator.process_message(request.message)
    except Exception as e:
        logging.error(f"Error processing message: {e}\n{traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/config", response_model=SystemConfig)
def get_config():
    return orchestrator.config_manager.config

@app.post("/config")
def update_config(config: SystemConfig):
    global orchestrator
    # Convert Pydantic model to dict for saving
    config_dict = config.model_dump()
    orchestrator.config_manager.save_config(config_dict)
    # Reload orchestrator
    try:
        orchestrator = Orchestrator()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to reload orchestrator: {str(e)}")
    return {"status": "updated"}

@app.get("/trace", response_model=ConversationTrace)
def get_trace():
    return orchestrator.get_trace()

@app.get("/logs")
def get_logs():
    return orchestrator.logs

@app.get("/guardians")
def get_guardians():
    return [g.config for g in orchestrator.guardians]

@app.get("/models")
async def get_models(provider: str = "ollama"):
    from openai import AsyncOpenAI
    import os
    
    base_url = ""
    api_key = "nopass"
    
    if provider == "ollama":
        base_url = 'http://localhost:11434/v1'
        api_key = 'ollama'
    elif provider == "lmstudio":
        base_url = 'http://10.5.0.2:1234/v1'
        api_key = 'lmstudio'
    elif provider == "openai":
        # For OpenAI, we rely on env vars or default
        return {"models": ["gpt-4o", "gpt-4-turbo", "gpt-3.5-turbo"]}
        
    try:
        client = AsyncOpenAI(base_url=base_url, api_key=api_key)
        models = await client.models.list()
        return {"models": [m.id for m in models.data]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
