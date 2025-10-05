# 🔍 STATIC DATA BUG - DIAGNOSTIC TEST PLAN

## Executive Summary

This document provides a **step-by-step diagnostic test** to identify why the application displays the same static data regardless of user's selected location, date, or activity preferences.

---

## 🎯 Test Objectives

1. **Verify location coordinates are being passed correctly** from map selection to API
2. **Verify NASA API is returning different data** for different locations
3. **Verify variance algorithm is creating day-to-day differences**
4. **Verify activity recommendations change** based on weather conditions

---

## 📋 Pre-Test Checklist

- [ ] Application is running (`npm run dev`)
- [ ] Browser console is open (F12 → Console tab)
- [ ] Server terminal is visible
- [ ] No previous errors in console

---

## 🧪 Test 1: Location Variance Test (CRITICAL)

**Purpose:** Verify that different locations produce different weather data

### Steps:

1. **Test Location 1: New York City**
   - Click on map at approximately: `40.7128, -74.0060`
   - Click "GET 7-DAY PLAN"
   - **Record in browser console:**
     - `📍 Location:` values
     - `🌡️ Sample day data:` temperature value
   - **Record in server terminal:**
     - `📍 Parsed Coordinates:` values
     - `🌡️ Temperature range:` min and max values

2. **Test Location 2: Los Angeles**
   - Click on map at approximately: `34.0522, -118.2437`
   - Click "GET 7-DAY PLAN"
   - **Record in browser console:**
     - `📍 Location:` values
     - `🌡️ Sample day data:` temperature value
   - **Record in server terminal:**
     - `📍 Parsed Coordinates:` values
     - `🌡️ Temperature range:` min and max values

3. **Test Location 3: Miami**
   - Click on map at approximately: `25.7617, -80.1918`
   - Click "GET 7-DAY PLAN"
   - **Record in browser console:**
     - `📍 Location:` values
     - `🌡️ Sample day data:` temperature value
   - **Record in server terminal:**
     - `📍 Parsed Coordinates:` values
     - `🌡️ Temperature range:` min and max values

### Expected Results:

✅ **PASS:** Each location shows different coordinates AND different temperatures
- NY: ~10-15°C (cold)
- LA: ~18-22°C (mild)
- Miami: ~24-28°C (warm)

❌ **FAIL:** All locations show:
- Same coordinates (e.g., all showing 38.9, -77.0 - Washington DC)
- Same temperature (e.g., all showing 20.0°C)

### If Test FAILS:

**Scenario A: Coordinates are the same**
- **Issue:** Frontend is not updating location state
- **Fix Location:** `client/src/components/UnifiedDashboard.jsx` line 39-42
- **Solution:** Check `handleLocationSelect` function

**Scenario B: Coordinates are different, but temperatures are the same**
- **Issue:** NASA API is returning cached/error data
- **Fix Location:** `server/services/nasaAPI.js`
- **Solution:** Clear cache or check NASA API response

---

## 🧪 Test 2: Day-to-Day Variance Test

**Purpose:** Verify that each of the 7 days shows different weather values

### Steps:

1. Select any location
2. Click "GET 7-DAY PLAN"
3. **Check server terminal for:**
   ```
   ✅ ===== WEEKLY FORECAST RESPONSE =====
   🌡️ Temperature range: { min: XX.X, max: YY.Y }
   💧 Precipitation range: { min: XX.X, max: YY.Y }
   💨 Wind range: { min: XX.X, max: YY.Y }
   ```

### Expected Results:

✅ **PASS:** 
- Temperature range: max - min >= 3°C (e.g., min: 18.2, max: 23.7)
- Precipitation range: max - min >= 0.5mm
- Wind range: max - min >= 1 m/s

❌ **FAIL:**
- Temperature range: max - min = 0°C (e.g., min: 20.0, max: 20.0)
- All values are identical across all 7 days

### If Test FAILS:

