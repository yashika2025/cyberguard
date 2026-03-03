@echo off
title CyberGuard Intelligence Platform
color 0A
cls

echo.
echo  ============================================================
echo   CYBERGUARD INTELLIGENCE PLATFORM v10
echo   France ^& Luxembourg Cyber Resource Hub
echo  ============================================================
echo.

:: Check backend .env exists
if not exist "backend\.env" (
    echo  [SETUP] First run detected - creating .env from example...
    copy "backend\.env.example" "backend\.env" >nul
    echo  [SETUP] Done! Edit backend\.env to add your GROQ_API_KEY for AI chat.
    echo.
)

:: Start backend
echo  [1/2] Starting backend API (FastAPI + SQLite)...
start "CyberGuard Backend" cmd /k "cd backend && python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

:: Wait for backend to initialize
echo  [   ] Waiting for backend to seed data...
timeout /t 6 /nobreak >nul

:: Start frontend
echo  [2/2] Starting frontend (React + Vite)...
start "CyberGuard Frontend" cmd /k "cd frontend && npm run dev"

:: Wait then open browser
timeout /t 4 /nobreak >nul
echo.
echo  ============================================================
echo   PLATFORM READY
echo  ============================================================
echo   Landing Page  : http://localhost:3000/home
echo   Dashboard     : http://localhost:3000
echo   AI Chatbot    : http://localhost:3000/chatbot
echo   Backend API   : http://localhost:8000/docs
echo  ============================================================
echo.
echo  Opening browser...
start http://localhost:3000/home
echo.
echo  Press any key to close this window (servers keep running)
pause >nul
