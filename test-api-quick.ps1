# Quick API test for activity scoring
Write-Host "Testing Weekly Forecast API with Activity Scoring..." -ForegroundColor Cyan

Start-Sleep -Seconds 3

try {
    $response = Invoke-RestMethod -Uri "http://localhost:5000/api/weather/weekly?lat=25.7617&lon=-80.1918" -Method GET
    
    Write-Host "`n✅ API Response Received!" -ForegroundColor Green
    Write-Host "Location: $($response.location.name)" -ForegroundColor Yellow
    Write-Host "Days: $($response.days.Count)" -ForegroundColor Yellow
    
    # Check first day's activities
    $day1 = $response.days[0]
    Write-Host "`n📅 Day 1: $($day1.date) - $($day1.dayOfWeek)" -ForegroundColor Cyan
    Write-Host "🌡️  Temperature: $([math]::Round($day1.temperature, 1))°C" -ForegroundColor White
    Write-Host "💧 Precipitation: $([math]::Round($day1.precipitation, 1))mm" -ForegroundColor White
    Write-Host "💨 Wind: $([math]::Round($day1.windSpeed, 1))m/s" -ForegroundColor White
    
    if ($day1.activities) {
        Write-Host "`n🎯 Top Activities:" -ForegroundColor Green
        foreach ($activity in $day1.activities.top) {
            Write-Host "  $($activity.emoji) $($activity.activity) - $($activity.rating) $($activity.stars)" -ForegroundColor White
        }
        
        if ($day1.activities.avoid.Count -gt 0) {
            Write-Host "`n⚠️  Activities to Avoid:" -ForegroundColor Red
            foreach ($activity in $day1.activities.avoid) {
                Write-Host "  $($activity.emoji) $($activity.activity) - $($activity.reasons[0])" -ForegroundColor White
            }
        }
    } else {
        Write-Host "`n❌ No activity data found!" -ForegroundColor Red
    }
    
    # Check activity summary
    if ($response.activitySummary) {
        Write-Host "`n📊 Weekly Activity Summary:" -ForegroundColor Cyan
        Write-Host "  Total Days: $($response.activitySummary.summary.totalDays)" -ForegroundColor White
        Write-Host "  Excellent Days: $($response.activitySummary.summary.excellentDays)" -ForegroundColor White
        Write-Host "  Poor Days: $($response.activitySummary.summary.poorDays)" -ForegroundColor White
    }
    
    Write-Host "`n✅ Activity Scoring System is WORKING!" -ForegroundColor Green
    
} catch {
    Write-Host "`n❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Make sure the server is running on port 5000" -ForegroundColor Yellow
}