**Issue:** Variance algorithm is not being applied
- **Fix Location:** `server/routes/weather.js` lines 287-296
- **Solution:** Check if variance calculation is running

---

## 🧪 Test 3: Activity Recommendation Variance Test

**Purpose:** Verify that activity recommendations change based on weather

### Steps:

1. **Test Scenario 1: Warm Location (Miami)**
   - Select Miami (25.7617, -80.1918)
   - Click "GET 7-DAY PLAN"
   - **Check browser console for:**
     ```
     ✅ Recommendations: [...]
     ```
   - **Expected:** Beach Day, Picnic, Cycling should have high scores (>75)

2. **Test Scenario 2: Cold Location (Alaska)**
   - Select Anchorage, Alaska (61.2181, -149.9003)
   - Click "GET 7-DAY PLAN"
   - **Check browser console for:**
     ```
     ✅ Recommendations: [...]
     ```
   - **Expected:** Beach Day should have low/zero score, Hiking might be suitable

### Expected Results:

✅ **PASS:** Different locations show different activity recommendations

❌ **FAIL:** All locations show the same activities with the same scores

### If Test FAILS:

**Issue:** Activity calculation is not using weather data correctly
- **Fix Location:** `client/src/utils/activitySuggestions.js` lines 181-217
- **Solution:** Check `calculateActivityScore` function

---

## 🧪 Test 4: Date Selection Test

**Purpose:** Verify that different start dates work correctly

### Steps:

1. Select any location
2. Change start date to tomorrow
3. Click "GET 7-DAY PLAN"
4. **Check server terminal for:**
   ```
   📅 Day 1: YYYY-MM-DD
   ```

### Expected Results:

✅ **PASS:** Day 1 date matches the selected start date

❌ **FAIL:** Day 1 always shows today's date

### If Test FAILS:

**Issue:** Start date is not being passed to API
- **Fix Location:** `client/src/services/api.js` lines 125-130
- **Solution:** Check if startDate parameter is included

---

## 📊 Results Summary Table

| Test | Location/Scenario | Expected | Actual | Pass/Fail |
|------|------------------|----------|--------|-----------|
| 1A   | New York         | ~10-15°C |        |           |
| 1B   | Los Angeles      | ~18-22°C |        |           |
| 1C   | Miami            | ~24-28°C |        |           |
| 2    | Day Variance     | ±3°C     |        |           |
| 3A   | Miami Activities | Beach High |      |           |
| 3B   | Alaska Activities| Beach Low |       |           |
| 4    | Date Selection   | Tomorrow |        |           |

---

## 🔍 Common Issues & Solutions

### Issue 1: NASA API Returning Fallback Data

**Symptoms:**
- All base values are exactly: 20.0°C, 0.0mm, 5.0m/s
- Server logs show: `🌡️ Base values - Temp: 20.0°C, Precip: 0.0mm, Wind: 5.0m/s`

**Root Cause:**
- NASA API is down, rate-limited, or returning errors
- The code has fallback values: `avgTemp = likelihoods.temperature?.average || 20`

**Solution:**
```javascript
// In server/routes/weather.js, line 277-279
// Add error checking BEFORE using fallback values:

if (!likelihoods.temperature || !likelihoods.temperature.average) {
  console.error('❌ NASA API returned no temperature data!');
  throw new Error('NASA API returned invalid data');
}
```

**Quick Fix:**
1. Restart server (clears cache)
2. Wait 1 minute (rate limiting)
3. Check https://power.larc.nasa.gov/ status

---

### Issue 2: Coordinates Not Updating

**Symptoms:**
- Browser console shows: `📍 Location: { lat: 38.9, lon: -77.0 }` for all locations
- Map marker moves, but coordinates don't change

**Root Cause:**
- Location state is not being updated in UnifiedDashboard

**Solution:**
```javascript
// In client/src/components/UnifiedDashboard.jsx, line 39-42
const handleLocationSelect = (lat, lon) => {
  console.log('🔄 Updating location state:', { lat, lon }); // Add this log
  setLocation({ lat, lon });
  setError(null);
};
```

