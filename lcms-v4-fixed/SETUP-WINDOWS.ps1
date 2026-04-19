Write-Host "===================================" -ForegroundColor Cyan
Write-Host " LCMS Frontend - Windows Setup" -ForegroundColor Cyan
Write-Host "===================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "[1/2] Paketlar o'rnatilmoqda..." -ForegroundColor Yellow
npm install

if ($LASTEXITCODE -ne 0) {
    Write-Host "XATO: npm install muvaffaqiyatsiz!" -ForegroundColor Red
    Read-Host "Davom etish uchun Enter bosing"
    exit 1
}

Write-Host ""
Write-Host "[2/2] Server ishga tushirilmoqda..." -ForegroundColor Yellow
Write-Host ""
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Green
Write-Host "Backend:  http://localhost:3000" -ForegroundColor Green
Write-Host ""
Write-Host "To'xtatish uchun: Ctrl+C" -ForegroundColor Gray
Write-Host ""

npm run dev
