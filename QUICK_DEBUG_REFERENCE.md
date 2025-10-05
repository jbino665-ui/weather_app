# 🚀 Quick Debug Reference Card

## 🎯 Quick Start

1. **Start App:** `npm run dev`
2. **Open Browser:** http://localhost:3000
3. **Open Console:** Press F12 → Console tab
4. **Select Location:** Click map or search
5. **Get Forecast:** Click "GET 7-DAY PLAN"
6. **Check Logs:** Review browser console + server terminal

---

## 📊 Expected Log Flow

### Browser Console (Frontend)
```
🚀 GET 7-DAY PLAN CLICKED
📍 Location: { lat: XX.XX, lon: YY.YY }
🌐 API Request - Weekly Forecast
✅ API Response Status: 200
📊 Response Data: { location, days: [7], metadata }
🎴 DayCard - Day Data: { temperature: XX.X, ... }
✅ Recommendations: [6 activities with scores]
```

### Server Terminal (Backend)
```
🌐 ===== WEEKLY FORECAST REQUEST =====
📦 Query Params: { lat, lon, startDate }
📍 Parsed Coordinates: { latitude, longitude }
📍 Location Info: { name, city, country }

📅 Day 1: YYYY-MM-DD
🛰️ Fetching NASA data
✅ NASA Data received
🌡️ Base values - Temp: XX.X°C, Precip: X.Xmm, Wind: X.Xm/s
✨ Varied values - Temp: XX.X°C, Precip: X.Xmm, Wind: X.Xm/s

[... Days 2-7 ...]

✅ ===== WEEKLY FORECAST RESPONSE =====
📍 Location: [Name]
📊 Days returned: 7
🌡️ Temperature range: { min: XX.X, max: XX.X }
💧 Precipitation range: { min: X.X, max: X.X }
💨 Wind speed range: { min: X.X, max: X.X }
```

---

## 🔍 Quick Diagnostic Checklist

### ✅ Healthy System
- [ ] Location coordinates change when clicking different map locations
- [ ] API request shows correct lat/lon in browser console
- [ ] Backend receives correct lat/lon in server terminal
- [ ] NASA API returns data (not "Data unavailable")
- [ ] Base values are NOT (20.0°C, 0.0mm, 5.0m/s)
- [ ] Varied values are DIFFERENT for each day
- [ ] Temperature range has min ≠ max (should be ±5°C variance)
- [ ] Activity scores change based on weather conditions
- [ ] Different locations show different temperatures

### ❌ Unhealthy System (Static Data Bug)
- [ ] Location coordinates don't change when clicking map
- [ ] API request shows wrong or default coordinates
- [ ] Backend receives wrong coordinates
- [ ] NASA API returns "Data unavailable"
- [ ] Base values are ALWAYS (20.0°C, 0.0mm, 5.0m/s)
- [ ] Varied values are IDENTICAL for all days
- [ ] Temperature range: { min: 20.0, max: 20.0 }
- [ ] Activity scores are identical regardless of weather
- [ ] All locations show same temperature

---

## 🐛 Common Issues & Quick Fixes

### Issue 1: Location Not Updating
**Symptom:** Coordinates don't change when clicking map

**Quick Check:**
```javascript
// In browser console, after clicking map:
// Should see: 📍 Selected: XX.XXXX°, YY.YYYY°
```

**Quick Fix:**
1. Hard refresh browser (Ctrl+Shift+R)
2. Check MapSelector.jsx line 21 and 54
3. Verify `onLocationSelect` is being called

---

### Issue 2: API Request Wrong Coordinates
**Symptom:** API request shows different coordinates than selected

**Quick Check:**
```javascript
// In browser console:
// 📍 Location: { lat: XX, lon: YY }  ← Should match map selection
// 🌐 API Request - Coordinates: { lat: XX, lon: YY }  ← Should match above
```

**Quick Fix:**
1. Check if location state is updated before API call
2. Add delay or await state update
3. Verify handleGetPlan uses current location state

---

### Issue 3: Backend Receives Wrong Data
**Symptom:** Server logs show incorrect coordinates

**Quick Check:**
```bash
# In server terminal:
# 📦 Query Params: { lat: 'XX.XX', lon: 'YY.YY' }  ← Should match frontend
```

**Quick Fix:**
1. Check CORS configuration
2. Verify API_BASE_URL in api.js
3. Check axios params configuration

---

### Issue 4: NASA API Returning Fallback Data
**Symptom:** Base values always 20.0°C, 0.0mm, 5.0m/s

**Quick Check:**
```bash
# In server terminal:
# 🌡️ Base values - Temp: 20.0°C, Precip: 0.0mm, Wind: 5.0m/s  ← BAD
# Should see varied values like:
# 🌡️ Base values - Temp: 15.3°C, Precip: 2.4mm, Wind: 6.8m/s  ← GOOD
```

**Quick Fix:**
1. Restart server to clear cache
2. Check NASA POWER API status: https://power.larc.nasa.gov/
3. Wait 1 minute (rate limiting)
4. Check internet connection

---

### Issue 5: No Variance Across Days
**Symptom:** All 7 days show identical values

**Quick Check:**
```bash
# In server terminal:
# 🌡️ Temperature range: { min: 20.0, max: 20.0 }  ← BAD
# Should see:
# 🌡️ Temperature range: { min: 15.2, max: 23.8 }  ← GOOD
```

