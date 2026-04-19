@echo off
echo ===================================
echo  LCMS Frontend - Windows Setup
echo ===================================
echo.

echo [1/2] Paketlar o'rnatilmoqda...
call npm install

if %errorlevel% neq 0 (
    echo XATO: npm install muvaffaqiyatsiz tugadi!
    pause
    exit /b 1
)

echo.
echo [2/2] Server ishga tushirilmoqda...
echo.
echo Frontend manzili: http://localhost:5173
echo Backend manzili:  http://localhost:3000
echo.
echo To'xtatish uchun: Ctrl+C
echo.
call npm run dev
pause
