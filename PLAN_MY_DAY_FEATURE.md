# 📅 Plan My Day Feature - Documentation

## Overview
The "Plan My Day" feature provides personalized outdoor activity recommendations based on 7-day weather forecasts using NASA historical climate data.

## Features

### 🎯 **Activity Recommendations**
- **10 Outdoor Activities Supported:**
  - 🥾 Hiking
  - 🏃 Running
  - 🚴 Cycling
  - 🧺 Picnic
  - ⚽ Outdoor Sports
  - 📷 Photography
  - 🏖️ Beach Day
  - 🎣 Fishing
  - ⛺ Camping
  - 🌟 Stargazing

### 📊 **Smart Scoring System**
Each activity is scored (0-100) based on:
- **Temperature** - Ideal range for each activity
- **Precipitation** - Rain tolerance
- **Wind Speed** - Wind sensitivity
- **Cloud Cover** - For photography and stargazing

**Rating Scale:**
- 90-100: Excellent ⭐⭐⭐⭐⭐
- 75-89: Great ⭐⭐⭐⭐
- 60-74: Good ⭐⭐⭐
- 40-59: Fair ⭐⭐
- 0-39: Poor ⭐

### 🗓️ **7-Day Weekly Planner**
- View weather and activity recommendations for the next 7 days
- Each day shows:
  - Overall day rating with emoji (😊/😐/😔)
  - Temperature, precipitation, and wind speed
  - Top 3 recommended activities
  - Weather alerts (heat, cold, wind, rain, UV)
  - Time-of-day recommendations (Morning/Afternoon/Evening)

### ⚙️ **Personalized Preferences**
- Select your favorite activities
- Get customized recommendations based on your interests
- Preferences saved locally in browser
- Option to view all activities or just your favorites

### 🌍 **Location-Based Planning**
- Click any location on the interactive map
- Get location-specific weather patterns
- Based on 30+ years of NASA historical data
- Accurate predictions for any location worldwide

## How to Use

### Step 1: Navigate to "Plan My Day"
Click the **"📅 Plan My Day"** tab in the navigation bar

### Step 2: Select Location
Click on the map to choose your location for activity planning

### Step 3: Set Preferences (Optional)
1. Click **"Set Preferences"** or **"Edit Preferences"**
2. Select your favorite activities
3. Click **"Save Preferences"**

### Step 4: Get Your Plan
Click **"🎯 Get My 7-Day Plan"** button

### Step 5: View Recommendations
- Browse the 7-day calendar
- Click on any day card to expand details
- View activity scores, time recommendations, and alerts

## Technical Details

### Frontend Components
```
client/src/
├── components/
│   ├── DailyPlanner.jsx          # Main planner page
│   ├── ActivityPreferences.jsx   # Preferences modal
│   ├── WeeklyCalendar.jsx        # 7-day calendar view
│   └── DayCard.jsx                # Individual day card
├── utils/
│   └── activitySuggestions.js    # Activity scoring engine
└── services/
    └── api.js                     # API calls (fetchWeeklyForecast)
```

### Backend API
```
server/routes/weather.js
└── GET /api/weather/weekly
    Query params: lat, lon
    Returns: 7-day forecast with weather data
```

### Activity Scoring Algorithm
```javascript
Score = 100
- Temperature penalty (outside ideal range)
- Precipitation penalty (rain reduces score)
- Wind penalty (high winds reduce score)
- Cloud cover bonus/penalty (activity-specific)

Final Score: 0-100
```

### Data Flow
1. User selects location on map
2. Frontend calls `/api/weather/weekly` with coordinates
3. Backend fetches NASA data for next 7 days
4. Frontend calculates activity scores using weather data
5. Display recommendations sorted by score

## Activity Requirements

### Hiking 🥾
- **Ideal Temp:** 15-25°C
- **Max Precip:** 2mm
- **Max Wind:** 20 m/s

### Running 🏃
- **Ideal Temp:** 12-22°C
- **Max Precip:** 1mm
- **Max Wind:** 25 m/s

### Cycling 🚴
- **Ideal Temp:** 15-25°C
- **Max Precip:** 0.5mm
- **Max Wind:** 20 m/s

