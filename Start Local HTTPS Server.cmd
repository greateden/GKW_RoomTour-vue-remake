@echo off
setlocal
cd /d "%~dp0"

where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo npm.cmd was not found. Please install Node.js, then run this file again.
  pause
  exit /b 1
)

start "" "https://127.0.0.1:5173/"
npm.cmd run dev:https
