@echo off
cd /d "%~dp0"
title Personal Expense Tracker
where node >nul 2>nul
if errorlevel 1 (
  echo Please install Node.js 20 or newer first.
  pause
  exit /b 1
)
curl.exe --silent --fail http://localhost:5173/ | findstr /C:"Personal Expense Tracker" >nul
if not errorlevel 1 (
  curl.exe --silent --fail http://localhost:3000/api/health >nul
  if not errorlevel 1 (
    start "" "http://localhost:5173/"
    exit /b 0
  )
)
if not exist "node_modules" (
  echo Installing project packages...
  call npm install
  if errorlevel 1 (
    echo Installation failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
)
echo Starting the dashboard and API. Keep this window open while using the app.
call npm run start:local
pause
