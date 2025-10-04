const express = require('express');
const router = express.Router();
const { fetchDailyClimatology, getLocationName } = require('../services/nasaAPI');
const { calculateWeatherLikelihoods } = require('../services/probability');
const { predictWeather, predictWeeklyWeather, analyzeClimateTrends } = require('../services/weatherPrediction');

/**
 * GET /api/weather/likelihood
 * Get weather likelihood for a specific location and date
 * 
 * Query params:
 * - lat: latitude
 * - lon: longitude
 * - month: month (1-12)
 * - day: day (1-31)
 * - year: year (optional, for specific year analysis)
 */
router.get('/likelihood', async (req, res) => {
  try {
    const { lat, lon, month, day, year } = req.query;
    
    // Validate inputs
    if (!lat || !lon || !month || !day) {
      return res.status(400).json({
        error: 'Missing required parameters: lat, lon, month, day'
      });
    }
    
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);
    const monthNum = parseInt(month);
    const dayNum = parseInt(day);
    const yearNum = year ? parseInt(year) : null;
    
    // Validate ranges
    if (latitude < -90 || latitude > 90) {
      return res.status(400).json({ error: 'Latitude must be between -90 and 90' });
    }
    
    if (longitude < -180 || longitude > 180) {
      return res.status(400).json({ error: 'Longitude must be between -180 and 180' });
    }
    
    if (monthNum < 1 || monthNum > 12) {
      return res.status(400).json({ error: 'Month must be between 1 and 12' });
    }
    
    if (dayNum < 1 || dayNum > 31) {
      return res.status(400).json({ error: 'Day must be between 1 and 31' });
    }
    
    if (yearNum && (yearNum < 1981 || yearNum > new Date().getFullYear())) {
      return res.status(400).json({ error: 'Year must be between 1981 and current year' });
    }
    
    console.log(`Fetching weather likelihood for: ${latitude}, ${longitude} on ${monthNum}/${dayNum}${yearNum ? `/${yearNum}` : ''}`);
    
    // Fetch location name
    const locationInfo = await getLocationName(latitude, longitude);
    
    // Fetch NASA data
    const nasaData = await fetchDailyClimatology(latitude, longitude, monthNum, dayNum, yearNum);
    
    // Calculate likelihoods
    const likelihoods = calculateWeatherLikelihoods(nasaData);
    
    // Prepare response
    const response = {
      location: {
        lat: latitude,
        lon: longitude,
        name: locationInfo?.name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
        city: locationInfo?.city || '',
        country: locationInfo?.country || '',
        state: locationInfo?.state || ''
      },
      date: {
        month: monthNum,
        day: dayNum,
        year: yearNum,
        monthName: getMonthName(monthNum)
      },
      likelihoods: likelihoods,
      historicalData: nasaData,
      metadata: {
        dataSource: 'NASA POWER Project',
        yearsAnalyzed: nasaData.T2M ? nasaData.T2M.length : 0,
        specificYear: yearNum || null,
        generatedAt: new Date().toISOString()
      }
    };
    
    res.json(response);
    
  } catch (error) {
    console.error('Weather likelihood error:', error);
    res.status(500).json({
      error: 'Failed to fetch weather likelihood',
      message: error.message
    });
  }
});

/**
 * GET /api/weather/region
 * Get weather likelihood for a region (multiple points)
 * 
 * Query params:
 * - bounds: JSON string with {north, south, east, west}
 * - month: month (1-12)
 * - day: day (1-31)
 */