### Picnic 🧺
- **Ideal Temp:** 20-28°C
- **Max Precip:** 0mm
- **Max Wind:** 15 m/s

### Beach Day 🏖️
- **Ideal Temp:** 25-32°C
- **Max Precip:** 0mm
- **Max Wind:** 20 m/s

### Photography 📷
- **Ideal Temp:** 10-25°C
- **Best Conditions:** Partly cloudy
- **Flexible:** Works in various weather

### Stargazing 🌟
- **Required:** Clear skies
- **Max Precip:** 0mm
- **Flexible temp range**

## Weather Alerts

The system generates automatic alerts for:

### 🌡️ Extreme Heat
- Triggered: Temperature > 35°C
- Message: "Stay hydrated and avoid prolonged sun exposure"

### ❄️ Freezing Temperatures
- Triggered: Temperature < 0°C
- Message: "Dress warmly and watch for ice"

### 💨 High Winds
- Triggered: Wind speed > 30 m/s
- Message: "Secure loose objects and avoid outdoor activities"

### 🌧️ Heavy Rain
- Triggered: Precipitation > 5mm
- Message: "Bring an umbrella and plan indoor activities"

### ☀️ High UV Index
- Triggered: Temperature > 25°C + Clear skies
- Message: "Apply sunscreen and wear protective clothing"

## Time of Day Recommendations

Each day is divided into three periods:

### 🌅 Morning (6 AM - 12 PM)
- Temperature: Min + 30% of daily range
- Best for: Running, hiking, photography

### ☀️ Afternoon (12 PM - 6 PM)
- Temperature: Maximum daily temperature
- Best for: Beach, swimming, sports

### 🌆 Evening (6 PM - 10 PM)
- Temperature: Min + 50% of daily range
- Best for: Picnics, stargazing, photography

## Data Source

- **Provider:** NASA POWER Project
- **Coverage:** 30+ years of historical data
- **Resolution:** 0.5° x 0.5° grid
- **Update Frequency:** Daily
- **Accuracy:** Based on historical patterns

## Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## Local Storage

Preferences are saved in browser localStorage:
```javascript
Key: 'activityPreferences'
Value: Array of activity keys
Example: ["hiking", "running", "cycling"]
```

## Future Enhancements

Potential improvements:
- [ ] Add more activities (skiing, surfing, gardening)
- [ ] Temperature unit toggle (°C / °F)
- [ ] Export weekly plan as PDF
- [ ] Push notifications for ideal activity days
- [ ] Integration with calendar apps
- [ ] Historical comparison (this year vs last year)
- [ ] Crowd-sourced activity ratings
- [ ] Weather radar overlay
- [ ] Sunrise/sunset times
- [ ] Moon phase for stargazing

## Troubleshooting

### Issue: No data showing
**Solution:** Check that location is selected and API is running

### Issue: Preferences not saving
**Solution:** Check browser localStorage is enabled

### Issue: Slow loading
**Solution:** NASA API may be slow; wait 10-30 seconds

### Issue: Inaccurate recommendations
**Solution:** Recommendations based on historical averages, not real-time forecasts

## API Response Example

```json
{
  "location": {
    "lat": 40.7128,
    "lon": -74.0060,
    "name": "New York, NY, USA",
    "city": "New York",
    "country": "United States"
  },
  "days": [
    {
      "date": "2024-01-15",
      "dayOfWeek": "Monday",
      "temperature": 18.5,
      "tempMin": 12.3,
      "tempMax": 22.7,
      "precipitation": 0.2,
      "windSpeed": 8.5,
      "likelihoods": { ... }
    }
  ],
  "metadata": {
    "dataSource": "NASA POWER Project",
    "generatedAt": "2024-01-15T10:30:00Z",
    "forecastDays": 7
  }
}
```

## Credits

- **Weather Data:** NASA POWER Project
- **Geocoding:** OpenStreetMap Nominatim
- **Maps:** Leaflet + OpenStreetMap
- **Icons:** Unicode Emoji
- **Framework:** React + Tailwind CSS

---

**Built with ❤️ for outdoor enthusiasts**