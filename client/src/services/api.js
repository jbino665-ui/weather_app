import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

/**
 * API Service for NASA Weather Dashboard
 */

/**
 * Fetch weather likelihood for a location and date
 */
export const fetchWeatherLikelihood = async (lat, lon, month, day, year) => {
  try {
    const params = { lat, lon, month, day };
    if (year) {
      params.year = year;
    }
    const response = await axios.get(`${API_BASE_URL}/weather/likelihood`, {
      params
    });
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch weather data');
  }
};

/**
 * Fetch weather likelihood for a region
 */
export const fetchRegionWeather = async (bounds, month, day) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/weather/region`, {
      params: {
        bounds: JSON.stringify(bounds),
        month,
        day
      }
    });
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    throw new Error(error.response?.data?.message || 'Failed to fetch region weather data');
  }
};

/**
 * Export data as CSV
 */
export const exportCSV = async (data) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/export/csv`, data, {
      responseType: 'blob'
    });
    
    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `weather-likelihood-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    
    return true;
  } catch (error) {
    console.error('Export Error:', error);
    throw new Error('Failed to export CSV');
  }
};

/**
 * Export data as JSON
 */
export const exportJSON = async (data) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/export/json`, data, {
      responseType: 'blob'
    });
    
    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `weather-likelihood-${Date.now()}.json`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    
    return true;
  } catch (error) {
    console.error('Export Error:', error);
    throw new Error('Failed to export JSON');
  }
};

/**
 * Export data as PDF
 */
export const exportPDF = async (data) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/export/pdf`, data, {
      responseType: 'blob'
    });
    
    // Create download link
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `weather-likelihood-${Date.now()}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    
    return true;
  } catch (error) {
    console.error('Export Error:', error);
    throw new Error('Failed to export PDF');
  }
};

/**
 * Fetch 7-day weather forecast for activity planning
 */
export const fetchWeeklyForecast = async (lat, lon, startDate) => {
  try {
    const params = { lat, lon };
    if (startDate) {
      params.startDate = startDate.toISOString().split('T')[0];
    }
    console.log('🌐 API Request - Weekly Forecast');
    console.log('📍 Coordinates:', { lat, lon });
    console.log('📅 Start Date:', params.startDate);
    console.log('🔗 URL:', `${API_BASE_URL}/weather/weekly`);
    console.log('📦 Params:', params);
    
    const response = await axios.get(`${API_BASE_URL}/weather/weekly`, {
      params
    });
    
    console.log('✅ API Response Status:', response.status);
    console.log('📊 Response Data:', response.data);
    
    return response.data;
  } catch (error) {
    console.error('❌ API Error:', error);
    console.error('❌ Error Response:', error.response?.data);
    throw new Error(error.response?.data?.message || 'Failed to fetch weekly forecast');
  }
};

/**
 * Predict weather for a future date using ML
 */
export const predictWeather = async (lat, lon, month, day, year) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/weather/predict`, {
      params: { lat, lon, month, day, year }
    });
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    throw new Error(error.response?.data?.message || 'Failed to predict weather');
  }
};

/**
 * Predict 7-day weather forecast starting from a date
 */
export const predictWeeklyWeather = async (lat, lon, startDate) => {
  try {
    const params = { lat, lon };
    if (startDate) {
      params.startDate = typeof startDate === 'string' ? startDate : startDate.toISOString().split('T')[0];
    }
    const response = await axios.get(`${API_BASE_URL}/weather/predict-weekly`, {
      params
    });
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    throw new Error(error.response?.data?.message || 'Failed to predict weekly weather');
  }
};

/**
 * Analyze climate trends for a location and date
 */
export const analyzeClimateTrends = async (lat, lon, month, day) => {
  try {
    const response = await axios.get(`${API_BASE_URL}/weather/climate-trends`, {
      params: { lat, lon, month, day }
    });
    return response.data;
  } catch (error) {
    console.error('API Error:', error);
    throw new Error(error.response?.data?.message || 'Failed to analyze climate trends');
  }
};

/**
 * Check API health
 */
export const checkHealth = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/health`);
    return response.data;
  } catch (error) {
    console.error('Health check failed:', error);
    return null;
  }
};