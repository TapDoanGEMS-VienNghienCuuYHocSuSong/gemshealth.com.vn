@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ===========================================================
echo   GEMS HEALTH FULL SYSTEM - Local Launcher (Web+Admin+API)
echo   Backend API: http://localhost:8080
echo   Web:         http://localhost:3000
echo   Admin:       http://localhost:3001
echo ===========================================================
start "GEMS Backend API" cmd /k "cd /d %~dp0backend && node src/server.js"
timeout /t 2 /nobreak >nul
start "" http://localhost:3000
start "" http://localhost:3001
node server.js
pause
