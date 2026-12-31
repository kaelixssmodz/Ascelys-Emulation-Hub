@echo off
cd /d "%~dp0"
where npm >nul 2>nul || (echo Install Node.js LTS first.& pause & exit /b 1)
call npm install --ignore-scripts=false
if errorlevel 1 goto fail
node node_modules\electron\install.js
if errorlevel 1 goto fail
call npx --no-install electron --version
if errorlevel 1 goto fail
echo Installation complete.
pause
exit /b 0
:fail
echo Installation failed. See the error above.
pause
exit /b 1
