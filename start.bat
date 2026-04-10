@echo off
echo ================================================
echo   AI Resume Screening - Application Starter
echo ================================================
echo.

echo [1/2] Starting Backend Server (port 5000)...
start "Backend - AI Resume Screening" /D "%~dp0" cmd /k "node server.js"

echo Waiting for backend to initialize...
timeout /t 4 /nobreak > nul

echo [2/2] Starting Frontend Dev Server (port 3000)...
start "Frontend - AI Resume Screening" /D "%~dp0client" cmd /k "npx vite --port 3000"

echo.
echo Waiting for frontend to initialize...
timeout /t 6 /nobreak > nul

echo.
echo ================================================
echo   Servers started! Opening browser...
echo ================================================
echo   Backend:  http://localhost:5000
echo   Frontend: http://localhost:3000
echo ================================================
echo.

start "" http://localhost:3000

echo Press any key to close this window.
echo (The servers will keep running in their own windows)
pause > nul
