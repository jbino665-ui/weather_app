# 📦 Complete Installation Guide

## Prerequisites Check

Before starting, ensure you have:

### 1. Node.js and npm
```powershell
# Check Node.js version (should be 16+)
node --version

# Check npm version
npm --version
```

If not installed, download from: https://nodejs.org/ (LTS version recommended)

### 2. PowerShell Execution Policy

You may need to allow script execution. Run PowerShell as Administrator:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

## Installation Methods

### Method 1: Automated Installation (Easiest) ⭐

1. Open PowerShell in the project directory
2. Run the installation script:

```powershell
.\install.ps1
```

This will automatically install all dependencies for both backend and frontend.

### Method 2: Manual Installation

#### Step 1: Install Backend Dependencies

```powershell
npm install
```

This installs:
- express (web server)
- cors (cross-origin requests)
- axios (HTTP client)
- dotenv (environment variables)
- mongoose (MongoDB - optional)
- node-cache (caching)
- pdfkit (PDF generation)
- json2csv (CSV export)
- date-fns (date utilities)
- @turf/turf (geospatial calculations)

#### Step 2: Install Frontend Dependencies

```powershell
cd client
npm install
cd ..
```

This installs:
- react & react-dom (UI framework)
- axios (API client)
- leaflet & react-leaflet (interactive maps)
- recharts (data visualization)
- date-fns (date utilities)
- react-scripts (build tools)

## Configuration

### 1. Environment Variables

The `.env` file is already created with default values:

```env
PORT=5000
NODE_ENV=development
NASA_API_KEY=DEMO_KEY
CLIENT_URL=http://localhost:3000
```

### 2. Get NASA API Key (Optional but Recommended)

The DEMO_KEY works but has rate limits. Get a free personal key:

1. Visit: https://api.nasa.gov/
2. Fill out the form (takes 30 seconds)
3. Check your email for the API key
4. Update `.env` file:
   ```env
   NASA_API_KEY=your_actual_key_here
   ```

## Running the Application

### Option 1: Run Everything Together (Recommended)

```powershell
npm run dev
```

This starts:
- Backend server on http://localhost:5000
- Frontend app on http://localhost:3000

Your browser should automatically open to http://localhost:3000

### Option 2: Run Separately

**Terminal 1 - Backend:**
```powershell
npm run server
```

**Terminal 2 - Frontend:**
```powershell
cd client
npm start
```

### Option 3: Use Start Script

```powershell
.\start.ps1
```

## Verification

### 1. Check Backend

Open browser to: http://localhost:5000/api/health

You should see:
```json
{
  "status": "ok",
  "message": "NASA Weather Dashboard API is running",
  "timestamp": "2024-01-..."
}
```

### 2. Check Frontend

Open browser to: http://localhost:3000

You should see the NASA Weather Likelihood Dashboard with:
- Header with title
- Interactive map
- Date selector
- Analyze button

### 3. Test Full Workflow

1. Click on the map (try New York City area)
2. Select a date (e.g., July 15)
3. Click "Analyze Weather Likelihood"
4. Wait 2-5 seconds for results
5. View probabilities, charts, and trends
6. Try exporting as CSV, JSON, or PDF

## Troubleshooting

### Issue: "npm is not recognized"

**Cause:** Node.js not installed or not in PATH

**Solution:**
1. Install Node.js from https://nodejs.org/
2. Restart PowerShell
3. Verify: `node --version`

### Issue: "Cannot load scripts - execution policy"

**Cause:** PowerShell script execution is disabled

**Solution:**
```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

### Issue: "Port 5000 already in use"

**Cause:** Another application is using port 5000

**Solution 1:** Kill the process
```powershell
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process
```

**Solution 2:** Change port in `.env`
```env
PORT=5001
```

### Issue: "Port 3000 already in use"

**Cause:** Another React app is running

**Solution:** React will prompt you to use a different port (press Y)

### Issue: "Cannot find module"

**Cause:** Dependencies not installed

**Solution:**
```powershell
# Backend
npm install

