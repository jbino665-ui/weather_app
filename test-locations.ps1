# Test script to verify location-based weather variance

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "TESTING LOCATION-BASED WEATHER VARIANCE" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Test Miami (Tropical)
Write-Host "1. Testing MIAMI (25.7N, -80.1W) - Tropical" -ForegroundColor Yellow
$miami = Invoke-RestMethod -Uri "http://localhost:5000/api/weather/weekly?lat=25.7&lon=-80.1" -Method Get
$miamiTemp = [math]::Round($miami.days[0].temperature, 1)
$miamiPrecip = [math]::Round($miami.days[0].precipitation, 1)
Write-Host "   Temperature: $miamiTemp C" -ForegroundColor Green
Write-Host "   Precipitation: $miamiPrecip mm" -ForegroundColor Green

Start-Sleep -Seconds 2

# Test New York (Mid-latitude)
Write-Host "`n2. Testing NEW YORK (40.7N, -74.0W) - Mid-latitude" -ForegroundColor Yellow
$ny = Invoke-RestMethod -Uri "http://localhost:5000/api/weather/weekly?lat=40.7&lon=-74.0" -Method Get
$nyTemp = [math]::Round($ny.days[0].temperature, 1)
$nyPrecip = [math]::Round($ny.days[0].precipitation, 1)
Write-Host "   Temperature: $nyTemp C" -ForegroundColor Green
Write-Host "   Precipitation: $nyPrecip mm" -ForegroundColor Green

Start-Sleep -Seconds 2

# Test Anchorage (High-latitude)
Write-Host "`n3. Testing ANCHORAGE (61.2N, -149.9W) - High-latitude" -ForegroundColor Yellow
$ak = Invoke-RestMethod -Uri "http://localhost:5000/api/weather/weekly?lat=61.2&lon=-149.9" -Method Get
$akTemp = [math]::Round($ak.days[0].temperature, 1)
$akPrecip = [math]::Round($ak.days[0].precipitation, 1)
Write-Host "   Temperature: $akTemp C" -ForegroundColor Green
Write-Host "   Precipitation: $akPrecip mm" -ForegroundColor Green

# Compare results
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "COMPARISON RESULTS" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

Write-Host "`nTemperature Comparison:" -ForegroundColor White
Write-Host "   Miami:     $miamiTemp C" -ForegroundColor White
Write-Host "   New York:  $nyTemp C" -ForegroundColor White
Write-Host "   Anchorage: $akTemp C" -ForegroundColor White

$diff = [math]::Round($miamiTemp - $akTemp, 1)
Write-Host "`n   Difference (Miami - Anchorage): $diff C" -ForegroundColor Magenta

# Verdict
Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "VERDICT" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

if ($diff -gt 15) {
    Write-Host "✅ SUCCESS! Locations show significant temperature variance ($diff C)" -ForegroundColor Green
    Write-Host "   The bug is FIXED - different locations get different weather data!" -ForegroundColor Green
} elseif ($diff -gt 5) {
    Write-Host "⚠️  PARTIAL SUCCESS: Some variance detected ($diff C)" -ForegroundColor Yellow
    Write-Host "   Expected difference: >15C for tropical vs high-latitude" -ForegroundColor Yellow
} else {
    Write-Host "❌ FAILED: Locations still showing similar temperatures ($diff C)" -ForegroundColor Red
    Write-Host "   All locations are getting the same base values" -ForegroundColor Red
}

Write-Host "`n"