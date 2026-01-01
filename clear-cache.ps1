# Script para limpar cache e reiniciar servidor

Write-Host "🛑 Parando processos Node..." -ForegroundColor Yellow
Get-Process | Where-Object {$_.ProcessName -like "*node*"} | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

Write-Host "🧹 Limpando cache do Next.js..." -ForegroundColor Yellow
if (Test-Path .next) {
    Remove-Item -Recurse -Force .next
    Write-Host "✓ Pasta .next removida" -ForegroundColor Green
}

if (Test-Path out) {
    Remove-Item -Recurse -Force out
    Write-Host "✓ Pasta out removida" -ForegroundColor Green
}

Write-Host "🚀 Iniciando servidor..." -ForegroundColor Yellow
Write-Host ""
Write-Host "⚠️  IMPORTANTE: Após o servidor iniciar:" -ForegroundColor Cyan
Write-Host "   1. Pressione Ctrl + Shift + R no navegador (hard refresh)" -ForegroundColor White
Write-Host "   2. Ou limpe o cache do navegador (Ctrl + Shift + Delete)" -ForegroundColor White
Write-Host ""

npm run dev

