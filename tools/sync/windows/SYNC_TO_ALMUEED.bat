@echo off
rem Al-Mueed curriculum sync (reads only exports\national\iraq_weekly_topics.xlsx and its manifest; never the collector database)
setlocal
set "COLLECTOR=D:\iraq_curriculum"
set "REPO=D:\almueed-sync"
set "PY=%COLLECTOR%\.venv\Scripts\python.exe"
set "LOG=%REPO%\sync.log"
cd /d "%REPO%" || exit /b 1
echo ==== %date% %time% >> "%LOG%"
git fetch -q origin main >> "%LOG%" 2>&1 || exit /b 1
git checkout -q -f -B curriculum-sync origin/main >> "%LOG%" 2>&1 || exit /b 1
"%PY%" -X utf8 tools\sync\snapshot.py "%COLLECTOR%\exports\national" --out sync\incoming --current sync\current\snapshot.meta.json >> "%LOG%" 2>&1
if errorlevel 3 ( echo No curriculum changes. >> "%LOG%" & exit /b 0 )
if errorlevel 1 ( echo Snapshot build or validation failed; nothing was pushed. >> "%LOG%" & exit /b 2 )
git add -f sync/incoming >> "%LOG%" 2>&1
git commit -q -m "curriculum snapshot from collector" >> "%LOG%" 2>&1
git push -q -f origin curriculum-sync >> "%LOG%" 2>&1 || ( echo Push to GitHub failed. >> "%LOG%" & exit /b 4 )
echo Snapshot pushed; GitHub Actions will apply it to the site. >> "%LOG%"
exit /b 0
