@echo off
echo Starting AI Power Engineering System...

start "Backend API" "C:\Users\Marina Liberman\AppData\Local\Programs\Python\Python314-32\python.exe" -m uvicorn backend.main:app --reload

echo Backend started.
echo Starting Frontend...

cd frontend
echo Running: npm run dev
npm run dev

pause