router.get('/region', async (req, res) => {
  try {
    const { bounds, month, day } = req.query;
    
    if (!bounds || !month || !day) {
      return res.status(400).json({
        error: 'Missing required parameters: bounds, month, day'
      });
    }
    
    const boundsObj = JSON.parse(bounds);
    const { north, south, east, west } = boundsObj;
    
    const monthNum = parseInt(month);
    const dayNum = parseInt(day);
    
    // Create a grid of points within the bounds
    const gridSize = 5; // 5x5 grid
    const latStep = (north - south) / (gridSize - 1);
    const lonStep = (east - west) / (gridSize - 1);
    
    const points = [];
    
    for (let i = 0; i < gridSize; i++) {
      for (let j = 0; j < gridSize; j++) {
        const lat = south + (i * latStep);
        const lon = west + (j * lonStep);
        points.push({ lat, lon });
      }
    }
    
    // Fetch data for all points (in parallel, but limit concurrency)
    const results = [];
    const batchSize = 5;
    
    for (let i = 0; i < points.length; i += batchSize) {
      const batch = points.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map(async (point) => {
          try {
            const nasaData = await fetchDailyClimatology(point.lat, point.lon, monthNum, dayNum);
            const likelihoods = calculateWeatherLikelihoods(nasaData);
            return {
              lat: point.lat,
              lon: point.lon,
              likelihoods: likelihoods
            };
          } catch (error) {
            console.error(`Error fetching data for ${point.lat}, ${point.lon}:`, error.message);
            return null;
          }
        })
      );
      results.push(...batchResults.filter(r => r !== null));
    }
    
    res.json({
      bounds: boundsObj,
      date: {
        month: monthNum,
        day: dayNum,
        monthName: getMonthName(monthNum)
      },
      gridSize: gridSize,
      points: results,
      metadata: {
        dataSource: 'NASA POWER Project',
        generatedAt: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('Region weather error:', error);
    res.status(500).json({
      error: 'Failed to fetch region weather data',
      message: error.message
    });
  }
});

/**
 * GET /api/weather/weekly
 * Get 7-day weather forecast for activity planning
 * 
 * Query params:
 * - lat: latitude
 * - lon: longitude
 * - startDate: start date (optional, format: YYYY-MM-DD)
 */
router.get('/weekly', async (req, res) => {
  try {
    const { lat, lon, startDate } = req.query;
    
    // Validate inputs
    if (!lat || !lon) {
      return res.status(400).json({
        error: 'Missing required parameters: lat, lon'
      });
    }
    
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);
    
    // Validate ranges
    if (latitude < -90 || latitude > 90) {
      return res.status(400).json({ error: 'Latitude must be between -90 and 90' });
    }
    
    if (longitude < -180 || longitude > 180) {
      return res.status(400).json({ error: 'Longitude must be between -180 and 180' });
    }
    
    // Parse start date or use today
    const today = startDate ? new Date(startDate) : new Date();
    
    console.log(`Fetching 7-day forecast for: ${latitude}, ${longitude} starting from ${today.toISOString().split('T')[0]}`);
    
    // Fetch location name
    const locationInfo = await getLocationName(latitude, longitude);
    
    // Get next 7 days starting from the specified date
    const days = [];
    
    for (let i = 0; i < 7; i++) {
      const targetDate = new Date(today);
      targetDate.setDate(today.getDate() + i);
      
      const month = targetDate.getMonth() + 1;
      const day = targetDate.getDate();
      
      try {
        // Fetch NASA data for this day
        const nasaData = await fetchDailyClimatology(latitude, longitude, month, day);
        
        // Calculate likelihoods
        const likelihoods = calculateWeatherLikelihoods(nasaData);
        
        // Extract average values for the day
        const avgTemp = likelihoods.temperature?.average || 20;
        const avgPrecip = likelihoods.precipitation?.average || 0;
        const avgWind = likelihoods.windSpeed?.average || 5;
        const tempMin = likelihoods.temperature?.min || avgTemp - 5;
        const tempMax = likelihoods.temperature?.max || avgTemp + 5;
        
        days.push({
          date: targetDate.toISOString().split('T')[0],
          dayOfWeek: targetDate.toLocaleDateString('en-US', { weekday: 'long' }),
          month: month,
          day: day,
          temperature: avgTemp,
          tempMin: tempMin,
          tempMax: tempMax,
          precipitation: avgPrecip,
          windSpeed: avgWind,
          likelihoods: likelihoods
        });
      } catch (error) {
        console.error(`Error fetching data for day ${i}:`, error.message);
        // Add placeholder data if fetch fails
        days.push({
          date: targetDate.toISOString().split('T')[0],
          dayOfWeek: targetDate.toLocaleDateString('en-US', { weekday: 'long' }),
          month: month,
          day: day,
          temperature: 20,
          tempMin: 15,
          tempMax: 25,
          precipitation: 0,
          windSpeed: 5,
          error: 'Data unavailable'
        });
      }
    }
    
    // Prepare response
    const response = {
      location: {
        lat: latitude,
        lon: longitude,
        name: locationInfo?.name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
        city: locationInfo?.city || '',
        country: locationInfo?.country || '',
        state: locationInfo?.state || ''
      },
      days: days,
      metadata: {
        dataSource: 'NASA POWER Project',
        generatedAt: new Date().toISOString(),
        forecastDays: 7
      }
    };
    
    res.json(response);
    
  } catch (error) {
    console.error('Weekly forecast error:', error);
    res.status(500).json({
      error: 'Failed to fetch weekly forecast',
      message: error.message
    });
  }
});

/**
 * GET /api/weather/predict
 * Predict weather for a future date using ML
 * 
 * Query params:
 * - lat: latitude
 * - lon: longitude
 * - month: month (1-12)
 * - day: day (1-31)
 * - year: year (must be future year for prediction)
 */
router.get('/predict', async (req, res) => {
  try {
    const { lat, lon, month, day, year } = req.query;
    
    // Validate inputs
    if (!lat || !lon || !month || !day || !year) {
      return res.status(400).json({
        error: 'Missing required parameters: lat, lon, month, day, year'
      });
    }
    
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);
    const monthNum = parseInt(month);
    const dayNum = parseInt(day);
    const yearNum = parseInt(year);
    
    // Validate ranges
    if (latitude < -90 || latitude > 90) {
      return res.status(400).json({ error: 'Latitude must be between -90 and 90' });
    }
    
    if (longitude < -180 || longitude > 180) {
      return res.status(400).json({ error: 'Longitude must be between -180 and 180' });
    }
    
    if (monthNum < 1 || monthNum > 12) {
      return res.status(400).json({ error: 'Month must be between 1 and 12' });
    }
    
    if (dayNum < 1 || dayNum > 31) {
      return res.status(400).json({ error: 'Day must be between 1 and 31' });
    }
    
    const currentYear = new Date().getFullYear();
    if (yearNum < 1981 || yearNum > currentYear + 10) {
      return res.status(400).json({ 
        error: `Year must be between 1981 and ${currentYear + 10}` 
      });
    }
    
    console.log(`Predicting weather for: ${latitude}, ${longitude} on ${monthNum}/${dayNum}/${yearNum}`);
    
    // Fetch location name
    const locationInfo = await getLocationName(latitude, longitude);
    
    // Get prediction
    const prediction = await predictWeather(latitude, longitude, monthNum, dayNum, yearNum);
    
    // Prepare response
    const response = {
      location: {
        lat: latitude,
        lon: longitude,
        name: locationInfo?.name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
        city: locationInfo?.city || '',
        country: locationInfo?.country || '',
        state: locationInfo?.state || ''
      },
      date: {
        month: monthNum,
        day: dayNum,
        year: yearNum,
        monthName: getMonthName(monthNum)
      },
      ...prediction
    };
    
    res.json(response);
    
  } catch (error) {
    console.error('Weather prediction error:', error);
    res.status(500).json({
      error: 'Failed to predict weather',
      message: error.message
    });
  }
});

