@echo off
setlocal
pushd "%~dp0"
powershell.exe -NoProfile -File ".\Sign-Suite.ps1"
set "result=%errorlevel%"
if not "%result%"=="0" echo Signing stopped. Do not publish staging files.
popd
pause
exit /b %result%
