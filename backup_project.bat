@echo off
set "BACKUP_DIR=C:\Users\Marina Liberman\VADIM_BACKUP"
echo ==========================================
echo Starting Project Backup
echo Source: %~dp0
echo Destination: %BACKUP_DIR%
echo ==========================================

echo Creating backup directory...
if not exist "%BACKUP_DIR%" mkdir "%BACKUP_DIR%"

echo Copying files (using Robocopy)...
REM /E :: copy subdirectories, including Empty ones.
REM /XO :: eXclude Older files.
REM /R:3 :: number of Retries on failed copies: default is 1 million.
REM /W:5 :: Wait time between retries: default is 30 seconds.
robocopy "%~dp0." "%BACKUP_DIR%" /E /XO /R:3 /W:5

if %ERRORLEVEL% LSS 8 (
    echo.
    echo ==========================================
    echo Backup Completed Successfully!
    echo Location: %BACKUP_DIR%
    echo ==========================================
) else (
    echo.
    echo ==========================================
    echo Backup Completed with ERRORS!
    echo Please check the output above.
    echo ==========================================
)
pause