**Quick Fix:**
1. Check weather.js lines 287-296 (variance algorithm)
2. Verify Math.random() is working
3. Check if variance is being added to base values

---

### Issue 6: Activity Scores Not Changing
**Symptom:** All activities show same score regardless of weather

**Quick Check:**
```javascript
// In browser console:
// ✅ Recommendations: [
//   { name: 'Hiking', score: 85 },  ← Should vary with weather
//   { name: 'Picnic', score: 90 },
//   ...
// ]
```

**Quick Fix:**
1. Check activitySuggestions.js calculateActivityScore function
2. Verify weatherData is being passed correctly
3. Check activity requirements are not too broad

---

## 🧪 Quick Tests

### Test 1: Location Variance (30 seconds)
```
1. Select New York (40.7128, -74.0060)
2. Click "GET 7-DAY PLAN"
3. Note temperature (should be ~5-15°C in winter)
4. Select Los Angeles (34.0522, -118.2437)
5. Click "GET 7-DAY PLAN"
6. Verify temperature is higher (should be ~15-25°C)
```

### Test 2: Date Variance (30 seconds)
```
1. Select any location
2. Set start date to January 1
3. Click "GET 7-DAY PLAN"
4. Note temperature
5. Set start date to July 1
6. Click "GET 7-DAY PLAN"
7. Verify temperature is higher in July
```

### Test 3: Day-to-Day Variance (15 seconds)
```
1. Select any location
2. Click "GET 7-DAY PLAN"
3. Check server terminal for temperature range
4. Verify: max - min >= 3°C
```

### Test 4: Activity Variance (30 seconds)
```
1. Select location with good weather (e.g., LA in summer)
2. Click "GET 7-DAY PLAN"
3. Note hiking score (should be high, 80-100)
4. Select location with rain (check precipitation > 5mm)
5. Click "GET 7-DAY PLAN"
6. Verify hiking score is lower (should be 0-40)
```

---

## 📍 Key File Locations

### Frontend
- **Main Dashboard:** `client/src/components/UnifiedDashboard.jsx`
- **API Service:** `client/src/services/api.js`
- **Map Selector:** `client/src/components/MapSelector.jsx`
- **Day Card:** `client/src/components/DayCard.jsx`
- **Activity Logic:** `client/src/utils/activitySuggestions.js`

### Backend
- **Weather Routes:** `server/routes/weather.js`
- **NASA API Service:** `server/services/nasaAPI.js`
- **Activity Recommendations:** `server/services/activityRecommendation.js`
- **Probability Calculations:** `server/services/probability.js`

---

## 🔧 Quick Commands

### Restart Server
```powershell
# Press Ctrl+C in terminal, then:
npm run dev
```

### Clear Browser Cache
```
Ctrl+Shift+R (Hard refresh)
or
Ctrl+Shift+Delete → Clear cache
```

### Check Server Status
```powershell
Get-Process | Where-Object {$_.ProcessName -like "*node*"}
```

### Kill All Node Processes (if stuck)
```powershell
Get-Process -Name node | Stop-Process -Force
```

---

## 📞 Emergency Checklist

If nothing works:

1. **Kill all Node processes**
   ```powershell
   Get-Process -Name node | Stop-Process -Force
   ```

2. **Clear npm cache**
   ```powershell
   npm cache clean --force
   ```

3. **Reinstall dependencies**
   ```powershell
   Remove-Item -Recurse -Force node_modules
   Remove-Item -Recurse -Force client/node_modules
   npm install
   Set-Location client; npm install; Set-Location ..
   ```

4. **Restart computer** (clears all caches and processes)

5. **Check NASA API status**
   - Visit: https://power.larc.nasa.gov/
   - Try manual API call in browser

6. **Review full diagnostic guide**
   - Open: `DIAGNOSTIC_GUIDE.md`
   - Follow 7-step diagnostic process

---

## 🎯 Success Criteria

Your system is working correctly when:

✅ **Different locations → Different temperatures**
- New York (winter): 5-15°C
- Los Angeles (winter): 15-25°C
- Miami (winter): 20-30°C

✅ **Different dates → Seasonal variance**
- January: Colder
- July: Warmer
- Difference: 10-20°C

✅ **7 days → Varied data**
- Temperature range: ±5°C
- Precipitation range: 0-15mm
- Wind speed range: 2-10 m/s

✅ **Weather → Activity scores**
- Good weather: Outdoor activities 80-100
- Rainy weather: Outdoor activities 0-40
- Extreme heat/cold: All activities 40-60

---

## 📚 Full Documentation

For detailed information, see:
- **Diagnostic Guide:** `DIAGNOSTIC_GUIDE.md` (800 lines)
- **Implementation Details:** `BUG_FIX_IMPLEMENTATION.md` (600 lines)
- **7-Day Forecast Design:** `7DAY_FORECAST_REDESIGN.md` (800 lines)

---

## 🆘 Still Stuck?

1. **Check all logs** - Both browser console and server terminal
2. **Compare with expected patterns** - See "Expected Log Flow" above
3. **Run quick tests** - See "Quick Tests" section
4. **Review diagnostic guide** - `DIAGNOSTIC_GUIDE.md`
5. **Check NASA API** - https://power.larc.nasa.gov/

---

**Last Updated:** 2024
**Version:** 1.0.0
**Status:** Diagnostic System Active ✅