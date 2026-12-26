@echo off
cd /d "C:\Users\Vansh\.gemini\antigravity\scratch\Flick-Pos-Website\app"
start "Flick POS Website" /min cmd /c "npm.cmd run dev -- --host 127.0.0.1 --port 5173"
timeout /t 3 /nobreak >nul
start "" "http://127.0.0.1:5173"
