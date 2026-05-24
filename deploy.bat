@echo off
echo ==================================================
echo OBS System - Production Migration Script
echo ==================================================

echo.
echo [1/3] Copying environment configurations...
if not exist ".env" (
    copy ".env.example" ".env"
    echo Created .env from .env.example. Please MUST edit .env and add your valid API Keys before deploying.
) else (
    echo .env already exists. Skipping.
)

echo.
echo [2/3] Building production images...
docker-compose build --no-cache

echo.
echo [3/3] Starting OBS System in detached mode...
docker-compose up -d

echo.
echo ==================================================
echo   Deployment Complete!
echo   Frontend: http://localhost
echo   Backend:  http://localhost:8000
echo ==================================================
pause
