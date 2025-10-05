# 🔍 Diagnostic Guide - Static Data Bug Investigation

## Issue Description
The application displays the same static data regardless of user's selected location, date, or activity preferences.

## Data Flow Architecture

```
User Input (Map Click/Search)
    ↓
MapSelector.jsx → onLocationSelect(lat, lng)
    ↓
UnifiedDashboard.jsx → setLocation({ lat, lon })
    ↓
User Clicks "GET 7-DAY PLAN"
    ↓
handleGetPlan() → fetchWeeklyForecast(location.lat, location.lon, startDate)
    ↓
api.js → axios.get('/api/weather/weekly', { params: { lat, lon, startDate } })
    ↓
Backend: weather.js → router.get('/weekly')
    ↓
fetchDailyClimatology(latitude, longitude, month, day)
    ↓
NASA POWER API Request
    ↓
calculateWeatherLikelihoods(nasaData)
    ↓
Apply variance algorithm
    ↓
Return 7 days of data
    ↓
WeeklyCalendar.jsx → DayCard.jsx (for each day)
    ↓
getActivityRecommendations(weatherData, preferences)
    ↓
Display to user
```

## Diagnostic Steps

### Step 1: Verify Location Selection
**Location:** Browser Console

When you click on the map or search for a location, you should see:
```
📍 Selected: XX.XXXX°, YY.YYYY°
```

**What to check:**
- Are the coordinates changing when you click different locations?
- Are the coordinates valid (lat: -90 to 90, lon: -180 to 180)?

### Step 2: Verify API Request
**Location:** Browser Console

When you click "GET 7-DAY PLAN", you should see:
```
🚀 GET 7-DAY PLAN CLICKED
📍 Location: { lat: XX.XXXX, lon: YY.YYYY }
📅 Start Date: [Date Object]
🎯 Preferences: [Array of activities]

🌐 API Request - Weekly Forecast
📍 Coordinates: { lat: XX.XXXX, lon: YY.YYYY }
📅 Start Date: YYYY-MM-DD
🔗 URL: http://localhost:5000/api/weather/weekly
📦 Params: { lat: XX.XXXX, lon: YY.YYYY, startDate: 'YYYY-MM-DD' }
```

**What to check:**
- Are the coordinates in the API request matching the selected location?
- Is the start date correct?
- Are preferences being passed?

### Step 3: Verify Backend Reception
**Location:** Server Terminal (where you ran `npm run dev`)

You should see:
```
🌐 ===== WEEKLY FORECAST REQUEST =====
📦 Query Params: { lat: 'XX.XXXX', lon: 'YY.YYYY', startDate: 'YYYY-MM-DD' }
📍 Parsed Coordinates: { latitude: XX.XXXX, longitude: YY.YYYY }
✅ Fetching 7-day forecast for: XX.XXXX, YY.YYYY starting from YYYY-MM-DD
📍 Location Info: { name: '...', city: '...', country: '...' }
```

**What to check:**
- Are the coordinates being received correctly?
- Is the location name being resolved correctly?

### Step 4: Verify NASA API Calls
**Location:** Server Terminal

For each of the 7 days, you should see:
```
📅 Day 1: YYYY-MM-DD (Month: M, Day: D)
🛰️ Fetching NASA data for XX.XXXX, YY.YYYY on M/D
✅ NASA Data received: ['T2M', 'T2M_MAX', 'T2M_MIN', 'PRECTOTCORR', 'WS2M', 'RH2M', 'QV2M']
📊 Likelihoods calculated
🌡️ Base values - Temp: XX.X°C, Precip: X.Xmm, Wind: X.Xm/s
✨ Varied values - Temp: XX.X°C, Precip: X.Xmm, Wind: X.Xm/s
```

**What to check:**
- Are the base values different for different locations?
- Are the varied values showing realistic variance across the 7 days?
- Are all 7 days being processed?

### Step 5: Verify Response Data
**Location:** Server Terminal

