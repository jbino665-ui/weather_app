# 🔌 API Documentation - NASA Weather Likelihood Dashboard

## Overview

This document provides complete API documentation for the NASA Weather Likelihood Dashboard backend.

**Base URL**: `http://localhost:5000/api` (development)

**Production URL**: `https://your-domain.com/api`

---

## Table of Contents

1. [Authentication](#authentication)
2. [Endpoints](#endpoints)
3. [Data Models](#data-models)
4. [Error Handling](#error-handling)
5. [Rate Limiting](#rate-limiting)
6. [Examples](#examples)

---

## Authentication

Currently, the API does not require authentication. All endpoints are publicly accessible.

### Future Authentication (Optional)

For production deployments with user accounts:

```javascript
// Add to request headers:
{
  "Authorization": "Bearer YOUR_JWT_TOKEN"
}
```

---

## Endpoints

### 1. Health Check

Check if API is running.

**Endpoint**: `GET /api/health`

**Parameters**: None

**Response**:
```json
{
  "status": "ok",
  "message": "NASA Weather Dashboard API is running",
  "timestamp": "2024-01-15T10:30:00.000Z"
}
```

**Status Codes**:
- `200 OK`: API is running

**Example**:
```bash
curl http://localhost:5000/api/health
```

---

### 2. Analyze Weather

Analyze weather likelihood for a specific location and date.

**Endpoint**: `POST /api/weather/analyze`

**Content-Type**: `application/json`

**Request Body**:
```json
{
  "latitude": 25.7617,
  "longitude": -80.1918,
  "month": 7,
  "day": 15
}
```

**Parameters**:

| Parameter | Type | Required | Description | Constraints |
|-----------|------|----------|-------------|-------------|
| latitude | number | Yes | Latitude coordinate | -90 to 90 |
| longitude | number | Yes | Longitude coordinate | -180 to 180 |
| month | number | Yes | Month of year | 1 to 12 |
| day | number | Yes | Day of month | 1 to 31 |

**Response**:
```json
{
  "location": {
    "latitude": 25.7617,
    "longitude": -80.1918,
    "name": "Miami, Florida, USA"
  },
  "date": {
    "month": 7,
    "day": 15,
    "monthName": "July"
  },
  "dataYears": 30,
  "conditions": [
    {
      "name": "Very Hot",
      "type": "veryHot",
      "probability": 72.5,
      "riskLevel": "Very High",
      "description": "72.5% chance of temperatures exceeding 90°F (32°C)",
      "statistics": {
        "average": 31.5,
        "median": 31.2,
        "min": 28.0,
        "max": 35.0,
        "stdDev": 1.8,
        "percentile25": 30.0,
        "percentile75": 33.0
      },
      "unit": "°C",
      "threshold": 32
    },
    {
      "name": "Very Cold",
      "type": "veryCold",
      "probability": 0,
      "riskLevel": "Very Low",
      "description": "0% chance of temperatures below 32°F (0°C)",
      "statistics": {
        "average": 24.5,
        "median": 24.8,
        "min": 22.0,
        "max": 27.0,
        "stdDev": 1.2,
        "percentile25": 23.5,
        "percentile75": 25.5
      },
      "unit": "°C",
      "threshold": 0
    },
    {
      "name": "Very Wet",
      "type": "veryWet",
      "probability": 35.0,
      "riskLevel": "Moderate",
      "description": "35% chance of precipitation exceeding 10mm",
      "statistics": {
        "average": 8.5,
        "median": 7.2,
        "min": 0,
        "max": 45.0,
        "stdDev": 9.5,
        "percentile25": 2.0,
        "percentile75": 12.0
      },
      "unit": "mm",
      "threshold": 10
    },
    {
      "name": "Very Windy",
      "type": "veryWindy",
      "probability": 15.0,
      "riskLevel": "Low",
      "description": "15% chance of wind speeds exceeding 22 mph (10 m/s)",
      "statistics": {
        "average": 5.2,
        "median": 5.0,
        "min": 2.0,
        "max": 12.0,
        "stdDev": 2.1,
        "percentile25": 4.0,
        "percentile75": 6.5
      },
      "unit": "m/s",
      "threshold": 10
    },
    {
      "name": "Very Uncomfortable",
      "type": "veryUncomfortable",
      "probability": 45.0,
      "riskLevel": "Moderate",
      "description": "45% chance of heat index exceeding 104°F (40°C)",
      "statistics": {
        "average": 38.5,
        "median": 38.2,
        "min": 35.0,
        "max": 43.0,
        "stdDev": 2.0,
        "percentile25": 37.0,
        "percentile75": 40.0
      },
      "unit": "°C",
      "threshold": 40
    }
  ],
  "trends": {
    "temperature": {
      "direction": "increasing",
      "change": 1.2,
      "percentChange": 4.5,
      "firstPeriod": {
        "years": "1990-2005",
        "average": 30.0
      },
      "secondPeriod": {
        "years": "2006-2021",
        "average": 31.2
      },
      "interpretation": "Temperature has increased over time"
    },
    "precipitation": {
      "direction": "decreasing",
      "change": -0.5,
      "percentChange": -2.1,
      "firstPeriod": {
        "years": "1990-2005",
        "average": 9.0
      },
      "secondPeriod": {
        "years": "2006-2021",
        "average": 8.5
      },
      "interpretation": "Precipitation has decreased over time"
    },
    "windSpeed": {
      "direction": "increasing",
      "change": 0.3,
      "percentChange": 1.8,
      "firstPeriod": {
        "years": "1990-2005",
        "average": 4.8
      },
      "secondPeriod": {
        "years": "2006-2021",
        "average": 5.1
      },
      "interpretation": "Wind speed has increased over time"
    }
  },
  "rawData": {
    "temperature": [30.5, 31.2, 29.8, ...],
    "temperatureMax": [33.0, 34.5, 32.1, ...],
    "temperatureMin": [28.0, 29.5, 27.5, ...],
    "precipitation": [5.2, 12.5, 0, ...],
    "windSpeed": [4.5, 6.2, 5.8, ...],
    "humidity": [75, 80, 72, ...],
    "years": [1990, 1991, 1992, ...]
  }
}
```

**Status Codes**:
- `200 OK`: Success
- `400 Bad Request`: Invalid parameters
- `500 Internal Server Error`: Server error

**Example**:
```bash
curl -X POST http://localhost:5000/api/weather/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "latitude": 25.7617,
    "longitude": -80.1918,
    "month": 7,
    "day": 15
  }'
```

---

### 3. Analyze Region

Analyze weather for multiple points in a region (grid).

**Endpoint**: `POST /api/weather/region`

**Content-Type**: `application/json`

**Request Body**:
```json
{
  "bounds": {
    "north": 26.0,
    "south": 25.5,
    "east": -80.0,
    "west": -80.5
  },
  "month": 7,
  "day": 15,
  "resolution": 0.5
}
```

**Parameters**:

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| bounds.north | number | Yes | Northern boundary |
| bounds.south | number | Yes | Southern boundary |
| bounds.east | number | Yes | Eastern boundary |
| bounds.west | number | Yes | Western boundary |
| month | number | Yes | Month (1-12) |
| day | number | Yes | Day (1-31) |
| resolution | number | No | Grid resolution (default: 0.5) |

**Response**:
```json
{
  "bounds": {
    "north": 26.0,
    "south": 25.5,
    "east": -80.0,
    "west": -80.5
  },
  "date": {
    "month": 7,
    "day": 15
  },
  "resolution": 0.5,
  "points": [
    {
      "latitude": 25.5,
      "longitude": -80.5,
      "conditions": { /* Same as analyze endpoint */ }
    },
    {
      "latitude": 25.5,
      "longitude": -80.0,
      "conditions": { /* Same as analyze endpoint */ }
    }
    // ... more points
  ]
}
```

**Status Codes**:
- `200 OK`: Success
- `400 Bad Request`: Invalid parameters
- `500 Internal Server Error`: Server error

**Note**: This endpoint can be slow for large regions. Consider implementing pagination or limiting grid size.

---

### 4. Export CSV

Export weather analysis as CSV file.

**Endpoint**: `POST /api/export/csv`

**Content-Type**: `application/json`

**Request Body**:
```json
{
  "data": {
    /* Same structure as analyze response */
  }
}
```

**Response**: CSV file download

**Content-Type**: `text/csv`

**Content-Disposition**: `attachment; filename="weather-analysis-LOCATION-DATE.csv"`

**Status Codes**:
- `200 OK`: Success
- `400 Bad Request`: Invalid data
- `500 Internal Server Error`: Export failed

**Example**:
```bash
curl -X POST http://localhost:5000/api/export/csv \
  -H "Content-Type: application/json" \
  -d @analysis-result.json \
  --output weather-analysis.csv
```

---

### 5. Export JSON

Export weather analysis as JSON file.

**Endpoint**: `POST /api/export/json`

**Content-Type**: `application/json`

**Request Body**:
```json
{
  "data": {
    /* Same structure as analyze response */
  }
}
```

**Response**: JSON file download

**Content-Type**: `application/json`

**Content-Disposition**: `attachment; filename="weather-analysis-LOCATION-DATE.json"`

**Status Codes**:
- `200 OK`: Success
- `400 Bad Request`: Invalid data
- `500 Internal Server Error`: Export failed

---

### 6. Export PDF

Export weather analysis as PDF file.

**Endpoint**: `POST /api/export/pdf`

**Content-Type**: `application/json`

**Request Body**:
```json
{
  "data": {
    /* Same structure as analyze response */
  }
}
```

**Response**: PDF file download

**Content-Type**: `application/pdf`

**Content-Disposition**: `attachment; filename="weather-analysis-LOCATION-DATE.pdf"`

**Status Codes**:
- `200 OK`: Success
- `400 Bad Request`: Invalid data
- `500 Internal Server Error`: Export failed

---

## Data Models

### Location Object

```typescript
{
  latitude: number;    // -90 to 90
  longitude: number;   // -180 to 180
  name?: string;       // Location name (if available)
}
```

### Date Object

```typescript
{
  month: number;       // 1-12
  day: number;         // 1-31
  monthName: string;   // "January", "February", etc.
}
```

### Condition Object

```typescript
{
  name: string;              // "Very Hot", "Very Cold", etc.
  type: string;              // "veryHot", "veryCold", etc.
  probability: number;       // 0-100
  riskLevel: string;         // "Very Low", "Low", "Moderate", "High", "Very High"
  description: string;       // Human-readable description
  statistics: Statistics;    // Statistical measures
  unit: string;              // "°C", "mm", "m/s"
  threshold: number;         // Threshold value
}
```

### Statistics Object

```typescript
{
  average: number;      // Mean value
  median: number;       // 50th percentile
  min: number;          // Minimum value
  max: number;          // Maximum value
  stdDev: number;       // Standard deviation
  percentile25: number; // 25th percentile
  percentile75: number; // 75th percentile
}
```

### Trend Object

```typescript
{
  direction: string;    // "increasing", "decreasing", "stable"
  change: number;       // Absolute change
  percentChange: number;// Percentage change
  firstPeriod: {
    years: string;      // "1990-2005"
    average: number;    // Average for period
  };
  secondPeriod: {
    years: string;      // "2006-2021"
    average: number;    // Average for period
  };
  interpretation: string; // Human-readable interpretation
}
```

---

## Error Handling

### Error Response Format

```json
{
  "error": {
    "message": "Error description",
    "status": 400,
    "details": "Additional error details (optional)"
  }
}
```

### Common Error Codes

| Status Code | Meaning | Common Causes |
|-------------|---------|---------------|
| 400 | Bad Request | Invalid parameters, missing required fields |
| 404 | Not Found | Endpoint doesn't exist |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Server error, NASA API error |
| 503 | Service Unavailable | NASA API down, network error |

### Error Examples

#### Invalid Latitude
```json
{
  "error": {
    "message": "Invalid latitude. Must be between -90 and 90",
    "status": 400
  }
}
```

#### NASA API Rate Limit
```json
{
  "error": {
    "message": "NASA API rate limit exceeded. Please try again later or use a personal API key.",
    "status": 429,
    "details": "DEMO_KEY allows 30 requests per hour"
  }
}
```

#### No Data Available
```json
{
  "error": {
    "message": "No data available for this location",
    "status": 404,
    "details": "NASA POWER API returned no data for coordinates: 0, 0"
  }
}
```

---

## Rate Limiting

### NASA API Limits

| Key Type | Requests per Hour | Requests per Day |
|----------|-------------------|------------------|
| DEMO_KEY | 30 | 720 |
| Personal Key | 1,000 | 24,000 |

### Application Caching

- **Cache Duration**: 24 hours
- **Cache Key**: `${latitude}_${longitude}_${month}_${day}`
- **Cache Hit**: Returns cached data (< 1 second)
- **Cache Miss**: Fetches from NASA API (3-7 seconds)

### Best Practices

1. **Use Personal API Key**: Get free key from https://api.nasa.gov/
2. **Implement Client-Side Caching**: Cache results in browser
3. **Batch Requests**: Use region endpoint for multiple points
4. **Retry Logic**: Implement exponential backoff for failed requests

---

## Examples

### JavaScript (Axios)

```javascript
const axios = require('axios');

async function analyzeWeather() {
  try {
    const response = await axios.post('http://localhost:5000/api/weather/analyze', {
      latitude: 25.7617,
      longitude: -80.1918,
      month: 7,
      day: 15
    });
    
    console.log('Weather Analysis:', response.data);
    console.log('Very Hot Probability:', response.data.conditions[0].probability);
  } catch (error) {
    console.error('Error:', error.response?.data || error.message);
  }
}

analyzeWeather();
```

### JavaScript (Fetch)

```javascript
async function analyzeWeather() {
  try {
    const response = await fetch('http://localhost:5000/api/weather/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        latitude: 25.7617,
        longitude: -80.1918,
        month: 7,
        day: 15
      })
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    console.log('Weather Analysis:', data);
  } catch (error) {
    console.error('Error:', error);
  }
}

analyzeWeather();
```

### Python

```python
import requests
import json

def analyze_weather():
    url = 'http://localhost:5000/api/weather/analyze'
    data = {
        'latitude': 25.7617,
        'longitude': -80.1918,
        'month': 7,
        'day': 15
    }
    
    try:
        response = requests.post(url, json=data)
        response.raise_for_status()
        
        result = response.json()
        print('Weather Analysis:', json.dumps(result, indent=2))
        print('Very Hot Probability:', result['conditions'][0]['probability'])
    except requests.exceptions.RequestException as e:
        print('Error:', e)

analyze_weather()
```

### cURL

```bash
# Analyze weather
curl -X POST http://localhost:5000/api/weather/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "latitude": 25.7617,
    "longitude": -80.1918,
    "month": 7,
    "day": 15
  }'

# Health check
curl http://localhost:5000/api/health

# Export CSV
curl -X POST http://localhost:5000/api/export/csv \
  -H "Content-Type: application/json" \
  -d @analysis-result.json \
  --output weather-analysis.csv
```

### React Component

```javascript
import { useState } from 'react';
import axios from 'axios';

function WeatherAnalyzer() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const analyzeWeather = async (lat, lon, month, day) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.post('/api/weather/analyze', {
        latitude: lat,
        longitude: lon,
        month: month,
        day: day
      });
      
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error?.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {loading && <p>Loading...</p>}
      {error && <p>Error: {error}</p>}
      {result && (
        <div>
          <h2>{result.location.name}</h2>
          <p>Very Hot: {result.conditions[0].probability}%</p>
        </div>
      )}
    </div>
  );
}
```

---

## Testing

### Postman Collection

Import this collection into Postman:

```json
{
  "info": {
    "name": "NASA Weather Dashboard API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "url": "http://localhost:5000/api/health"
      }
    },
    {
      "name": "Analyze Weather",
      "request": {
        "method": "POST",
        "url": "http://localhost:5000/api/weather/analyze",
        "header": [
          {
            "key": "Content-Type",
            "value": "application/json"
          }
        ],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"latitude\": 25.7617,\n  \"longitude\": -80.1918,\n  \"month\": 7,\n  \"day\": 15\n}"
        }
      }
    }
  ]
}
```

---

## Versioning

Current API Version: **v1**

Future versions will be accessible via:
- `/api/v2/weather/analyze`
- `/api/v3/weather/analyze`

---

## Changelog

### Version 1.0.0 (Current)
- Initial release
- Weather analysis endpoint
- Region analysis endpoint
- Export endpoints (CSV, JSON, PDF)
- Health check endpoint

---

## Support

For API issues or questions:
1. Check [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
2. Review error messages carefully
3. Check NASA POWER API status
4. Create GitHub issue with details

---

**API Documentation Complete! 🎉**

For frontend integration examples, see `client/src/services/api.js`