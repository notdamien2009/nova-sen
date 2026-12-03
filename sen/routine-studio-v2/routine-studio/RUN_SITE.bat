@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo Node.js is not installed. This script cannot install Node. Go to https://nodejs.org and install the LTS version. Close this window and double-click RUN_SITE.bat again.
 pause
 exit /b 1
)
if not exist node_modules (
 call npm install
 if errorlevel 1 (
  echo npm install failed. Check your internet connection.
  pause
  exit /b 1
 )
)
echo Routine Studio is starting. Open http://localhost:3000 when ready.
call npm run dev
pause
