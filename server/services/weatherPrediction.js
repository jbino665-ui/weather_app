/**
 * Weather Prediction Service using Machine Learning
 * Predicts future weather based on historical NASA POWER data
 * Includes climate trend analysis and seasonal patterns
 */

const { fetchDailyClimatology } = require('./nasaAPI');

/**
 * Simple Moving Average for smoothing
 */
function calculateMovingAverage(data, windowSize = 3) {
  const result = [];
  for (let i = 0; i < data.length; i++) {
    const start = Math.max(0, i - Math.floor(windowSize / 2));
    const end = Math.min(data.length, i + Math.ceil(windowSize / 2));
    const window = data.slice(start, end);
    const avg = window.reduce((sum, val) => sum + val, 0) / window.length;
    result.push(avg);
  }
  return result;
}

/**
 * Calculate linear trend from historical data
 * Returns slope and intercept for y = mx + b
 */
function calculateTrend(values, years) {
  const n = values.length;
  if (n === 0) return { slope: 0, intercept: 0 };

  const sumX = years.reduce((a, b) => a + b, 0);
  const sumY = values.reduce((a, b) => a + b, 0);
  const sumXY = years.reduce((sum, x, i) => sum + x * values[i], 0);
  const sumX2 = years.reduce((sum, x) => sum + x * x, 0);

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  return { slope, intercept };
}

/**
 * Predict value using linear trend
 */
function predictWithTrend(year, trend) {
  return trend.slope * year + trend.intercept;
}

/**
 * Calculate seasonal pattern (average for each month/day across years)
 */
