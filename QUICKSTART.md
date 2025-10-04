# 🚀 Quick Start Guide - NASA Weather Dashboard

## Installation (5 minutes)

### Option 1: Automated Installation (Recommended)

Run the installation script:

```powershell
.\install.ps1
```

This will automatically install all dependencies for both backend and frontend.

### Option 2: Manual Installation

**Step 1: Install Backend Dependencies**
```powershell
npm install
```

**Step 2: Install Frontend Dependencies**
```powershell
cd client
npm install
cd ..
```

## Running the Application

### Option 1: Start Everything at Once (Recommended)

```powershell
npm run dev
```

This starts both backend (port 5000) and frontend (port 3000).

### Option 2: Start Separately

**Terminal 1 - Backend:**
```powershell
npm run server
```

**Terminal 2 - Frontend:**
```powershell
cd client
npm start
```

## Access the Application

Open your browser and go to:
```
http://localhost:3000
```

The backend API will be running at:
```
http://localhost:5000
```

## First Test

1. **Click on the map** - Try clicking on New York City area
2. **Select a date** - Choose July 15
3. **Click "Analyze Weather Likelihood"**
4. **View results** - See probabilities, charts, and trends
5. **Export data** - Try downloading CSV, JSON, or PDF

## Example Locations to Try

### 1. Miami, Florida (Hot & Humid)
- **Coordinates:** 25.7617°, -80.1918°
- **Best dates to test:** June-August
- **Expected:** High probability of very hot and uncomfortable conditions

### 2. New York City (Four Seasons)
- **Coordinates:** 40.7128°, -74.0060°
- **Best dates to test:** January (cold), July (hot)
- **Expected:** Seasonal variations

### 3. Seattle, Washington (Rainy)
- **Coordinates:** 47.6062°, -122.3321°
- **Best dates to test:** November-March
- **Expected:** High precipitation probability

### 4. Phoenix, Arizona (Desert)
- **Coordinates:** 33.4484°, -112.0740°
- **Best dates to test:** July-August
- **Expected:** Extreme heat, low precipitation

### 5. Chicago, Illinois (Windy City)
- **Coordinates:** 41.8781°, -87.6298°
- **Best dates to test:** December-February
- **Expected:** Cold and windy conditions

## Troubleshooting

### "Cannot find module" error
```powershell
# Reinstall dependencies
npm install
cd client
npm install
```

### Port already in use
```powershell
# Kill process on port 5000 (backend)
Get-Process -Id (Get-NetTCPConnection -LocalPort 5000).OwningProcess | Stop-Process

# Kill process on port 3000 (frontend)
Get-Process -Id (Get-NetTCPConnection -LocalPort 3000).OwningProcess | Stop-Process
```

### Map not loading
- Check your internet connection
- Map tiles are loaded from OpenStreetMap

### API errors
- The DEMO_KEY has rate limits
- Get a free API key from https://api.nasa.gov/
- Add it to `.env` file

## Getting NASA API Key (Optional but Recommended)

1. Visit: https://api.nasa.gov/
2. Fill out the form (takes 30 seconds)
3. Check your email for the API key
4. Open `.env` file in the project root
5. Replace `DEMO_KEY` with your key:
   ```
   NASA_API_KEY=your_key_here
   ```

## What to Expect

### First Request (2-5 seconds)
- Fetches data from NASA POWER API
- Processes 30+ years of historical data
- Calculates probabilities and trends

### Subsequent Requests (< 1 second)
- Data is cached for 24 hours
- Much faster response

## Features to Explore

✅ **Interactive Map** - Click anywhere in the world
✅ **Location Search** - Type city names
✅ **Date Selection** - Any day of the year
✅ **5 Weather Conditions** - Hot, Cold, Wet, Windy, Uncomfortable
✅ **Visual Charts** - Line charts, bar charts, progress bars
✅ **Historical Trends** - Compare time periods
✅ **Export Options** - CSV, JSON, PDF

## Next Steps

1. **Read FEATURES.md** - Learn about all features
2. **Read SETUP.md** - Detailed setup instructions
3. **Explore the code** - Well-commented and organized
4. **Customize** - Add your own features
5. **Deploy** - Share with others

## Project Structure

```
Nasa/
├── server/              # Backend (Node.js + Express)
│   ├── index.js        # Main server
│   ├── routes/         # API endpoints
│   └── services/       # Business logic
├── client/             # Frontend (React)
│   ├── src/
│   │   ├── components/ # React components
│   │   └── services/   # API client
│   └── public/         # Static files
├── .env                # Configuration
└── package.json        # Dependencies
```

## Common Commands

```powershell
# Install dependencies
npm install

# Start development servers
npm run dev

# Start backend only
npm run server

# Start frontend only (from client folder)
npm start

# Build for production
npm run build

# Run installation script
.\install.ps1

# Run start script
.\start.ps1
```

## Support

- **Documentation:** See README.md, SETUP.md, FEATURES.md
- **NASA POWER API:** https://power.larc.nasa.gov/docs/
- **Issues:** Check troubleshooting section above

## Tips for Best Results

1. **Be patient** - First request takes a few seconds
2. **Try different locations** - Compare coastal vs inland
3. **Compare dates** - See seasonal variations
4. **Export data** - Save results for later
5. **Check trends** - Look for climate change signals

---

**Ready to explore weather patterns? Start the app and click on the map! 🌍**