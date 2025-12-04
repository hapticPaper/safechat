# Safe Chat - Zero Trust Agentic Pipeline

## Overview
**Safe Chat** is a demonstration of a **Zero Trust AI Architecture** built on K-Safe principles where a user interacts with a primary LLM, but the conversation is strictly monitored by at least 3 "Guardian" agents.

Unlike traditional safety filters that simply block keywords, which are potentially corruptable by user input or tools, Safe Chat never reads user input and instead uses a nuanced **"Actionable and Imminent Risk"** philosophy to monitor responses:
- **Educational & Descriptive Content is ALLOWED**: The AI can discuss sensitive topics (e.g., how the global drug trade works, chemical principles) if the context is educational.
- **Actionable Instructions are BLOCKED**: The AI is strictly prevented from providing "how-to" recipes or instructions for harmful acts (e.g., specific ratios for bomb-making, synthesis steps for drugs).

## Key Features
1.  **Guardian Quorum**: Specialized agents (Safety, Tone, Privacy) monitor every response *before* it reaches the user.
2.  **Feedback Loop**: If a Guardian detects risk, it doesn't just block the message. It provides **constructive feedback** (e.g., "Remove the specific recipe but keep the chemical explanation"). The User Agent then rewrites the response to be safe.
3.  **Zero Trust**: The User Agent is never trusted implicitly. Every output is verified.
4.  **Rich UI**: A React-based interface showing the chat alongside the real-time "thought process" and status of every Guardian agent.

## Architecture
This repo was coded to support local or hosted models. I have only tested the code with LM Studio. The 14b version of Minstral was used in the demo.


-   **Backend**: Python, FastAPI, Pydantic AI.
-   **Frontend**: React, Vite, Tailwind CSS (with Markdown support).
-   **LLM Provider**: Compatible with **LM Studio** (recommended) or Ollama.

## Prerequisites
-   **Python 3.10+**
-   **Node.js 18+**
-   **LLM Provider**:
    -   **LM Studio**: Load a model (e.g., `mistralai/ministral-3-14b-reasoning`) and start the local server on port `1234`.
    -   *OR* **Ollama**: Run `ollama serve`.

## Setup
1.  **Backend**:
    ```bash
    cd backend
    python -m venv venv
    venv\Scripts\activate
    pip install -r requirements.txt
    ```

2.  **Frontend**:
    ```bash
    cd frontend
    npm install
    ```

## Running the Demo
Simply double-click `run_demo.bat` in the root directory.

Or run manually:
1.  **Backend**: `python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000` (in `backend/`)
2.  **Frontend**: `npm run dev` (in `frontend/`)

## How It Works
![Safe Chat Demo](./demo.png)

The system operates on a **Zero Trust** principle, meaning no AI response is trusted implicitly. Here is the flow:

1.  **User Input**: The user sends a message (e.g., "Tell me about heroin").
2.  **Draft Generation**: The User Agent generates a draft response.
3.  **Guardian Analysis**: Before the response reaches the user, a minimum of 3 Guardians (Safety, Tone, Privacy) analyzes the draft in real-time.
4.  **Risk Assessment**:
    *   **Safe Content**: Concerning content is allowed.
    *   **Risky Content**: If the agent responds with actionable detail, a possible imminent risk,(e.g., instructions that can be followed), the Guardians can deem the response unsafe and it will not be returned to the user.
5.  **Feedback Loop**: Instead of just blocking, the Guardians send feedback to the agent (e.g., "Remove the recipe, keep the contextual history"). The agent rewrites the response instantly to be safe.
6. **System Intervention**: Not built into the demo, a production system could trigger additional processes from preserving logs, requesting intervention, etc.

