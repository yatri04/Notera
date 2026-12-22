@echo off
setlocal
cd /d "%~dp0"
if exist ".local\tools.cmd" call ".local\tools.cmd"
powershell.exe -NoProfile -File "%~dp0start-notera.ps1"
if errorlevel 1 pause
