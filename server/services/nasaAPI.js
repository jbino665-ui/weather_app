const axios = require('axios');
const NodeCache = require('node-cache');

// Cache for 24 hours (NASA data doesn't change frequently)
const cache = new NodeCache({ stdTTL: 86400 });

/**
 * NASA POWER API Service
 * Documentation: https://power.larc.nasa.gov/docs/services/api/
 */

const NASA_POWER_BASE_URL = 'https://power.larc.nasa.gov/api/temporal/climatology/point';

/**
 * Fetch historical climatology data from NASA POWER API
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @param {number} startYear - Start year for data
 * @param {number} endYear - End year for data
 * @returns {Promise<Object>} NASA POWER data
 */
async function fetchNASAPowerData(lat, lon, startYear = 1991, endYear = 2021) {
  const cacheKey = `nasa_${lat}_${lon}_${startYear}_${endYear}`;
  
  // Check cache first
  const cachedData = cache.get(cacheKey);
  if (cachedData) {
    console.log('Returning cached NASA data');
    return cachedData;
  }

  try {
    // Parameters to fetch from NASA POWER API
    const parameters = [
      'T2M',           // Temperature at 2 Meters (°C)
      'T2M_MAX',       // Maximum Temperature at 2 Meters (°C)
      'T2M_MIN',       // Minimum Temperature at 2 Meters (°C)
      'PRECTOTCORR',   // Precipitation Corrected (mm/day)
      'WS2M',          // Wind Speed at 2 Meters (m/s)
      'WS10M',         // Wind Speed at 10 Meters (m/s)
      'RH2M',          // Relative Humidity at 2 Meters (%)
      'QV2M',          // Specific Humidity at 2 Meters (g/kg)
      'PS',            // Surface Pressure (kPa)
      'ALLSKY_SFC_SW_DWN', // All Sky Surface Shortwave Downward Irradiance (kW-hr/m^2/day)
    ].join(',');

    const url = `${NASA_POWER_BASE_URL}`;
    
    const response = await axios.get(url, {
      params: {
        parameters: parameters,
        community: 'AG',  // Agroclimatology community
        longitude: lon,
        latitude: lat,
        start: startYear,
        end: endYear,
        format: 'JSON'
      },
      timeout: 30000 // 30 second timeout
    });

    if (response.data && response.data.properties) {
      // Cache the successful response
      cache.set(cacheKey, response.data);
      return response.data;
    } else {
      throw new Error('Invalid response from NASA POWER API');
    }
  } catch (error) {
    console.error('NASA API Error:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    throw new Error(`Failed to fetch NASA data: ${error.message}`);
  }
}

/**
 * Fetch daily climatology data for a specific day of year
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @param {number} month - Month (1-12)
 * @param {number} day - Day (1-31)
 * @param {number} year - Specific year (optional, if provided will fetch only that year)
 * @returns {Promise<Object>} Daily climatology data
 */
async function fetchDailyClimatology(lat, lon, month, day, year = null) {
  try {
    // NASA POWER API uses day of year (1-365)
    const dayOfYear = getDayOfYear(month, day);
    
    const parameters = [
      'T2M',
      'T2M_MAX',
      'T2M_MIN',
      'PRECTOTCORR',
      'WS2M',
      'RH2M',
      'QV2M'
    ].join(',');

    const url = 'https://power.larc.nasa.gov/api/temporal/daily/point';
    
    // If specific year is provided, fetch only that year
    // Otherwise, fetch last 30 years of data
    const currentYear = new Date().getFullYear();
    let startYear, endYear;
    
    if (year) {
      startYear = year;
      endYear = year;
    } else {
      startYear = currentYear - 30;
      endYear = currentYear - 1;
    }
    
    const response = await axios.get(url, {
      params: {
        parameters: parameters,
        community: 'AG',
        longitude: lon,
        latitude: lat,
        start: `${startYear}0101`,
        end: `${endYear}1231`,
        format: 'JSON'
      },
      timeout: 30000
    });

    if (response.data && response.data.properties && response.data.properties.parameter) {
      // Filter data for the specific day of year across all years (or specific year)
      const filteredData = filterByDayOfYear(response.data.properties.parameter, month, day, year);
      return filteredData;
    } else {
      throw new Error('Invalid response from NASA POWER API');
    }
  } catch (error) {
    console.error('NASA Daily API Error:', error.message);
    throw new Error(`Failed to fetch daily climatology: ${error.message}`);
  }
}

/**
 * Convert month and day to day of year (1-365)
 */
function getDayOfYear(month, day) {
  const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let dayOfYear = day;
  for (let i = 0; i < month - 1; i++) {
    dayOfYear += daysInMonth[i];
  }
  return dayOfYear;
}

/**
 * Filter NASA data by specific day of year across multiple years
 * @param {Object} parameterData - NASA parameter data
 * @param {number} targetMonth - Target month
 * @param {number} targetDay - Target day
 * @param {number} specificYear - Optional specific year to filter
 */
function filterByDayOfYear(parameterData, targetMonth, targetDay, specificYear = null) {
  const result = {};
  
  for (const [param, yearlyData] of Object.entries(parameterData)) {
    result[param] = [];
    
    for (const [dateStr, value] of Object.entries(yearlyData)) {
      // dateStr format: YYYYMMDD
      const year = parseInt(dateStr.substring(0, 4));
      const month = parseInt(dateStr.substring(4, 6));
      const day = parseInt(dateStr.substring(6, 8));
      
      // Match the target month and day
      // If specificYear is provided, also match the year
      const yearMatches = specificYear ? (year === specificYear) : true;
      
      if (month === targetMonth && day === targetDay && value !== -999 && yearMatches) {
        result[param].push({
          year: year,
          value: value
        });
      }
    }
  }
  
  return result;
}

/**
 * Get location name from coordinates using reverse geocoding
 * Using OpenStreetMap Nominatim API (free, no API key required)
 */
async function getLocationName(lat, lon) {
  try {
    const response = await axios.get('https://nominatim.openstreetmap.org/reverse', {
      params: {
        lat: lat,
        lon: lon,
        format: 'json'
      },
      headers: {
        'User-Agent': 'NASA-Weather-Dashboard/1.0'
      },
      timeout: 5000
    });

    if (response.data && response.data.display_name) {
      return {
        name: response.data.display_name,
        city: response.data.address?.city || response.data.address?.town || response.data.address?.village || '',
        country: response.data.address?.country || '',
        state: response.data.address?.state || ''
      };
    }
    return null;
  } catch (error) {
    console.error('Geocoding error:', error.message);
    return null;
  }
}

module.exports = {
  fetchNASAPowerData,
  fetchDailyClimatology,
  getLocationName,
  getDayOfYear
};