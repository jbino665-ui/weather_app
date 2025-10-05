# Quick test - one location at a time

Write-Host "`nTesting Miami..." -ForegroundColor Yellow
try {
    $miami = Invoke-RestMethod -Uri "http://localhost:5000/api/weather/weekly?lat=25.7&lon=-80.1" -TimeoutSec 40
    Write-Host "Miami Temp: $([math]::Round($miami.days[0].temperature, 1)) C" -ForegroundColor Green
} catch {
    Write-Host "Miami failed: $_" -ForegroundColor Red
}