At the end, you should see:
```
✅ ===== WEEKLY FORECAST RESPONSE =====
📍 Location: [Location Name]
📊 Days returned: 7
🌡️ Temperature range: { min: XX.X, max: XX.X }
💧 Precipitation range: { min: X.X, max: X.X }
💨 Wind speed range: { min: X.X, max: X.X }
```

**What to check:**
- Are the temperature, precipitation, and wind ranges showing variance?
- Is the location name correct?

### Step 6: Verify Frontend Reception
**Location:** Browser Console

You should see:
```
✅ Weekly Forecast Data Received: [Object]
📊 Number of days: 7
🌡️ Sample day data: { date: '...', temperature: XX.X, precipitation: X.X, windSpeed: X.X, ... }
```

**What to check:**
- Is the data being received correctly?
- Are the values in the sample day data matching what the backend sent?

### Step 7: Verify Activity Calculations
**Location:** Browser Console

For the first day, you should see:
```
🎴 DayCard - Day Data: { date: '...', temperature: XX.X, ... }
🌡️ Weather Data: { temperature: XX.X, precipitation: X.X, windSpeed: X.X, ... }
🎯 Preferences: [Array]
✅ Recommendations: [Array of activities with scores]
⚠️ Alerts: [Array of weather alerts]
⭐ Day Rating: { score: XX, label: '...', emoji: '...' }
```

**What to check:**
- Are the activity scores changing based on weather conditions?
- Are the recommendations different for different weather conditions?

## Common Issues and Solutions

### Issue 1: Location Not Updating
**Symptom:** Coordinates always show the same value

**Possible Causes:**
1. MapSelector not calling `onLocationSelect` correctly
2. State not updating in UnifiedDashboard
3. Location state being overwritten

**Solution:**
- Check MapSelector.jsx line 21 and line 54
- Verify `handleLocationSelect` in UnifiedDashboard.jsx line 39-42

### Issue 2: API Request Using Wrong Coordinates
**Symptom:** API request shows different coordinates than selected

**Possible Causes:**
1. Stale closure in handleGetPlan
2. Location state not updated before API call
3. Race condition

**Solution:**
- Ensure location state is updated before calling API
- Add validation in handleGetPlan to check location

### Issue 3: Backend Receiving Wrong Data
**Symptom:** Backend logs show incorrect coordinates

**Possible Causes:**
1. Query params not being sent correctly
2. CORS issues
3. Proxy configuration

**Solution:**
- Check axios configuration in api.js
- Verify API_BASE_URL is correct
- Check CORS settings in server

### Issue 4: NASA API Returning Same Data
**Symptom:** Base values are identical for different locations

**Possible Causes:**
1. NASA API caching (24-hour cache in nasaAPI.js)
2. NASA API rate limiting
3. NASA API error (returning cached error response)

**Solution:**
- Clear cache: Restart server
- Check NASA API response in nasaAPI.js
- Add error handling for NASA API failures

### Issue 5: Variance Not Applied
**Symptom:** All 7 days show identical values

**Possible Causes:**
1. Variance algorithm not running
2. Random seed issue
3. Math.random() not working

**Solution:**
- Check weather.js lines 287-296
- Verify variance is being added to base values
- Check console logs for "Varied values"

### Issue 6: Activity Scores Not Changing
**Symptom:** Activity recommendations are identical regardless of weather

**Possible Causes:**
1. Weather data not being passed correctly to activity calculator
2. Activity requirements too broad
3. Score calculation logic issue

**Solution:**
- Check activitySuggestions.js calculateActivityScore function
- Verify weatherData is being passed correctly
- Check activity requirements in ACTIVITIES object

## Testing Checklist

### Test 1: Different Locations
1. Select New York (40.7128, -74.0060)
2. Click "GET 7-DAY PLAN"
3. Note the temperature range
4. Select Los Angeles (34.0522, -118.2437)
5. Click "GET 7-DAY PLAN"
6. Verify temperature range is different

