@echo off
cd /d "%~dp0"
where npm >nul 2>nul || (echo Installez Node.js LTS depuis https://nodejs.org puis relancez ce fichier.& pause & exit /b 1)
call npm install
if errorlevel 1 goto fail
call npm run build
if errorlevel 1 goto fail
explorer "%~dp0dist"
pause
exit /b 0
:fail
echo La compilation a echoue. Consultez les erreurs ci-dessus.
pause
exit /b 1
