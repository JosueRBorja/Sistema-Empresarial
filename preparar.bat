@echo off
cd /d "%~dp0"
python -m venv .venv
if errorlevel 1 exit /b 1
".venv\Scripts\python.exe" -m pip install -r backend\requirements.txt
if errorlevel 1 exit /b 1
cd frontend
call npm install
if errorlevel 1 exit /b 1
echo Preparacion completa. Abre iniciar-backend.bat e iniciar-frontend.bat.
pause
