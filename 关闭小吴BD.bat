@echo off
cd /d "%~dp0"
title Stop Xiaowu BD Workbench

where pwsh.exe >nul 2>nul
if %errorlevel%==0 (
  set "XIAOWU_PS=pwsh.exe"
) else (
  set "XIAOWU_PS=powershell.exe"
)

%XIAOWU_PS% -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\stop-local.ps1"
set "XIAOWU_EXIT=%errorlevel%"
pause
exit /b %XIAOWU_EXIT%
