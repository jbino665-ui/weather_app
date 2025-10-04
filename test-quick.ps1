# Quick Test Script for NASA Weather Dashboard
# This script performs basic checks to verify the application is ready to run

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "🧪 NASA Weather Dashboard Quick Test" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$allPassed = $true

# Test 1: Check Node.js installation
Write-Host "Test 1: Checking Node.js installation..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js installed: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js is NOT installed" -ForegroundColor Red
    Write-Host "   Download from: https://nodejs.org/" -ForegroundColor Gray
    $allPassed = $false
}

# Test 2: Check npm installation
Write-Host "`nTest 2: Checking npm installation..." -ForegroundColor Yellow
try {
    $npmVersion = npm --version
    Write-Host "✅ npm installed: $npmVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ npm is NOT installed" -ForegroundColor Red
    $allPassed = $false
}

# Test 3: Check backend dependencies
Write-Host "`nTest 3: Checking backend dependencies..." -ForegroundColor Yellow
if (Test-Path "c:\Users\LENOVO\Downloads\Nasa\node_modules") {
    Write-Host "✅ Backend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "❌ Backend dependencies NOT installed" -ForegroundColor Red
    Write-Host "   Run: npm install" -ForegroundColor Gray
    $allPassed = $false
}

# Test 4: Check frontend dependencies
Write-Host "`nTest 4: Checking frontend dependencies..." -ForegroundColor Yellow
if (Test-Path "c:\Users\LENOVO\Downloads\Nasa\client\node_modules") {
    Write-Host "✅ Frontend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "❌ Frontend dependencies NOT installed" -ForegroundColor Red
    Write-Host "   Run: cd client; npm install" -ForegroundColor Gray
    $allPassed = $false
}

# Test 5: Check required files
Write-Host "`nTest 5: Checking required files..." -ForegroundColor Yellow
$requiredFiles = @(
    "c:\Users\LENOVO\Downloads\Nasa\server\index.js",
    "c:\Users\LENOVO\Downloads\Nasa\server\services\nasaAPI.js",
    "c:\Users\LENOVO\Downloads\Nasa\server\services\probability.js",
    "c:\Users\LENOVO\Downloads\Nasa\server\services\export.js",
    "c:\Users\LENOVO\Downloads\Nasa\server\routes\weather.js",
    "c:\Users\LENOVO\Downloads\Nasa\server\routes\export.js",
    "c:\Users\LENOVO\Downloads\Nasa\client\src\App.js",
    "c:\Users\LENOVO\Downloads\Nasa\client\src\components\Dashboard.jsx",
    "c:\Users\LENOVO\Downloads\Nasa\client\src\components\MapSelector.jsx",
    "c:\Users\LENOVO\Downloads\Nasa\client\src\services\api.js"
)

$missingFiles = @()
foreach ($file in $requiredFiles) {
    if (-not (Test-Path $file)) {
        $missingFiles += $file
    }
}

if ($missingFiles.Count -eq 0) {
    Write-Host "✅ All required files present" -ForegroundColor Green
} else {
    Write-Host "❌ Missing files:" -ForegroundColor Red
    foreach ($file in $missingFiles) {
        Write-Host "   - $file" -ForegroundColor Gray
    }
    $allPassed = $false
}

# Test 6: Check .env file
Write-Host "`nTest 6: Checking .env file..." -ForegroundColor Yellow
if (Test-Path "c:\Users\LENOVO\Downloads\Nasa\.env") {
    Write-Host "✅ .env file exists" -ForegroundColor Green
} else {
    Write-Host "⚠️  .env file not found (optional)" -ForegroundColor Yellow
    Write-Host "   Application will use DEMO_KEY" -ForegroundColor Gray
}

# Test 7: Check port availability
Write-Host "`nTest 7: Checking port availability..." -ForegroundColor Yellow

# Check port 5000
$port5000InUse = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue
if ($port5000InUse) {
    Write-Host "⚠️  Port 5000 is in use (backend may already be running)" -ForegroundColor Yellow
} else {
    Write-Host "✅ Port 5000 is available" -ForegroundColor Green
}

# Check port 3000
$port3000InUse = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
if ($port3000InUse) {
    Write-Host "⚠️  Port 3000 is in use (frontend may already be running)" -ForegroundColor Yellow
} else {
    Write-Host "✅ Port 3000 is available" -ForegroundColor Green
}

# Test 8: Check internet connectivity
Write-Host "`nTest 8: Checking internet connectivity..." -ForegroundColor Yellow
try {
    $response = Test-Connection -ComputerName "8.8.8.8" -Count 1 -Quiet
    if ($response) {
        Write-Host "✅ Internet connection available" -ForegroundColor Green
    } else {
        Write-Host "❌ No internet connection" -ForegroundColor Red
        Write-Host "   Internet required for NASA API and map tiles" -ForegroundColor Gray
        $allPassed = $false
    }
} catch {
    Write-Host "⚠️  Could not verify internet connection" -ForegroundColor Yellow
}

# Summary
Write-Host "`n========================================" -ForegroundColor Cyan
if ($allPassed) {
    Write-Host "✅ ALL TESTS PASSED!" -ForegroundColor Green
    Write-Host "`nYour application is ready to run!" -ForegroundColor Green
    Write-Host "`nNext steps:" -ForegroundColor Cyan
    Write-Host "1. Start backend:  npm start" -ForegroundColor White
    Write-Host "2. Start frontend: cd client; npm start" -ForegroundColor White
    Write-Host "3. Open browser:   http://localhost:3000" -ForegroundColor White
    Write-Host "`nOr use quick start: .\start.ps1" -ForegroundColor Yellow
} else {
    Write-Host "❌ SOME TESTS FAILED" -ForegroundColor Red
    Write-Host "`nPlease fix the issues above before running the application." -ForegroundColor Yellow
    Write-Host "Refer to SETUP.md for detailed instructions." -ForegroundColor Gray
}
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""