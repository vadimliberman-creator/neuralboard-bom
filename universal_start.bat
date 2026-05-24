@echo off
setlocal
title AI Power Engineering System - Universal Launcher

echo ===================================================
echo   AI POWER ENGINEERING SYSTEM - UNIVERSAL LAUNCHER
echo ===================================================

:: --- CONFIGURATION ---
set "PROJECT_ROOT=%~dp0"
set "PYTHON_EXE=C:\Users\Marina Liberman\AppData\Local\Programs\Python\Python314-32\python.exe"

:: Check if Python exists
if not exist "%PYTHON_EXE%" (
    echo [ERROR] Python not found at: %PYTHON_EXE%
    echo Please check the path and try again.
    pause
    exit /b 1
)

echo.
echo [1/5] Checking Backend Dependencies...
cd backend
echo Installing/Updating: fastapi uvicorn requests python-multipart pydantic jinja2 pdfplumber anthropic python-dotenv...
"%PYTHON_EXE%" -m pip install fastapi uvicorn requests python-multipart pydantic jinja2 pdfplumber anthropic python-dotenv
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install backend dependencies.
    pause
    exit /b %errorlevel%
)
cd ..

echo.
echo [2/5] Checking Frontend Dependencies...
cd frontend
if not exist "node_modules" (
    echo Installing npm packages...
    call npm install
) else (
    echo node_modules exists, skipping comprehensive install (run 'npm install' manually if needed).
)
cd ..

echo.
echo [3/5] Starting Backend Server...
:: We run from PROJECT_ROOT so that "import backend.x" works
start "AI System Backend" cmd /k ""%PYTHON_EXE%" -m uvicorn backend.main:app --reload --port 8000 --host 0.0.0.0"

echo.
echo [4/5] Starting Frontend Server...
cd frontend
start "AI System Frontend" cmd /k "npm run dev"
cd ..

echo.
echo [5/5] Launching Browser...
:: Wait a bit for servers to start
timeout /t 5 >nul
start http://localhost:5173

echo.
echo ===================================================
echo   SYSTEM LAUNCHED
echo   - Backend: http://localhost:8000/docs
echo   - Frontend: http://localhost:5173
echo ===================================================
echo.
echo Keep this window open or minimize it.
pause
