@echo off
chcp 65001 >nul
title Toshkent: Zulmatdagi Qalqon v3.0
echo =====================================================================
echo   TOSHKENT: ZULMATDAGI QALQON — v3.0 SERVER
echo =====================================================================
echo.
if not exist "node_modules" (
    echo [1/2] Paketlar o'rnatilmoqda: npm install...
    call npm install
    if errorlevel 1 (
        echo XATO: Node.js o'rnatilmagan yoki npm xato berdi!
        pause
        exit /b 1
    )
)
echo [2/2] Server ishga tushirilmoqda: http://localhost:2567
echo Boshqa kompyuterlar: https://SERVER-IP:2568
echo 15 ta tugun (B01-B15), RippleEngine va B-model Fog-of-War faol.
echo.
call npm run dev
pause
