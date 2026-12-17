@echo off
setlocal

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\build-win-exe.ps1"
if errorlevel 1 (
  echo.
  echo Build failed. See error above.
  pause
  exit /b 1
)

echo.
echo Done! Double-click dist\MultiverseCodex.exe to launch offline.
pause
