@echo off
echo ========================================================
echo STARTING PERSON 2 WORKSTATION (AGENTS 3 & 4)
echo ========================================================
echo Starting Backend API on http://localhost:8002 ...
start cmd /k "cd backend && python app.py"
timeout /t 3 >nul

echo Starting Frontend UI on http://localhost:5175 ...
start cmd /k "cd frontend && npm run dev"

echo Done! Open http://localhost:5175 in your browser.