/**
 * GET /api/weather/predict-weekly
 * Predict 7-day weather forecast starting from a date
 * 
 * Query params:
 * - lat: latitude
 * - lon: longitude
 * - startDate: start date (format: YYYY-MM-DD)
 */
router.get('/predict-weekly', async (req, res) => {
  try {
    const { lat, lon, startDate } = req.query;
    
    // Validate inputs
    if (!lat || !lon || !startDate) {
      return res.status(400).json({
        error: 'Missing required parameters: lat, lon, startDate'
      });
    }
    
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);
    
    // Validate ranges
    if (latitude < -90 || latitude > 90) {
      return res.status(400).json({ error: 'Latitude must be between -90 and 90' });
    }
    
    if (longitude < -180 || longitude > 180) {
      return res.status(400).json({ error: 'Longitude must be between -180 and 180' });
    }
    
    console.log(`Predicting 7-day forecast for: ${latitude}, ${longitude} starting from ${startDate}`);
    
    // Fetch location name
    const locationInfo = await getLocationName(latitude, longitude);
    
    // Get weekly predictions
    const predictions = await predictWeeklyWeather(latitude, longitude, startDate);
    
    // Prepare response
    const response = {
      location: {
        lat: latitude,
        lon: longitude,
        name: locationInfo?.name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
        city: locationInfo?.city || '',
        country: locationInfo?.country || '',
        state: locationInfo?.state || ''
      },
      startDate: startDate,
      days: predictions,
      metadata: {
        predictionMethod: 'SARIMA with Climate Trend Analysis',
        dataSource: 'NASA POWER Project (1981-present)',
        generatedAt: new Date().toISOString(),
        forecastDays: 7
      }
    };
    
    res.json(response);
    
  } catch (error) {
    console.error('Weekly prediction error:', error);
    res.status(500).json({
      error: 'Failed to predict weekly weather',
      message: error.message
    });
  }
});

