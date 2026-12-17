@echo off
title Smart Room Launcher
echo Starting Smart Room local server at http://localhost:8765/
start "" "http://localhost:8765/index.html"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 8765
