# 🏗️ Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER BROWSER                             │
│                     http://localhost:3000                        │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ HTTP Requests
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                    REACT FRONTEND                                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Components:                                              │  │
│  │  • Dashboard.jsx      - Main container                   │  │
│  │  • MapSelector.jsx    - Interactive map (Leaflet)        │  │
│  │  • DateSelector.jsx   - Date picker                      │  │
│  │  • Results.jsx        - Results display                  │  │
│  │  • Charts.jsx         - Data visualization (Recharts)    │  │
│  │  • ExportButtons.jsx  - Export controls                  │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Services:                                                │  │
│  │  • api.js - API client (Axios)                           │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ API Calls (Axios)
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                   EXPRESS BACKEND                                │
│                  http://localhost:5000                           │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Routes:                                                  │  │
│  │  • /api/weather/likelihood  - Get weather probabilities  │  │
│  │  • /api/weather/region      - Region analysis            │  │
│  │  • /api/export/csv          - Export as CSV              │  │
│  │  • /api/export/json         - Export as JSON             │  │
│  │  • /api/export/pdf          - Export as PDF              │  │
│  │  • /api/health              - Health check               │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Services:                                                │  │
│  │  • nasaAPI.js       - NASA API integration               │  │
│  │  • probability.js   - Probability calculations           │  │
│  │  • export.js        - Export generation                  │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Cache:                                                   │  │
│  │  • node-cache (24-hour TTL)                              │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ HTTPS Requests
                             │
┌────────────────────────────▼────────────────────────────────────┐
│                    NASA POWER API                                │
│              https://power.larc.nasa.gov/api                     │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Data Parameters:                                         │  │
│  │  • T2M, T2M_MAX, T2M_MIN  - Temperature                  │  │
│  │  • PRECTOTCORR            - Precipitation                │  │
│  │  • WS2M, WS10M            - Wind Speed                   │  │
│  │  • RH2M, QV2M             - Humidity                     │  │
│  │  • PS                     - Pressure                     │  │
│  │  • ALLSKY_SFC_SW_DWN      - Solar Radiation             │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Coverage:                                                │  │
│  │  • Global (0.5° x 0.5° resolution)                       │  │
│  │  • 40+ years of data (1981-present)                      │  │
│  │  • Satellite + Model data                                │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. User Interaction Flow

```
User clicks map
    ↓
MapSelector captures coordinates
    ↓
User selects date
    ↓
DateSelector updates state
    ↓
User clicks "Analyze"
    ↓
Dashboard calls API service
    ↓
API service sends request to backend
    ↓
Backend processes request
    ↓
Results displayed in Dashboard
```

### 2. Backend Processing Flow

```
API Request received
    ↓
Validate parameters (lat, lon, month, day)
    ↓
Check cache for existing data
    ↓
If cached → Return cached data
    ↓
If not cached:
    ↓
Fetch from NASA POWER API
    ↓
Process raw data (30+ years)
    ↓
Calculate statistics (mean, median, std dev)
    ↓
Calculate probabilities for each condition
    ↓
Calculate historical trends
    ↓
Cache results (24 hours)
    ↓
Return JSON response
```

### 3. Export Flow

```
User clicks export button
    ↓
Frontend sends data to export endpoint
    ↓
Backend generates file (CSV/JSON/PDF)
    ↓
File sent as download
    ↓
Browser downloads file
    ↓
Temporary file deleted (PDF only)
```

## Component Hierarchy

```
App
└── Header
└── Dashboard
    ├── MapSelector
    │   └── LocationMarker
    ├── DateSelector
    ├── Results
    │   ├── LikelihoodCard (x5)
    │   ├── Charts
    │   │   ├── BarChart (Probabilities)
    │   │   ├── LineChart (Temperature)
    │   │   └── LineChart (Precipitation)
    │   ├── TrendsSection
    │   │   └── TrendCard (x3)
    │   └── ExportButtons
    └── Info Panels
```

## API Endpoints

### Weather Endpoints

#### GET /api/weather/likelihood
**Purpose:** Get weather likelihood for a specific location and date

**Parameters:**
- `lat` (number): Latitude (-90 to 90)
- `lon` (number): Longitude (-180 to 180)
- `month` (number): Month (1-12)
- `day` (number): Day (1-31)

**Response:**
```json
{
  "location": {
    "lat": 40.7128,
    "lon": -74.0060,
    "name": "New York, USA",
    "city": "New York",
    "country": "United States"
  },
  "date": {
    "month": 7,
    "day": 15,
    "monthName": "July"
  },
  "likelihoods": {
    "veryHot": {
      "probability": 0.72,
      "threshold": 32,
      "thresholdF": 90,
      "description": "Very High",
      "message": "72% chance of temperatures exceeding 90°F",
      "stats": { "mean": 31.5, "min": 25, "max": 38 }
    },
    "veryCold": { ... },
    "veryWet": { ... },
    "veryWindy": { ... },
    "veryUncomfortable": { ... }
  },
  "historicalData": { ... },
  "trends": {
    "temperature": {
      "change": 1.2,
      "percentChange": 4.5,
      "direction": "increasing"
    },
    "precipitation": { ... },
    "wind": { ... }
  },
  "metadata": {
    "dataSource": "NASA POWER Project",
    "yearsAnalyzed": 30,
    "generatedAt": "2024-01-15T10:30:00Z"
  }
}
```

#### GET /api/weather/region
**Purpose:** Get weather likelihood for a region (multiple points)

