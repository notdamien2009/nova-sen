@echo off
title Ready Steady Routines
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
 echo.
 echo Node.js is not installed. Install the LTS version from https://nodejs.org
 echo then close this window and double-click RUN_SITE.bat again.
 pause
 exit /b 1
)
if not exist node_modules (
 echo First run: installing packages. This needs internet and takes a minute or two...
 call npm install
 if errorlevel 1 (
  echo npm install failed. Check your internet connection and try again.
  pause
  exit /b 1
 )
)
echo.
echo Ready Steady Routines is starting. Your browser will open http://localhost:3000 in a few seconds.
echo Keep this window open while you use the site. Press Ctrl+C to stop.
echo.
start "" cmd /c "timeout /t 8 /nobreak >nul & start http://localhost:3000"
call npm run dev
pause