# Frontend
cd client
npm install
cd ..
```

### Issue: "NASA API rate limit exceeded"

**Cause:** Using DEMO_KEY with too many requests

**Solution:** Get a free API key from https://api.nasa.gov/

### Issue: "Map not displaying"

**Cause:** Internet connection or Leaflet CSS not loaded

**Solution:**
1. Check internet connection
2. Verify Leaflet CSS in `client/public/index.html`
3. Clear browser cache

### Issue: "Charts not rendering"

**Cause:** Recharts library not installed

**Solution:**
```powershell
cd client
npm install recharts
cd ..
```

### Issue: "CORS errors in browser console"

**Cause:** Backend not running or CORS misconfigured

**Solution:**
1. Ensure backend is running on port 5000
2. Check `.env` file has correct CLIENT_URL
3. Restart both servers

## Project Structure

```
Nasa/
├── server/                      # Backend (Node.js + Express)
│   ├── index.js                # Main server file
│   ├── routes/
│   │   ├── weather.js          # Weather API endpoints
│   │   └── export.js           # Export endpoints
│   ├── services/
│   │   ├── nasaAPI.js          # NASA API integration
│   │   ├── probability.js      # Probability calculations
│   │   └── export.js           # Export services (CSV, JSON, PDF)
│   └── utils/
│       └── helpers.js          # Utility functions
│
├── client/                      # Frontend (React)
│   ├── public/
│   │   ├── index.html          # HTML template
│   │   └── manifest.json       # PWA manifest
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx   # Main dashboard
│   │   │   ├── MapSelector.jsx # Interactive map
│   │   │   ├── DateSelector.jsx# Date picker
│   │   │   ├── Results.jsx     # Results display
│   │   │   ├── Charts.jsx      # Data visualization
│   │   │   ├── LikelihoodCard.jsx # Condition cards
│   │   │   ├── TrendsSection.jsx  # Trends display
│   │   │   ├── ExportButtons.jsx  # Export controls
│   │   │   └── Header.jsx      # Page header
│   │   ├── services/
│   │   │   └── api.js          # API client
│   │   ├── App.js              # Main app component
│   │   ├── index.js            # Entry point
│   │   └── index.css           # Global styles
│   ├── package.json            # Frontend dependencies
│   └── tailwind.config.js      # Tailwind configuration
│
├── exports/                     # Generated export files
├── package.json                 # Backend dependencies
├── .env                         # Environment variables
├── .env.example                 # Environment template
├── .gitignore                   # Git ignore rules
├── README.md                    # Project overview
├── SETUP.md                     # Detailed setup guide
├── FEATURES.md                  # Features documentation
├── QUICKSTART.md                # Quick start guide
├── INSTALLATION_GUIDE.md        # This file
├── install.ps1                  # Installation script
└── start.ps1                    # Start script
```

## Dependencies Overview

### Backend Dependencies

| Package | Purpose | Version |
|---------|---------|---------|
| express | Web server framework | ^4.18.2 |
| cors | Cross-origin resource sharing | ^2.8.5 |
| axios | HTTP client for NASA API | ^1.6.2 |
| dotenv | Environment variable management | ^16.3.1 |
| mongoose | MongoDB ODM (optional) | ^8.0.3 |
| node-cache | In-memory caching | ^5.1.2 |
| pdfkit | PDF generation | ^0.13.0 |
| json2csv | CSV export | ^6.0.0-alpha.2 |
| date-fns | Date utilities | ^3.0.6 |
| @turf/turf | Geospatial calculations | ^6.5.0 |

### Frontend Dependencies

| Package | Purpose | Version |
|---------|---------|---------|
| react | UI framework | ^19.2.0 |
| react-dom | React DOM renderer | ^19.2.0 |
| react-scripts | Build tools | 5.0.1 |
| axios | API client | ^1.6.2 |
| leaflet | Map library | ^1.9.4 |
| react-leaflet | React wrapper for Leaflet | ^4.2.1 |
| recharts | Data visualization | ^2.10.3 |
| date-fns | Date utilities | ^3.0.6 |

## Next Steps

After successful installation:

1. **Read the documentation:**
   - `README.md` - Project overview
   - `FEATURES.md` - Detailed features
   - `QUICKSTART.md` - Quick start guide

2. **Test the application:**
   - Try different locations
   - Compare different dates
   - Export results

3. **Customize:**
   - Modify thresholds in `server/services/probability.js`
   - Customize UI in `client/src/components/`
   - Add new weather parameters

4. **Deploy:**
   - Backend: Heroku, AWS, DigitalOcean
   - Frontend: Vercel, Netlify, GitHub Pages

## Support

If you encounter issues:

1. Check this troubleshooting section
2. Review the error messages carefully
3. Check browser console for frontend errors
4. Check terminal for backend errors
5. Verify all dependencies are installed
6. Ensure ports 3000 and 5000 are available

## Additional Resources

- **NASA POWER API:** https://power.larc.nasa.gov/docs/
- **Leaflet.js:** https://leafletjs.com/
- **Recharts:** https://recharts.org/
- **React:** https://react.dev/
- **Express:** https://expressjs.com/

---

**Installation complete! Ready to explore weather patterns! 🌍🌤️**