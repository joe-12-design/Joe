@echo off
echo Starting Local Biz Finder...

:: Start backend
start "Backend" cmd /k "cd /d %~dp0backend && node server.js"

:: Give backend a moment to boot
timeout /t 2 /nobreak >nul

:: Start frontend
start "Frontend" cmd /k "cd /d %~dp0frontend && npm start"

echo.
echo Both servers are starting!
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Your browser will open automatically in a few seconds.
