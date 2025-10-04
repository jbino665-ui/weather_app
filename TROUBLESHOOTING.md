# 🔧 Troubleshooting Guide - NASA Weather Likelihood Dashboard

## Quick Diagnosis

Having issues? Use this guide to quickly identify and fix common problems.

---

## 🚨 Emergency Quick Fixes

### Application Won't Start?
```powershell
# 1. Kill all Node processes
taskkill /F /IM node.exe

# 2. Reinstall dependencies
Remove-Item -Recurse -Force node_modules
Remove-Item -Recurse -Force client\node_modules
npm install
cd client; npm install; cd ..

# 3. Restart
.\start.ps1
```

### Still Not Working?
```powershell
# Check Node.js version
node --version  # Should be v14+

# Check npm version
npm --version   # Should be v6+

# Check if ports are free
netstat -ano | findstr :3000
netstat -ano | findstr :5000
```

---

## 📋 Common Issues Index

1. [Installation Issues](#installation-issues)
2. [Server Startup Issues](#server-startup-issues)
3. [Frontend Issues](#frontend-issues)
4. [API & Data Issues](#api--data-issues)
5. [Map Issues](#map-issues)
6. [Export Issues](#export-issues)
7. [Performance Issues](#performance-issues)
8. [Browser Issues](#browser-issues)
9. [Network Issues](#network-issues)
10. [Windows-Specific Issues](#windows-specific-issues)

---

## 1. Installation Issues

### Issue: `npm install` fails

#### Error: "EACCES: permission denied"
**Solution**:
```powershell
# Run PowerShell as Administrator
# Then run:
npm install
```

#### Error: "ENOENT: no such file or directory"
**Solution**:
```powershell
# Ensure you're in correct directory
cd c:\Users\LENOVO\Downloads\Nasa

# Verify package.json exists
Test-Path package.json

# Try again
npm install
```

#### Error: "network timeout"
**Solution**:
```powershell
# Increase timeout
npm install --timeout=60000

# Or use different registry
npm install --registry=https://registry.npmjs.org/
```

#### Error: "gyp ERR! build error"
**Solution**:
```powershell
# Install Windows Build Tools
npm install --global windows-build-tools

# Or skip optional dependencies
npm install --no-optional
```

---

### Issue: Dependencies version conflicts

**Solution**:
```powershell
# Clear npm cache
npm cache clean --force

# Delete lock files
Remove-Item package-lock.json
Remove-Item client\package-lock.json

# Reinstall
npm install
cd client; npm install; cd ..
```

---

## 2. Server Startup Issues

### Issue: Backend won't start

#### Error: "Cannot find module 'express'"
**Solution**:
```powershell
# Install backend dependencies
npm install
```

#### Error: "Port 5000 is already in use"
**Solution**:
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill the process (replace PID with actual number)
taskkill /PID <PID> /F

# Or change port in .env
echo PORT=5001 >> .env
```

#### Error: "Cannot find module './routes/weather'"
**Solution**:
```powershell
# Verify file exists
Test-Path server\routes\weather.js

# Check for typos in require statements
# Ensure all route files are present
```

---

### Issue: Frontend won't start

#### Error: "react-scripts: command not found"
**Solution**:
```powershell
# Install frontend dependencies
cd client
npm install
```

#### Error: "Port 3000 is already in use"
**Solution**:
```powershell
# Option 1: Kill process
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Option 2: Use different port
# When prompted, press 'Y' to use different port
```

#### Error: "Module not found: Can't resolve 'leaflet'"
**Solution**:
```powershell
cd client
npm install leaflet react-leaflet recharts axios date-fns
```

---

## 3. Frontend Issues

### Issue: Blank white screen

**Diagnosis**:
```powershell
# Open browser console (F12)
# Look for error messages
```

**Common Causes & Solutions**:

#### Cause: JavaScript error
**Solution**: Check browser console for specific error

#### Cause: API URL not configured
**Solution**:
```javascript
// Check client/src/services/api.js
// Ensure baseURL is correct
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
```

#### Cause: Component import error
**Solution**: Check all import statements in components

---

### Issue: Styling broken / looks ugly

**Diagnosis**: TailwindCSS not working

**Solution**:
```powershell
cd client

# Verify tailwind.config.js exists
Test-Path tailwind.config.js

# Verify index.css has Tailwind directives
Get-Content src\index.css | Select-String "@tailwind"

# Reinstall Tailwind
npm install -D tailwindcss postcss autoprefixer

# Restart dev server
npm start
```

---

### Issue: Components not rendering

**Diagnosis**:
```javascript
// Check browser console for errors
// Common errors:
// - "Cannot read property 'map' of undefined"
// - "Objects are not valid as a React child"
```

**Solution**:
```javascript
// Ensure data is loaded before rendering
{data && data.map(...)}

// Add loading states
{loading ? <div>Loading...</div> : <Component />}

// Add error boundaries
```

---

## 4. API & Data Issues

### Issue: "Failed to fetch weather data"

#### Cause 1: Backend not running
**Solution**:
```powershell
# Check if backend is running
curl http://localhost:5000/api/health

# If not, start it
npm start
```

#### Cause 2: CORS error
**Solution**:
```javascript
// Check browser console for CORS error
// Update server/index.js:
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
```

#### Cause 3: NASA API rate limit
**Solution**:
```
Error: "Too Many Requests"

Fix:
1. Wait 1 hour (DEMO_KEY limit: 30 req/hour)
2. Get personal API key from https://api.nasa.gov/
3. Add to .env: NASA_API_KEY=your_key_here
4. Restart backend
```

#### Cause 4: Invalid coordinates
**Solution**:
```
Error: "No data available for location"

Fix:
- Ensure coordinates are valid (-90 to 90 lat, -180 to 180 lon)
- Try different location (some ocean areas have limited data)
- Check if location is too close to poles
```

---

### Issue: Data takes too long to load

**Diagnosis**: First request or cache miss

**Solutions**:

#### Solution 1: Wait (normal for first request)
- First request: 3-7 seconds (normal)
- Cached request: <1 second

#### Solution 2: Implement Redis caching
```javascript
// For production, use Redis instead of node-cache
// See DEPLOYMENT_GUIDE.md
```

#### Solution 3: Check internet speed
```powershell
# Test connection to NASA API
curl https://power.larc.nasa.gov/api/temporal/daily/point
```

---

### Issue: Incorrect data / unexpected results

**Diagnosis**: Data validation issue

**Solutions**:

#### Check 1: Verify coordinates
```javascript
console.log('Latitude:', latitude);  // Should be -90 to 90
console.log('Longitude:', longitude); // Should be -180 to 180
```

#### Check 2: Verify date
```javascript
console.log('Month:', month);  // Should be 1-12
console.log('Day:', day);      // Should be 1-31
```

#### Check 3: Check NASA API response
```javascript
// Add logging in server/services/nasaAPI.js
console.log('NASA API Response:', response.data);
```

---

## 5. Map Issues

### Issue: Map not displaying

#### Cause 1: Leaflet CSS not loaded
**Solution**:
```javascript
// Ensure in client/src/index.css or component:
import 'leaflet/dist/leaflet.css';
```

#### Cause 2: Map tiles not loading
**Solution**:
```javascript
// Check internet connection
// Try different tile provider in MapSelector.jsx:
<TileLayer
  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
  // Or try:
  // url="https://tiles.stadiamaps.com/tiles/alidade_smooth/{z}/{x}/{y}{r}.png"
/>
```

#### Cause 3: Map container has no height
**Solution**:
```css
/* Ensure map container has height */
.leaflet-container {
  height: 400px;
  width: 100%;
}
```

---

### Issue: Map marker not appearing

**Diagnosis**:
```javascript
// Check if coordinates are set
console.log('Selected coordinates:', selectedLocation);
```

**Solution**:
```javascript
// Ensure marker icon is configured
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow
});

L.Marker.prototype.options.icon = DefaultIcon;
```

---

### Issue: Location search not working

**Diagnosis**:
```javascript
// Check browser console for errors
// Check network tab for Nominatim API calls
```

**Solutions**:

#### Solution 1: Check internet connection
```powershell
# Test Nominatim API
curl "https://nominatim.openstreetmap.org/search?q=Miami&format=json"
```

#### Solution 2: Rate limiting
```
Nominatim has rate limits (1 request/second)

Fix:
- Add delay between searches
- Implement debouncing
- Use alternative geocoding service
```

#### Solution 3: Invalid search query
```javascript
// Ensure search query is not empty
if (!searchQuery || searchQuery.trim() === '') {
  return;
}
```

---

## 6. Export Issues

### Issue: Export buttons don't work

#### Cause 1: Backend not running
**Solution**:
```powershell
# Ensure backend is running
curl http://localhost:5000/api/health
```

#### Cause 2: No data to export
**Solution**:
```javascript
// Ensure analysis has been run first
// Check if weatherData exists
console.log('Weather data:', weatherData);
```

---

### Issue: CSV export is empty or malformed

**Diagnosis**:
```javascript
// Check backend logs for errors
// Check if json2csv is installed
```

**Solution**:
```powershell
# Reinstall json2csv
npm install json2csv

# Restart backend
npm start
```

---

### Issue: PDF export fails

**Diagnosis**:
```
Common errors:
- "Cannot find module 'pdfkit'"
- "PDF generation failed"
```

**Solutions**:

#### Solution 1: Install PDFKit
```powershell
npm install pdfkit
```

#### Solution 2: Check export directory
```powershell
# Ensure exports directory exists
New-Item -ItemType Directory -Path exports -Force
```

#### Solution 3: Check disk space
```powershell
# Ensure sufficient disk space
Get-PSDrive C
```

---

### Issue: Downloaded file is corrupted

**Solution**:
```javascript
// Ensure correct headers in backend
res.setHeader('Content-Type', 'application/pdf');
res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
```

---

## 7. Performance Issues

### Issue: Application is slow

**Diagnosis**: Check what's slow

#### Slow initial load
**Solutions**:
- Normal for first time (downloading dependencies)
- Check internet speed
- Clear browser cache

#### Slow API requests
**Solutions**:
```javascript
// Check if caching is working
// Add logging in server/services/nasaAPI.js:
console.log('Cache hit:', cacheKey);
console.log('Cache miss, fetching from NASA API');
```

#### Slow rendering
**Solutions**:
```javascript
// Use React.memo for expensive components
const MemoizedChart = React.memo(Charts);

// Implement virtualization for large lists
// Optimize re-renders
```

---

### Issue: High memory usage

**Diagnosis**:
```powershell
# Check Node.js memory usage
tasklist /FI "IMAGENAME eq node.exe" /FO TABLE
```

**Solutions**:

#### Solution 1: Increase Node.js memory limit
```powershell
# In package.json scripts:
"start": "node --max-old-space-size=4096 server/index.js"
```

#### Solution 2: Clear cache periodically
```javascript
// In server/services/nasaAPI.js
// Clear cache every 24 hours
setInterval(() => {
  cache.flushAll();
}, 24 * 60 * 60 * 1000);
```

#### Solution 3: Implement Redis
```
For production, use Redis instead of in-memory cache
See DEPLOYMENT_GUIDE.md
```

---

## 8. Browser Issues

### Issue: Works in Chrome but not Firefox/Safari

**Diagnosis**: Browser compatibility issue

**Solutions**:

#### Solution 1: Check console for errors
- Open browser dev tools (F12)
- Look for specific errors

#### Solution 2: Update browser
- Ensure browser is latest version
- Clear browser cache

#### Solution 3: Check for unsupported features
```javascript
// Add polyfills if needed
// Check caniuse.com for feature support
```

---

### Issue: Browser console shows warnings

#### Warning: "React does not recognize prop"
**Solution**:
```javascript
// Don't pass non-standard props to DOM elements
// Use data- prefix for custom attributes
```

#### Warning: "Each child should have unique key"
**Solution**:
```javascript
// Add unique key to mapped elements
{items.map((item, index) => (
  <div key={item.id || index}>...</div>
))}
```

#### Warning: "Can't perform React state update on unmounted component"
**Solution**:
```javascript
// Use cleanup in useEffect
useEffect(() => {
  let mounted = true;
  
  fetchData().then(data => {
    if (mounted) {
      setData(data);
    }
  });
  
  return () => {
    mounted = false;
  };
}, []);
```

---

## 9. Network Issues

### Issue: "Network Error" or "ERR_CONNECTION_REFUSED"

**Diagnosis**: Connection problem

**Solutions**:

#### Solution 1: Check if backend is running
```powershell
curl http://localhost:5000/api/health
```

#### Solution 2: Check firewall
```powershell
# Allow Node.js through firewall
# Windows Defender Firewall > Allow an app
```

#### Solution 3: Check proxy settings
```powershell
# If behind corporate proxy
npm config set proxy http://proxy.company.com:8080
npm config set https-proxy http://proxy.company.com:8080
```

---

### Issue: "CORS policy" error

**Diagnosis**: Cross-Origin Resource Sharing issue

**Solution**:
```javascript
// In server/index.js, ensure CORS is configured:
const cors = require('cors');
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));

// For production, update origin:
origin: process.env.CLIENT_URL || 'http://localhost:3000'
```

---

### Issue: "SSL certificate" error

**Diagnosis**: HTTPS/SSL issue

**Solutions**:

#### For development:
```javascript
// Use HTTP (not HTTPS) for local development
// http://localhost:3000
```

#### For production:
```
- Ensure SSL certificate is valid
- Use Let's Encrypt for free SSL
- Check certificate expiration date
```

---

## 10. Windows-Specific Issues

### Issue: PowerShell script execution disabled

**Error**: "running scripts is disabled on this system"

**Solution**:
```powershell
# Option 1: Bypass for single script
powershell -ExecutionPolicy Bypass -File .\start.ps1

# Option 2: Change policy (requires admin)
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser

# Option 3: Use npm commands directly
npm start
```

---

### Issue: Path issues with backslashes

**Solution**:
```javascript
// Use path.join() for cross-platform compatibility
const path = require('path');
const filePath = path.join(__dirname, 'exports', 'file.pdf');

// Or use forward slashes (works on Windows too)
const filePath = './exports/file.pdf';
```

---

### Issue: "EPERM: operation not permitted"

**Diagnosis**: File permission issue

**Solutions**:

#### Solution 1: Close file if open
- Close Excel/PDF reader if file is open
- Try again

#### Solution 2: Run as administrator
- Right-click PowerShell
- Select "Run as Administrator"

#### Solution 3: Check antivirus
- Temporarily disable antivirus
- Add project folder to exclusions

---

### Issue: Long path names

**Error**: "ENAMETOOLONG"

**Solution**:
```powershell
# Enable long paths in Windows
# Run as Administrator:
New-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem" -Name "LongPathsEnabled" -Value 1 -PropertyType DWORD -Force

# Or move project to shorter path
# e.g., C:\Nasa instead of C:\Users\LENOVO\Downloads\Nasa
```

---

## 🔍 Debugging Tips

### Enable Debug Logging

#### Backend:
```javascript
// In server/index.js, add:
app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});
```

#### Frontend:
```javascript
// In components, add:
console.log('Component state:', state);
console.log('Props:', props);
```

---

### Check API Responses

```javascript
// In client/src/services/api.js, add:
axios.interceptors.response.use(
  response => {
    console.log('API Response:', response);
    return response;
  },
  error => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);
```

---

### Monitor Network Requests

1. Open browser DevTools (F12)
2. Go to Network tab
3. Perform action
4. Check requests:
   - Status codes (200 = success, 404 = not found, 500 = server error)
   - Response times
   - Request/response data

---

### Check Backend Logs

```powershell
# Backend logs show in terminal where you ran `npm start`
# Look for:
# - Error messages
# - Stack traces
# - API call logs
```

---

## 🆘 Still Having Issues?

### Systematic Debugging Process

1. **Identify the Problem**
   - What exactly is not working?
   - When did it start?
   - What changed?

2. **Check the Basics**
   - Is Node.js installed?
   - Are dependencies installed?
   - Are both servers running?
   - Is internet connected?

3. **Check the Logs**
   - Backend terminal output
   - Frontend terminal output
   - Browser console (F12)
   - Network tab in DevTools

4. **Isolate the Issue**
   - Does it work in different browser?
   - Does it work with different location?
   - Does it work with different date?

5. **Search for Solutions**
   - Check this troubleshooting guide
   - Search error message online
   - Check Stack Overflow
   - Check GitHub issues

6. **Ask for Help**
   - Provide error messages
   - Provide steps to reproduce
   - Provide system information
   - Provide relevant code snippets

---

## 📞 Getting Help

### Information to Provide

When asking for help, include:

```
1. Operating System: Windows 11
2. Node.js Version: (run: node --version)
3. npm Version: (run: npm --version)
4. Browser: Chrome/Firefox/Edge + version
5. Error Message: (exact error text)
6. Steps to Reproduce:
   - Step 1
   - Step 2
   - Step 3
7. Expected Behavior: What should happen
8. Actual Behavior: What actually happens
9. Screenshots: If applicable
10. Logs: Backend and frontend terminal output
```

---

## ✅ Verification Checklist

After fixing issues, verify:

- [ ] Backend starts without errors
- [ ] Frontend compiles successfully
- [ ] Can access http://localhost:3000
- [ ] Map displays correctly
- [ ] Can select location
- [ ] Can select date
- [ ] Can analyze weather
- [ ] Results display correctly
- [ ] Charts render properly
- [ ] Can export CSV
- [ ] Can export JSON
- [ ] Can export PDF
- [ ] No console errors
- [ ] No console warnings (or only minor ones)

---

## 🎯 Prevention Tips

### Avoid Future Issues

1. **Keep Dependencies Updated**
   ```powershell
   npm update
   cd client; npm update; cd ..
   ```

2. **Use Version Control**
   ```powershell
   git init
   git add .
   git commit -m "Working version"
   ```

3. **Document Changes**
   - Keep notes of what you modify
   - Comment your code
   - Update documentation

4. **Test Before Deploying**
   - Run full test suite
   - Test in multiple browsers
   - Test on different devices

5. **Monitor in Production**
   - Setup error logging
   - Monitor performance
   - Check logs regularly

---

**Most issues can be resolved by:**
1. Restarting servers
2. Reinstalling dependencies
3. Checking console for errors
4. Reading error messages carefully

**Good luck! 🍀**