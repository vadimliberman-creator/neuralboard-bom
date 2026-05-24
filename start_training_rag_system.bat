@echo off
echo ===================================================
echo   AI Power Engineering System - STARTUP SCRIPT
echo ===================================================

set PYTHON_PATH="C:\Users\Marina Liberman\AppData\Local\Programs\Python\Python314-32\python.exe"

echo.
echo [1/4] Installing Backend Dependencies...
cd backend
%PYTHON_PATH% -m pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo Error installing backend dependencies. Trying with 'python -m pip'...
    python -m pip install -r requirements.txt
)
cd ..

echo.
echo [2/4] Installing Frontend Dependencies...
cd frontend
call npm install
cd ..

echo.
echo [3/4] Starting Backend Server...
echo [3/4] Starting Backend Server...
start "AI System Backend" cmd /k "%PYTHON_PATH% -m uvicorn backend.main:app --reload --port 8000"

echo.
echo [4/4] Starting Frontend Server...
start "AI System Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ===================================================
echo   SYSTEM STARTED SUCCESSFULLY
echo   Please wait for the frontend to open in your browser
echo   Access: http://localhost:5173 (usually)
echo ===================================================
pause
