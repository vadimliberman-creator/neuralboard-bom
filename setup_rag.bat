@echo off
echo ===================================================
echo   RAG DEPENDENCY INSTALLER (CLAUDE EDITION)
echo ===================================================

cd backend
echo Installing pdfplumber, anthropic, python-dotenv...

set PYTHON_PATH="C:\Users\Marina Liberman\AppData\Local\Programs\Python\Python314-32\python.exe"

%PYTHON_PATH% -m pip install pdfplumber anthropic python-dotenv
if %errorlevel% neq 0 (
    echo Error installing dependencies with absolute path. Trying generic 'python'...
    python -m pip install pdfplumber anthropic python-dotenv
)

if %errorlevel% neq 0 (
    echo Error installing dependencies.
    pause
    exit /b %errorlevel%
)

echo.
echo Dependencies installed successfully!
echo You can now restart your backend server.
echo ===================================================
pause
