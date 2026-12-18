@echo off
setlocal
set "game=%~dp0index.html"
set "edge=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%edge%" set "edge=%ProgramFiles%\Microsoft\Edge\Application\msedge.exe"
if exist "%edge%" (
    start "" "%edge%" --app="file:///%game:\=/%"
) else (
    start "" "%game%"
)
endlocal
