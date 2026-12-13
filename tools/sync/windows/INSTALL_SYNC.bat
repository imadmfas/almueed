@echo off
rem Al-Mueed curriculum sync (reads only exports\national\iraq_weekly_topics.xlsx and its manifest; never the collector database)
setlocal
set "REPO=D:\almueed-sync"
where git >nul 2>&1 || ( echo Git is not installed. Install it from https://git-scm.com and run again. & pause & exit /b 1 )
if not exist "%REPO%\.git" git clone https://github.com/imadmfas/almueed "%REPO%" || ( echo Could not clone the repository. & pause & exit /b 1 )
schtasks /Create /F /TN "AlMueed Curriculum Sync" /TR "\"%REPO%\tools\sync\windows\SYNC_TO_ALMUEED.bat\"" /SC HOURLY /MO 6 /RL LIMITED
if errorlevel 1 ( echo Could not create the scheduled task. & pause & exit /b 1 )
echo Sync scheduled every 6 hours. Running once now; if Git asks you to sign in to GitHub, sign in once.
call "%REPO%\tools\sync\windows\SYNC_TO_ALMUEED.bat"
type "%REPO%\sync.log"
pause
