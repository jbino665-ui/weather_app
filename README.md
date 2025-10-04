# NASA Weather Likelihood Dashboard

A web application that uses NASA Earth observation datasets to determine the likelihood of specific weather conditions for any location and day of the year.

## Features

- 🌍 **Interactive Location Selection**: Type location name, drop a pin, or draw boundaries on map
- 📅 **Date Selection**: Choose any day of the year to analyze historical patterns
- 📊 **Visual Analytics**: Graphs, charts, and probability distributions
- 🗺️ **Map Visualizations**: Heat maps showing likelihood of weather events
- 📄 **Export Options**: Download results as CSV, JSON, or PDF
- 🔄 **Historical Trends**: Compare probabilities across decades

## Weather Conditions Analyzed

- Very Hot (extreme temperatures)
- Very Cold (freezing conditions)
- Very Windy (high wind speeds)
- Very Wet (heavy precipitation)
- Very Uncomfortable (heat index + humidity)
- Additional: Dust concentration, snowfall, cloud cover

## Tech Stack

### Frontend
- React 18
- TailwindCSS
- Leaflet.js (interactive maps)
- Recharts (data visualization)
- Axios (API calls)

### Backend
- Node.js + Express
- NASA POWER API integration
- MongoDB (optional caching)
- PDFKit (PDF generation)
- json2csv (CSV exports)

## Installation

### Prerequisites
- Node.js 16+ and npm
- MongoDB (optional, for caching)

### Setup

1. Clone the repository
```bash
git clone <repository-url>
cd Nasa
```

2. Install dependencies
```bash
npm run install-all
```

3. Configure environment variables
```bash
cp .env.example .env
# Edit .env and add your NASA API key
```

4. Get NASA API Key (Free)
- Visit: https://api.nasa.gov/
- Sign up for a free API key
- Add it to your `.env` file

5. Start the application
```bash
npm run dev
```

The backend will run on `http://localhost:5000`
The frontend will run on `http://localhost:3000`

## NASA Data Sources

This application uses:
- **NASA POWER API**: Prediction Of Worldwide Energy Resources
  - Temperature, precipitation, wind speed, humidity
  - 40+ years of historical data
  - Global coverage at 0.5° x 0.5° resolution

## API Endpoints

### GET `/api/weather/likelihood`
Get weather likelihood for a location and date

**Query Parameters:**
- `lat`: Latitude
- `lon`: Longitude
- `month`: Month (1-12)
- `day`: Day (1-31)

**Response:**
```json
{
  "location": { "lat": 40.7128, "lon": -74.0060 },
  "date": { "month": 8, "day": 10 },
  "likelihoods": {
    "veryHot": { "probability": 0.72, "threshold": 90 },
    "veryWet": { "probability": 0.25, "threshold": 15 },
    "veryUncomfortable": { "probability": 0.40 }
  },
  "historicalData": [...],
  "trends": {...}
}
```

### POST `/api/export/csv`
Export data as CSV

### POST `/api/export/json`
Export data as JSON

### POST `/api/export/pdf`
Export data as PDF

## Usage Examples

### Family Vacation Planning
Select Miami, FL for July 15th to see:
- 68% chance of temperatures exceeding 90°F
- 40% chance of rainfall above 10mm
- High humidity probability

### Hiking Trip
Check trail conditions for specific dates:
- Temperature ranges
- Precipitation likelihood
- Wind speed probabilities

### Fishing Planning
Analyze lake conditions:
- Wind speed probabilities
- Rainfall chances
- Temperature comfort levels

## Project Structure

```
Nasa/
├── server/
│   ├── index.js              # Express server
│   ├── routes/
│   │   ├── weather.js        # Weather API routes
│   │   └── export.js         # Export routes
│   ├── services/
│   │   ├── nasaAPI.js        # NASA API integration
│   │   ├── probability.js    # Probability calculations
│   │   └── export.js         # Export services
│   ├── models/
│   │   └── WeatherCache.js   # MongoDB models
│   └── utils/
│       └── helpers.js        # Utility functions
├── client/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── MapSelector.jsx
│   │   │   ├── DateSelector.jsx
│   │   │   ├── Charts/
│   │   │   └── Results/
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── package.json
├── .env.example
└── README.md
```

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

MIT License

## Acknowledgments

- NASA POWER Project for providing free Earth observation data
- OpenStreetMap for map tiles