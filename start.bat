@echo off
echo Starting SpendLens...

echo Starting Database...
docker compose up -d

echo Starting Backend...
start cmd /k "cd backend && venv\Scripts\activate && uvicorn app.main:app --reload --port 8000"

echo Starting Frontend...
start cmd /k "cd frontend && npm start"

echo All services started!
echo Open http://localhost:3000 in your browser
pause