---

### Issue 3: Variance Not Applied

**Symptoms:**
- Server logs show: `🌡️ Temperature range: { min: 20.0, max: 20.0 }`
- All 7 days have identical values

**Root Cause:**
- Variance algorithm is not running or Math.random() is not working

**Solution:**
```javascript
// In server/routes/weather.js, line 287-296
// Increase variance to make it more obvious:

const dayVariation = Math.sin(i * 0.5) * 5; // Changed from 2 to 5
const randomVariation = (Math.random() - 0.5) * 6; // Changed from 3 to 6
```

---

### Issue 4: Activity Scores Not Changing

**Symptoms:**
- All locations show the same activities with same scores
- Browser console shows: `✅ Recommendations: [...]` with identical scores

**Root Cause:**
- Activity requirements are too broad (all activities suitable for all weather)

**Solution:**
```javascript
// In client/src/utils/activitySuggestions.js
// Make requirements more strict:

beachDay: {
  requirements: {
    tempMin: 25, // Changed from 22 to 25
    tempMax: 38,
    maxPrecip: 0,
    maxWind: 15 // Changed from 20 to 15
  }
}
```

---

## 🚀 Quick Diagnostic Commands

### Clear NASA API Cache
```powershell
# Restart the server to clear cache
# Press Ctrl+C in server terminal, then:
npm run server
```

### Check NASA API Status
```powershell
# Test NASA API directly:
curl "https://power.larc.nasa.gov/api/temporal/daily/point?parameters=T2M&community=AG&longitude=-74&latitude=40&start=20230101&end=20230107&format=JSON"
```

### View Current Location State
```javascript
// In browser console:
console.log('Current location:', location);
```

---

## 📝 Test Results Template

Copy this template and fill in your results:

```
=== STATIC DATA BUG DIAGNOSTIC RESULTS ===

Date: [DATE]
Tester: [YOUR NAME]

TEST 1: LOCATION VARIANCE
- New York (40.7, -74.0): Temp = ___°C, Coords = (___,___)
- Los Angeles (34.0, -118.2): Temp = ___°C, Coords = (___,___)
- Miami (25.7, -80.1): Temp = ___°C, Coords = (___,___)
- Result: PASS / FAIL
- Issue: [If FAIL, describe what's wrong]

TEST 2: DAY-TO-DAY VARIANCE
- Temperature range: min = ___°C, max = ___°C, diff = ___°C
- Precipitation range: min = ___mm, max = ___mm
- Wind range: min = ___m/s, max = ___m/s
- Result: PASS / FAIL
- Issue: [If FAIL, describe what's wrong]

TEST 3: ACTIVITY VARIANCE
- Miami: Beach Day score = ___, Hiking score = ___
- Alaska: Beach Day score = ___, Hiking score = ___
- Result: PASS / FAIL
- Issue: [If FAIL, describe what's wrong]

TEST 4: DATE SELECTION
- Selected date: [DATE]
- Day 1 shows: [DATE]
- Result: PASS / FAIL
- Issue: [If FAIL, describe what's wrong]

OVERALL DIAGNOSIS:
[Describe the root cause of the static data bug]

RECOMMENDED FIX:
[Describe which file(s) need to be modified and how]
```

---

## 🎯 Next Steps

1. **Run all 4 tests** and record results
2. **Identify which test(s) failed**
3. **Apply the corresponding solution** from the "Common Issues" section
4. **Re-run the tests** to verify the fix
5. **Report results** using the template above

---

## 📞 Support

If all tests pass but you still see static data:
1. Check browser cache (Ctrl+Shift+R to hard refresh)
2. Check if NASA API is down: https://power.larc.nasa.gov/
3. Review server logs for any error messages
4. Check network tab in browser DevTools for API responses

---

**Good luck with testing! The logs will reveal the truth! 🔍**