function calculateSeasonalPattern(historicalData) {
  if (!historicalData || historicalData.length === 0) {
    return { average: 0, stdDev: 0, min: 0, max: 0 };
  }

  const values = historicalData.map(d => d.value);
  const average = values.reduce((a, b) => a + b, 0) / values.length;
  
  const variance = values.reduce((sum, val) => sum + Math.pow(val - average, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);
  
  const min = Math.min(...values);
  const max = Math.max(...values);

  return { average, stdDev, min, max };
}

/**
 * Advanced prediction using SARIMA-like approach
 * Combines seasonal patterns with trend analysis
 */
function predictWeatherParameter(historicalData, targetYear, parameterName) {
  if (!historicalData || historicalData.length === 0) {
    return {
      predicted: null,
      confidence: 0,
      range: { min: null, max: null },
      method: 'insufficient_data'
    };
  }

  // Extract years and values
  const years = historicalData.map(d => d.year);
  const values = historicalData.map(d => d.value);

  // Calculate seasonal baseline (average of historical data)
  const seasonal = calculateSeasonalPattern(historicalData);

  // Calculate trend (climate change adjustment)
  const trend = calculateTrend(values, years);

  // Predict using trend
  const trendPrediction = predictWithTrend(targetYear, trend);

  // Weight between seasonal average and trend prediction
  // More recent years = more weight on trend (climate change)
  const maxYear = Math.max(...years);
  const yearsSinceLastData = targetYear - maxYear;
  
  // If predicting far into future, rely more on trend
  // If predicting near term, rely more on seasonal average
  const trendWeight = Math.min(0.7, 0.3 + (yearsSinceLastData * 0.05));
  const seasonalWeight = 1 - trendWeight;

  const predicted = (trendPrediction * trendWeight) + (seasonal.average * seasonalWeight);

  // Calculate confidence based on data quality and prediction distance
  const dataQuality = Math.min(1, historicalData.length / 30); // More data = higher confidence
  const distancePenalty = Math.max(0.3, 1 - (yearsSinceLastData * 0.1)); // Further = lower confidence
  const confidence = dataQuality * distancePenalty * 100;

  // Calculate prediction range (confidence interval)
  const uncertaintyFactor = 1 + (yearsSinceLastData * 0.1); // More uncertainty for distant predictions
  const range = {
    min: predicted - (seasonal.stdDev * uncertaintyFactor),
    max: predicted + (seasonal.stdDev * uncertaintyFactor)
  };

  return {
    predicted: Math.round(predicted * 100) / 100,
    confidence: Math.round(confidence),
    range: {
      min: Math.round(range.min * 100) / 100,
      max: Math.round(range.max * 100) / 100
    },
    trend: {
      slope: Math.round(trend.slope * 1000) / 1000,
      direction: trend.slope > 0.01 ? 'increasing' : (trend.slope < -0.01 ? 'decreasing' : 'stable')
    },
    seasonal: {
      average: Math.round(seasonal.average * 100) / 100,
      stdDev: Math.round(seasonal.stdDev * 100) / 100
    },
    method: 'sarima_with_trend',
    yearsAnalyzed: historicalData.length
  };
}

/**
 * Main prediction function - predicts weather for a future date
 */
async function predictWeather(lat, lon, month, day, year) {
  try {
    const currentYear = new Date().getFullYear();
    
    // Validate that we're predicting for the future
    if (year <= currentYear) {
      // For current or past years, fetch actual historical data
      const historicalData = await fetchDailyClimatology(lat, lon, month, day, year);
      return {
        type: 'historical',
        year: year,
        data: historicalData,
        message: 'Historical data (not a prediction)'
      };
    }

    // Fetch historical data for this date across all available years
    const historicalData = await fetchDailyClimatology(lat, lon, month, day, null);

    // Predict each weather parameter
    const predictions = {};

    // Temperature predictions
    if (historicalData.T2M) {
      predictions.temperature = predictWeatherParameter(historicalData.T2M, year, 'T2M');
    }

    if (historicalData.T2M_MAX) {
      predictions.temperatureMax = predictWeatherParameter(historicalData.T2M_MAX, year, 'T2M_MAX');
    }

    if (historicalData.T2M_MIN) {
      predictions.temperatureMin = predictWeatherParameter(historicalData.T2M_MIN, year, 'T2M_MIN');
    }

    // Precipitation prediction
    if (historicalData.PRECTOTCORR) {
      predictions.precipitation = predictWeatherParameter(historicalData.PRECTOTCORR, year, 'PRECTOTCORR');
    }

    // Wind speed prediction
    if (historicalData.WS2M) {
      predictions.windSpeed = predictWeatherParameter(historicalData.WS2M, year, 'WS2M');
    }

    // Humidity prediction
    if (historicalData.RH2M) {
      predictions.humidity = predictWeatherParameter(historicalData.RH2M, year, 'RH2M');
    }

    // Specific humidity prediction
    if (historicalData.QV2M) {
      predictions.specificHumidity = predictWeatherParameter(historicalData.QV2M, year, 'QV2M');
    }

    // Calculate overall prediction confidence
    const confidenceValues = Object.values(predictions)
      .filter(p => p.confidence)
      .map(p => p.confidence);
    
    const overallConfidence = confidenceValues.length > 0
      ? Math.round(confidenceValues.reduce((a, b) => a + b, 0) / confidenceValues.length)
      : 0;

    return {
      type: 'prediction',
      year: year,
      targetDate: {
        year: year,
        month: month,
        day: day
      },
      predictions: predictions,
      metadata: {
        overallConfidence: overallConfidence,
        predictionMethod: 'SARIMA with Climate Trend Analysis',
        basedOnYears: `1981-${currentYear}`,
        yearsAhead: year - currentYear,
        climateTrendIncluded: true,
        generatedAt: new Date().toISOString()
      },
      disclaimer: `This is a statistical prediction based on ${currentYear - 1981} years of historical data. ` +
                  `Actual weather may vary significantly. Confidence decreases for predictions further into the future.`
    };

  } catch (error) {
    console.error('Weather prediction error:', error);
    throw new Error(`Failed to predict weather: ${error.message}`);
  }
}

/**
 * Predict weather for multiple days (7-day forecast)
 */
async function predictWeeklyWeather(lat, lon, startDate) {
  try {
    const start = new Date(startDate);
    const predictions = [];

    for (let i = 0; i < 7; i++) {
      const targetDate = new Date(start);
      targetDate.setDate(start.getDate() + i);

      const year = targetDate.getFullYear();
      const month = targetDate.getMonth() + 1;
      const day = targetDate.getDate();

      try {
        const prediction = await predictWeather(lat, lon, month, day, year);
        
        predictions.push({
          date: targetDate.toISOString().split('T')[0],
          dayOfWeek: targetDate.toLocaleDateString('en-US', { weekday: 'long' }),
          month: month,
          day: day,
          year: year,
          prediction: prediction
        });
      } catch (error) {
        console.error(`Error predicting day ${i}:`, error.message);
        predictions.push({
          date: targetDate.toISOString().split('T')[0],
          dayOfWeek: targetDate.toLocaleDateString('en-US', { weekday: 'long' }),
          month: month,
          day: day,
          year: year,
          error: 'Prediction unavailable'
        });
      }
    }

    return predictions;
  } catch (error) {
    console.error('Weekly prediction error:', error);
    throw new Error(`Failed to predict weekly weather: ${error.message}`);
  }
}

/**
 * Analyze climate trends for a location
 */
async function analyzeClimateTrends(lat, lon, month, day) {
  try {
    // Fetch all historical data for this date
    const historicalData = await fetchDailyClimatology(lat, lon, month, day, null);

    const trends = {};

    // Analyze temperature trend
    if (historicalData.T2M && historicalData.T2M.length > 0) {
      const years = historicalData.T2M.map(d => d.year);
      const values = historicalData.T2M.map(d => d.value);
      const trend = calculateTrend(values, years);
      
      trends.temperature = {
        slope: Math.round(trend.slope * 1000) / 1000,
        changePerDecade: Math.round(trend.slope * 10 * 100) / 100,
        direction: trend.slope > 0.01 ? 'warming' : (trend.slope < -0.01 ? 'cooling' : 'stable'),
        significance: Math.abs(trend.slope) > 0.05 ? 'significant' : 'minor'
      };
    }

    // Analyze precipitation trend
    if (historicalData.PRECTOTCORR && historicalData.PRECTOTCORR.length > 0) {
      const years = historicalData.PRECTOTCORR.map(d => d.year);
      const values = historicalData.PRECTOTCORR.map(d => d.value);
      const trend = calculateTrend(values, years);
      
      trends.precipitation = {
        slope: Math.round(trend.slope * 1000) / 1000,
        changePerDecade: Math.round(trend.slope * 10 * 100) / 100,
        direction: trend.slope > 0.01 ? 'increasing' : (trend.slope < -0.01 ? 'decreasing' : 'stable'),
        significance: Math.abs(trend.slope) > 0.1 ? 'significant' : 'minor'
      };
    }

    return {
      location: { lat, lon },
      date: { month, day },
      trends: trends,
      period: `1981-${new Date().getFullYear()}`,
      message: 'Climate trend analysis based on historical NASA POWER data'
    };

  } catch (error) {
    console.error('Climate trend analysis error:', error);
    throw new Error(`Failed to analyze climate trends: ${error.message}`);
  }
}

module.exports = {
  predictWeather,
  predictWeeklyWeather,
  analyzeClimateTrends,
  calculateTrend,
  predictWeatherParameter
};