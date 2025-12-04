@echo off
echo Starting Safe Chat Demo...

start "Backend" cmd /k "cd backend && venv\Scripts\activate && uvicorn main:app --reload --port 8000"
start "Frontend" cmd /k "cd frontend && npm run dev"

echo Services started.
echo Backend: http://localhost:8000
echo Frontend: http://localhost:5173
pause