**Parameters:**
- `bounds` (JSON string): `{"north": 41, "south": 40, "east": -73, "west": -75}`
- `month` (number): Month (1-12)
- `day` (number): Day (1-31)

**Response:**
```json
{
  "bounds": { "north": 41, "south": 40, "east": -73, "west": -75 },
  "date": { "month": 7, "day": 15 },
  "gridSize": 5,
  "points": [
    { "lat": 40.0, "lon": -75.0, "likelihoods": { ... } },
    { "lat": 40.0, "lon": -74.5, "likelihoods": { ... } },
    ...
  ]
}
```

### Export Endpoints

#### POST /api/export/csv
**Purpose:** Export data as CSV file

**Body:** Full weather likelihood response object

**Response:** CSV file download

#### POST /api/export/json
**Purpose:** Export data as JSON file

**Body:** Full weather likelihood response object

**Response:** JSON file download

#### POST /api/export/pdf
**Purpose:** Export data as PDF report

**Body:** Full weather likelihood response object

**Response:** PDF file download

### Utility Endpoints

#### GET /api/health
**Purpose:** Check API health status

**Response:**
```json
{
  "status": "ok",
  "message": "NASA Weather Dashboard API is running",
  "timestamp": "2024-01-15T10:30:00Z"
}
```

## Technology Stack Details

### Frontend Technologies

| Technology | Purpose | Why Chosen |
|------------|---------|------------|
| React 19 | UI Framework | Component-based, efficient rendering |
| TailwindCSS | Styling | Utility-first, rapid development |
| Leaflet.js | Maps | Open-source, feature-rich |
| Recharts | Charts | React-native, responsive |
| Axios | HTTP Client | Promise-based, interceptors |

### Backend Technologies

| Technology | Purpose | Why Chosen |
|------------|---------|------------|
| Node.js | Runtime | JavaScript everywhere, async I/O |
| Express | Web Framework | Minimal, flexible, widely used |
| node-cache | Caching | In-memory, simple, fast |
| PDFKit | PDF Generation | Powerful, customizable |
| json2csv | CSV Export | Easy to use, reliable |
| Axios | HTTP Client | NASA API requests |

## Performance Considerations

### Caching Strategy
- **Cache Duration:** 24 hours
- **Cache Key:** `nasa_{lat}_{lon}_{startYear}_{endYear}`
- **Benefits:** 
  - Reduces NASA API calls
  - Faster response times (< 1 second vs 2-5 seconds)
  - Reduces server load

### API Rate Limiting
- **DEMO_KEY:** 30 requests per hour, 50 per day
- **Personal Key:** 1000 requests per hour
- **Recommendation:** Get free personal key

### Data Processing
- **Historical Data:** 30+ years processed per request
- **Calculations:** Mean, median, std dev, percentiles
- **Probability Computation:** Real-time threshold analysis
- **Trend Analysis:** Period comparison

## Security Considerations

### Environment Variables
- API keys stored in `.env` file
- `.env` excluded from git
- `.env.example` provided as template

### CORS Configuration
- Restricted to CLIENT_URL
- Configurable in `.env`
- Credentials support enabled

### Input Validation
- Latitude: -90 to 90
- Longitude: -180 to 180
- Month: 1 to 12
- Day: 1 to 31

### Error Handling
- Try-catch blocks throughout
- Meaningful error messages
- HTTP status codes
- Client-side error display

## Scalability

### Current Limitations
- Single server instance
- In-memory caching (lost on restart)
- Sequential API requests

### Scaling Options

#### Horizontal Scaling
- Load balancer (Nginx, AWS ELB)
- Multiple server instances
- Shared cache (Redis)

#### Vertical Scaling
- Increase server resources
- Optimize algorithms
- Database caching

#### Database Integration
- MongoDB for persistent cache
- PostgreSQL for analytics
- Time-series database for historical data

## Deployment Architecture

### Development
```
Local Machine
├── Backend: localhost:5000
└── Frontend: localhost:3000
```

### Production (Example)
```
Internet
    ↓
CDN (Cloudflare)
    ↓
Load Balancer
    ↓
┌─────────────┬─────────────┐
│   Server 1  │   Server 2  │
│  Backend    │  Backend    │
└─────────────┴─────────────┘
    ↓
Redis Cache
    ↓
MongoDB (optional)
```

### Recommended Hosting

**Backend:**
- Heroku (easy deployment)
- AWS EC2 (scalable)
- DigitalOcean (cost-effective)

**Frontend:**
- Vercel (optimized for React)
- Netlify (easy CI/CD)
- AWS S3 + CloudFront (scalable)

## Monitoring & Logging

### Current Logging
- Console logs for requests
- Error logging
- API call tracking

### Production Recommendations
- Winston or Bunyan for logging
- Log aggregation (ELK stack)
- Error tracking (Sentry)
- Performance monitoring (New Relic)
- Uptime monitoring (Pingdom)

## Future Enhancements

### Planned Features
1. User authentication
2. Saved locations
3. Email reports
4. Mobile app
5. Real-time notifications
6. Social sharing
7. API key management
8. Custom thresholds
9. Multi-location comparison
10. Climate change projections

### Technical Improvements
1. WebSocket for real-time updates
2. Service workers for offline support
3. Progressive Web App (PWA)
4. GraphQL API
5. Microservices architecture
6. Kubernetes deployment
7. CI/CD pipeline
8. Automated testing
9. Performance optimization
10. Accessibility improvements

---

**This architecture provides a solid foundation for a scalable, maintainable weather analysis platform! 🏗️**