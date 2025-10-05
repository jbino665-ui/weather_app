# ⚡ QUICK TEST GUIDE - Static Data Bug Fix

## 🚀 Start Here (2 Minutes)

### Step 1: Start Application
```powershell
npm run dev
```

### Step 2: Open Browser
- Go to: http://localhost:3000
- Press **F12** → **Console** tab
- Keep server terminal visible

### Step 3: Test 3 Locations

#### 🗽 Test 1: New York
1. Click map at: **40.7, -74.0** (Northeast USA)
2. Click **"GET 7-DAY PLAN"**
3. **Expected:** Temp ~10-15°C, Activities: Hiking, Running

#### 🌴 Test 2: Miami
1. Click map at: **25.7, -80.1** (Southeast USA)
2. Click **"GET 7-DAY PLAN"**
3. **Expected:** Temp ~24-28°C, Activities: Beach Day, Picnic

#### 🌊 Test 3: Los Angeles
1. Click map at: **34.0, -118.2** (West Coast USA)
2. Click **"GET 7-DAY PLAN"**
3. **Expected:** Temp ~18-22°C, Activities: Cycling, Sports

---

## ✅ Success Indicators

### In Server Terminal:
```
✅ Data variance looks good! Temperature varies by 7.6 °C
🌡️ Temperature range: { min: '10.2', max: '17.8', variance: '7.6' }
```

### In Browser Console:
```
✅ Recommendations: [{ activity: 'hiking', score: 85, ... }]
🌡️ Sample day data: { temperature: 12.3, ... }
```

### In UI:
- ✅ Each day shows different temperature
- ✅ Activity bars have different widths
- ✅ Some days show more activities than others

---

## ❌ Failure Indicators

### In Server Terminal:
```
⚠️ WARNING: Temperature variance is very low (<1°C)
⚠️ NASA API returned no temperature data
```

### In Browser Console:
```
❌ Invalid location type: { lat: "40.7", lon: "-74.0" }
❌ Error fetching weekly forecast
```

### In UI:
- ❌ All days show same temperature
- ❌ All activity bars are same width
- ❌ Error message appears

---

## 🔧 Quick Fixes

### Problem: All locations show same temperature
**Fix:** Restart server (clears NASA API cache)
```powershell
# Press Ctrl+C in server terminal, then:
npm run server
```

### Problem: Temperature variance is <1°C
**Fix:** Wait 1 minute (NASA API rate limiting), then try again

### Problem: "Invalid location type" error
**Fix:** Click map again (ensure marker appears)

---

## 📊 Quick Comparison Table

| Location | Lat, Lon | Expected Temp | Key Activity |
|----------|----------|---------------|--------------|
| New York | 40.7, -74.0 | 10-15°C | Hiking ✅ |
| Miami | 25.7, -80.1 | 24-28°C | Beach Day ✅ |
| Los Angeles | 34.0, -118.2 | 18-22°C | Cycling ✅ |

**If all show ~20°C:** NASA API issue (restart server)  
**If variance <5°C:** Rate limiting (wait 1 minute)

---

## 🎯 What to Look For

### 1. Coordinates Change
```
📍 Validated Coordinates: { lat: 40.7128, lon: -74.006 }  ← Should change
```

### 2. Temperature Changes
```
🌡️ Temperature range: { min: '10.2', max: '17.8' }  ← Should be different
```

### 3. Activities Change
```
✅ Recommendations: [{ activity: 'beachDay', score: 95 }]  ← Should vary
```

---

## 📞 Need Help?

- **Detailed tests:** See `TEST_STATIC_DATA_BUG.md`
- **Technical details:** See `BUG_FIX_SUMMARY.md`
- **Diagnostic guide:** See `DIAGNOSTIC_GUIDE.md`

---

**Total Test Time: 2 minutes**  
**Expected Result: Different weather for each location** ✅