@echo off
REM One-command build for Windows
REM 1) Install Node 18+ and Git
REM 2) Run this file: it will install deps and produce a Portable EXE under dist\
echo === TubeScout Build Start ===
where node >nul 2>nul || (echo Node.js not found. Install from https://nodejs.org/ & pause & exit /b 1)
where npm >nul 2>nul || (echo npm not found. & pause & exit /b 1)
echo Installing dependencies...
npm install
echo Building Windows Portable EXE...
npm run dist:nsis
echo.
echo === Done ===
echo Check the 'dist' folder for TubeScout.exe (portable).
pause