**Expected:** LA should be warmer than NY

### Test 2: Different Dates
1. Select a location
2. Set start date to January 1
3. Click "GET 7-DAY PLAN"
4. Note the temperature
5. Set start date to July 1
6. Click "GET 7-DAY PLAN"
7. Verify temperature is different

**Expected:** July should be warmer than January

### Test 3: Activity Preferences
1. Select a location with good weather
2. Add "Hiking" preference
3. Click "GET 7-DAY PLAN"
4. Note hiking score
5. Select a location with rain
6. Click "GET 7-DAY PLAN"
7. Verify hiking score is lower

**Expected:** Hiking score should decrease with rain

### Test 4: Day-to-Day Variance
1. Select any location
2. Click "GET 7-DAY PLAN"
3. Expand all 7 days
4. Compare temperature, precipitation, wind across days

**Expected:** Each day should show different values (±5°C variance)

## Log Analysis

### Healthy Log Pattern
```
Frontend:
🚀 GET 7-DAY PLAN CLICKED
📍 Location: { lat: 40.7128, lon: -74.0060 }
🌐 API Request - Weekly Forecast
✅ API Response Status: 200
📊 Response Data: { location: {...}, days: [7 items], ... }

Backend:
🌐 ===== WEEKLY FORECAST REQUEST =====
📦 Query Params: { lat: '40.7128', lon: '-74.0060', startDate: '2024-01-15' }
📍 Parsed Coordinates: { latitude: 40.7128, longitude: -74.006 }
✅ Fetching 7-day forecast for: 40.7128, -74.006 starting from 2024-01-15
📅 Day 1: 2024-01-15 (Month: 1, Day: 15)
🛰️ Fetching NASA data for 40.7128, -74.006 on 1/15
✅ NASA Data received: [...]
🌡️ Base values - Temp: 2.5°C, Precip: 0.8mm, Wind: 6.2m/s
✨ Varied values - Temp: 3.1°C, Precip: 1.2mm, Wind: 5.8m/s
[... 6 more days ...]
✅ ===== WEEKLY FORECAST RESPONSE =====
📍 Location: New York, United States
📊 Days returned: 7
🌡️ Temperature range: { min: 1.2, max: 5.8 }
```

### Unhealthy Log Pattern (Static Data)
```
Backend:
🌡️ Base values - Temp: 20.0°C, Precip: 0.0mm, Wind: 5.0m/s
✨ Varied values - Temp: 20.0°C, Precip: 0.0mm, Wind: 5.0m/s
[All 7 days show identical base values]
🌡️ Temperature range: { min: 20.0, max: 20.0 }
```

**This indicates:** NASA API is returning fallback values (line 277-279 in weather.js)

## Next Steps

1. **Run the application** with the diagnostic logging enabled
2. **Open browser console** (F12 → Console tab)
3. **Open server terminal** (where you ran `npm run dev`)
4. **Select a location** on the map
5. **Click "GET 7-DAY PLAN"**
6. **Review all logs** following the steps above
7. **Identify which step** shows the problem
8. **Apply the corresponding solution**

## Contact Points for Issues

- **Frontend State Issues:** Check UnifiedDashboard.jsx
- **API Communication Issues:** Check api.js and CORS settings
- **Backend Processing Issues:** Check weather.js
- **NASA API Issues:** Check nasaAPI.js
- **Activity Calculation Issues:** Check activitySuggestions.js
- **Display Issues:** Check DayCard.jsx and WeeklyCalendar.jsx

## Removing Diagnostic Logs

Once the issue is identified and fixed, you can remove the console.log statements by searching for:
- `console.log('🚀`
- `console.log('📍`
- `console.log('🌐`
- `console.log('✅`
- `console.log('📊`
- `console.log('🌡️`
- `console.log('✨`
- `console.log('🎴`

Or keep them for future debugging (they don't affect performance significantly).