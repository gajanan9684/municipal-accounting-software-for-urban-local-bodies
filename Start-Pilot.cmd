@echo off
setlocal
cd /d "%~dp0"
set "NODE=node"
if exist "runtime\node.exe" set "NODE=%CD%\runtime\node.exe"
"%NODE%" -e "process.exit(Number(process.versions.node.split('.')[0]) >= 24 ? 0 : 1)" >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 24 or later, or copy the runtime folder from your existing desktop release.
  pause
  exit /b 1
)
set "NAGAR_PORT=41870"
set "NAGAR_DATA_DIR=%CD%\pilot-data"
echo Open http://127.0.0.1:41870/ in Edge after the offline service starts.
echo Pilot records are stored in pilot-data. Keep this window open.
"%NODE%" app\server.cjs
pause
