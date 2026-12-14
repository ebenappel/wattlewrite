@echo off
setlocal
set CSC=%WINDIR%\Microsoft.NET\Framework64\v4.0.30319\csc.exe
if not exist "%CSC%" set CSC=%WINDIR%\Microsoft.NET\Framework\v4.0.30319\csc.exe
if not exist "%CSC%" (
 echo .NET Framework C# compiler not found.
 exit /b 1
)
set OUT=%~1
if "%OUT%"=="" set OUT=%~dp0..\..\WattleWrite.exe
"%CSC%" /nologo /target:winexe /optimize+ /r:System.dll /r:System.Drawing.dll /r:System.Windows.Forms.dll /out:"%OUT%" "%~dp0..\Launch.cs"
if errorlevel 1 exit /b 1
echo Built "%OUT%"
