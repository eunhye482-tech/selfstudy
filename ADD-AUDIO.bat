@echo off
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "Add-Type -AssemblyName System.Windows.Forms; $d=New-Object System.Windows.Forms.OpenFileDialog; $d.Filter='ZIP files (*.zip)|*.zip'; $d.Title='Select grade1-english-audio.zip'; if($d.ShowDialog() -ne 'OK'){exit 1}; Expand-Archive -LiteralPath $d.FileName -DestinationPath 'media/audio' -Force; $n=(Get-ChildItem 'media/audio' -Filter '*.mp3' -File).Count; Write-Host ('MP3 files: '+$n); if($n -ne 16){exit 2}"
if errorlevel 1 (echo Audio import failed. Check the original ZIP file. & pause & exit /b 1)
echo Audio import complete.
start "" "%~dp0index.html"
pause