/**
 * GET /api/weather/climate-trends
 * Analyze climate trends for a specific date
 * 
 * Query params:
 * - lat: latitude
 * - lon: longitude
 * - month: month (1-12)
 * - day: day (1-31)
 */
router.get('/climate-trends', async (req, res) => {
  try {
    const { lat, lon, month, day } = req.query;
    
    // Validate inputs
    if (!lat || !lon || !month || !day) {
      return res.status(400).json({
        error: 'Missing required parameters: lat, lon, month, day'
      });
    }
    
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);
    const monthNum = parseInt(month);
    const dayNum = parseInt(day);
    
    // Validate ranges
    if (latitude < -90 || latitude > 90) {
      return res.status(400).json({ error: 'Latitude must be between -90 and 90' });
    }
    
    if (longitude < -180 || longitude > 180) {
      return res.status(400).json({ error: 'Longitude must be between -180 and 180' });
    }
    
    if (monthNum < 1 || monthNum > 12) {
      return res.status(400).json({ error: 'Month must be between 1 and 12' });
    }
    
    if (dayNum < 1 || dayNum > 31) {
      return res.status(400).json({ error: 'Day must be between 1 and 31' });
    }
    
    console.log(`Analyzing climate trends for: ${latitude}, ${longitude} on ${monthNum}/${dayNum}`);
    
    // Fetch location name
    const locationInfo = await getLocationName(latitude, longitude);
    
    // Get climate trends
    const trends = await analyzeClimateTrends(latitude, longitude, monthNum, dayNum);
    
    // Prepare response
    const response = {
      location: {
        lat: latitude,
        lon: longitude,
        name: locationInfo?.name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
        city: locationInfo?.city || '',
        country: locationInfo?.country || '',
        state: locationInfo?.state || ''
      },
      date: {
        month: monthNum,
        day: dayNum,
        monthName: getMonthName(monthNum)
      },
      ...trends
    };
    
    res.json(response);
    
  } catch (error) {
    console.error('Climate trends error:', error);
    res.status(500).json({
      error: 'Failed to analyze climate trends',
      message: error.message
    });
  }
});

/**
 * Helper function to get month name
 */
function getMonthName(month) {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return months[month - 1] || 'Unknown';
}

module.exports = router;