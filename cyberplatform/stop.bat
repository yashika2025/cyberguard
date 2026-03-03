@echo off
title Stopping CyberGuard
echo Stopping CyberGuard servers...
taskkill /FI "WINDOWTITLE eq CyberGuard Backend*" /T /F >nul 2>&1
taskkill /FI "WINDOWTITLE eq CyberGuard Frontend*" /T /F >nul 2>&1
taskkill /F /IM "uvicorn.exe" >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8000" 2^>nul') do taskkill /F /PID %%a >nul 2>&1
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":3000" 2^>nul') do taskkill /F /PID %%a >nul 2>&1
echo Done. All servers stopped.
timeout /t 2 /nobreak >nul
