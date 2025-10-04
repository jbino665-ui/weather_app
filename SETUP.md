# NASA Weather Likelihood Dashboard - Setup Guide

## Quick Start

Follow these steps to get the application running on your machine.

### Prerequisites

1. **Node.js** (version 16 or higher)
   - Download from: https://nodejs.org/
   - Verify installation: `node --version`

2. **npm** (comes with Node.js)
   - Verify installation: `npm --version`

3. **NASA API Key** (Free)
   - Get your key at: https://api.nasa.gov/
   - It's instant and free!

### Installation Steps

#### Step 1: Install Backend Dependencies

Open PowerShell in the project root directory and run:

```powershell
npm install
```

This will install all backend dependencies including:
- Express (web server)
- Axios (HTTP client)
- PDFKit (PDF generation)
- json2csv (CSV export)
- And more...

#### Step 2: Install Frontend Dependencies

Navigate to the client folder and install React dependencies:

```powershell
cd client
npm install
```

This will install:
- React and React DOM
- Leaflet (maps)
- Recharts (data visualization)
- And more...

#### Step 3: Configure Environment Variables

The `.env` file is already created in the root directory with default values.

**Optional:** Get a free NASA API key:
1. Visit: https://api.nasa.gov/
2. Fill out the simple form
3. Copy your API key
4. Open `.env` file and replace `DEMO_KEY` with your key:
   ```
   NASA_API_KEY=your_actual_api_key_here
   ```

**Note:** The DEMO_KEY works but has rate limits. A free personal key gives you higher limits.

#### Step 4: Start the Application

From the project root directory, run:

```powershell
npm run dev
```

This will start both:
- **Backend server** on http://localhost:5000
- **Frontend React app** on http://localhost:3000

Your browser should automatically open to http://localhost:3000

If not, manually navigate to http://localhost:3000

### Alternative: Start Backend and Frontend Separately

If you prefer to run them separately:

**Terminal 1 - Backend:**
```powershell
npm run server
```

**Terminal 2 - Frontend:**
```powershell
cd client
npm start
```

## Troubleshooting

### Issue: "Cannot find module"
**Solution:** Make sure you ran `npm install` in both root and client directories.

### Issue: "Port already in use"
**Solution:** 
- Backend (port 5000): Change PORT in `.env` file
- Frontend (port 3000): React will prompt you to use a different port

### Issue: "NASA API rate limit exceeded"
**Solution:** Get a free API key from https://api.nasa.gov/ and add it to `.env`

### Issue: PowerShell execution policy error
**Solution:** Run PowerShell as Administrator and execute:
```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

### Issue: Map not displaying
**Solution:** Check your internet connection. The map tiles are loaded from OpenStreetMap.

## Testing the Application

1. **Open the app** at http://localhost:3000
2. **Click on the map** to select a location (try New York, Miami, or your city)
3. **Select a date** (month and day)
4. **Click "Analyze Weather Likelihood"**
5. **View results** including probabilities, charts, and trends
6. **Export data** using CSV, JSON, or PDF buttons

## Example Queries to Try

### 1. Summer Vacation Planning
- **Location:** Miami, Florida (25.7617°, -80.1918°)
- **Date:** July 15
- **Expected:** High probability of very hot and humid conditions

### 2. Winter Holiday
- **Location:** New York City (40.7128°, -74.0060°)
- **Date:** December 25
- **Expected:** Moderate to high probability of very cold conditions

### 3. Spring Break
- **Location:** Cancun, Mexico (21.1619°, -86.8515°)
- **Date:** March 20
- **Expected:** Warm temperatures, low precipitation probability

## Features to Explore

✅ **Interactive Map** - Click anywhere or search for locations
✅ **Date Selection** - Choose any day of the year
✅ **Weather Probabilities** - See likelihood of extreme conditions
✅ **Historical Charts** - Visualize trends over 30+ years
✅ **Trend Analysis** - Compare different time periods
✅ **Export Options** - Download results as CSV, JSON, or PDF

## API Endpoints

Once the backend is running, you can also access the API directly:

### Get Weather Likelihood
```
GET http://localhost:5000/api/weather/likelihood?lat=40.7128&lon=-74.0060&month=8&day=10
```

### Health Check
```
GET http://localhost:5000/api/health
```

## Project Structure

```
Nasa/
├── server/                 # Backend (Node.js + Express)
│   ├── index.js           # Main server file
│   ├── routes/            # API routes
│   ├── services/          # Business logic
│   └── utils/             # Helper functions
├── client/                # Frontend (React)
│   ├── public/            # Static files
│   └── src/
│       ├── components/    # React components
│       ├── services/      # API client
│       └── App.js         # Main app component
├── exports/               # Generated export files
├── package.json           # Backend dependencies
├── .env                   # Environment variables
└── README.md              # Documentation
```

## Next Steps

1. **Customize the UI** - Edit files in `client/src/components/`
2. **Add new weather parameters** - Extend `server/services/probability.js`
3. **Improve visualizations** - Modify `client/src/components/Charts.jsx`
4. **Add database caching** - Uncomment MongoDB code in services
5. **Deploy to production** - Use services like Heroku, Vercel, or AWS

## Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the README.md file
3. Check NASA POWER API documentation: https://power.larc.nasa.gov/docs/

## Credits

- **Data Source:** NASA POWER Project
- **Maps:** OpenStreetMap & Leaflet.js
- **Charts:** Recharts
- **Geocoding:** Nominatim (OpenStreetMap)

Enjoy exploring weather patterns! 🌍🌤️