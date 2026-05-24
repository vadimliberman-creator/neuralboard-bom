@echo off
set "TARGET_DIR=C:\VADIM_PROJECT"
echo ==========================================
echo Starting Project Migration (Moving to Local Disk)
echo Source: %~dp0
echo Destination: %TARGET_DIR%
echo ==========================================

echo Creating target directory...
if not exist "%TARGET_DIR%" mkdir "%TARGET_DIR%"

echo Copying files (using Robocopy)...
REM /E :: copy subdirectories, including Empty ones.
REM /XO :: eXclude Older files.
REM /R:3 :: number of Retries on failed copies.
REM /W:5 :: Wait time between retries.
robocopy "%~dp0." "%TARGET_DIR%" /E /XO /R:3 /W:5

if %ERRORLEVEL% LSS 8 (
    echo.
    echo ==========================================
    echo Migration Completed Successfully!
    echo Your project is now safe at: %TARGET_DIR%
    echo Please open VS Code and open the FOLDER at C:\VADIM_PROJECT
    echo ==========================================
) else (
    echo.
    echo ==========================================
    echo Migration Completed with ERRORS!
    echo Please check the output above.
    echo ==========================================
)
pause
