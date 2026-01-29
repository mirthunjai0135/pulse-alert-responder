@echo off
echo ========================================
echo    PulseAlert - Starting Servers
echo ========================================
echo.

echo Starting Backend Server (Port 5000)...
start "PulseAlert Backend" cmd /k "cd /d %~dp0backend && npm run dev"

timeout /t 3 /nobreak > nul

echo Starting Frontend Server (Port 5173)...
start "PulseAlert Frontend" cmd /k "cd /d %~dp0 && npm run dev"

echo.
echo ========================================
echo    Servers Started!
echo ========================================
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173
echo.
echo Press any key to open the app in browser...
pause > nul
start http://localhost:5173
