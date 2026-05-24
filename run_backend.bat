@echo off
echo Starting Backend Server...
"C:\Users\Marina Liberman\AppData\Local\Programs\Python\Python314-32\python.exe" -m uvicorn backend.main:app --reload
pause
