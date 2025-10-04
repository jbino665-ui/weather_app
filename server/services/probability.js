/**
 * Probability Calculation Service
 * Analyzes historical weather data to compute likelihood of various conditions
 */

/**
 * Calculate statistics from an array of values
 */
function calculateStats(values) {
  if (!values || values.length === 0) {
    return null;
  }

  const sorted = [...values].sort((a, b) => a - b);
  const sum = values.reduce((acc, val) => acc + val, 0);
  const mean = sum / values.length;
  
  // Calculate standard deviation
  const squaredDiffs = values.map(val => Math.pow(val - mean, 2));
  const variance = squaredDiffs.reduce((acc, val) => acc + val, 0) / values.length;
  const stdDev = Math.sqrt(variance);
  
  return {
    mean: mean,
    median: sorted[Math.floor(sorted.length / 2)],
    min: sorted[0],
    max: sorted[sorted.length - 1],
    stdDev: stdDev,
    p10: sorted[Math.floor(sorted.length * 0.1)],
    p25: sorted[Math.floor(sorted.length * 0.25)],
    p75: sorted[Math.floor(sorted.length * 0.75)],
    p90: sorted[Math.floor(sorted.length * 0.9)],
    count: values.length
  };
}

/**
 * Calculate probability of exceeding a threshold
 */
function calculateExceedanceProbability(values, threshold, direction = 'above') {
  if (!values || values.length === 0) {
    return 0;
  }

  let count = 0;
  if (direction === 'above') {
    count = values.filter(v => v > threshold).length;
  } else {
    count = values.filter(v => v < threshold).length;
  }

  return count / values.length;
}

/**
 * Calculate "Very Hot" likelihood
 * Threshold: Temperature > 32°C (90°F)
 */
function calculateVeryHotLikelihood(temperatureData) {
  const threshold = 32; // Celsius
  const thresholdF = 90; // Fahrenheit
  
  const maxTemps = temperatureData.T2M_MAX || temperatureData.T2M || [];
  const values = maxTemps.map(d => d.value).filter(v => v !== -999);
  
  const stats = calculateStats(values);
  const probability = calculateExceedanceProbability(values, threshold, 'above');
  
  return {
    probability: probability,
    threshold: threshold,
    thresholdF: thresholdF,
    stats: stats,
    description: probability > 0.7 ? 'Very High' : 
                 probability > 0.5 ? 'High' : 
                 probability > 0.3 ? 'Moderate' : 'Low',
    message: `${(probability * 100).toFixed(0)}% chance of temperatures exceeding ${thresholdF}°F (${threshold}°C)`
  };
}

/**
 * Calculate "Very Cold" likelihood
 * Threshold: Temperature < 0°C (32°F)
 */
function calculateVeryColdLikelihood(temperatureData) {
  const threshold = 0; // Celsius
  const thresholdF = 32; // Fahrenheit
  
  const minTemps = temperatureData.T2M_MIN || temperatureData.T2M || [];
  const values = minTemps.map(d => d.value).filter(v => v !== -999);
  
  const stats = calculateStats(values);
  const probability = calculateExceedanceProbability(values, threshold, 'below');
  
  return {
    probability: probability,
    threshold: threshold,
    thresholdF: thresholdF,
    stats: stats,
    description: probability > 0.7 ? 'Very High' : 
                 probability > 0.5 ? 'High' : 
                 probability > 0.3 ? 'Moderate' : 'Low',
    message: `${(probability * 100).toFixed(0)}% chance of temperatures below ${thresholdF}°F (${threshold}°C)`
  };
}

/**
 * Calculate "Very Wet" likelihood
 * Threshold: Precipitation > 10mm/day
 */
function calculateVeryWetLikelihood(precipitationData) {
  const threshold = 10; // mm/day
  
  const precip = precipitationData.PRECTOTCORR || [];
  const values = precip.map(d => d.value).filter(v => v !== -999 && v > 0);
  
  const stats = calculateStats(values);
  const probability = calculateExceedanceProbability(values, threshold, 'above');
  
  return {
    probability: probability,
    threshold: threshold,
    stats: stats,
    description: probability > 0.7 ? 'Very High' : 
                 probability > 0.5 ? 'High' : 
                 probability > 0.3 ? 'Moderate' : 'Low',
    message: `${(probability * 100).toFixed(0)}% chance of rainfall exceeding ${threshold}mm`
  };
}

/**
 * Calculate "Very Windy" likelihood
 * Threshold: Wind speed > 10 m/s (~22 mph)
 */
function calculateVeryWindyLikelihood(windData) {
  const threshold = 10; // m/s
  const thresholdMph = 22; // mph
  
  const wind = windData.WS2M || windData.WS10M || [];
  const values = wind.map(d => d.value).filter(v => v !== -999);
  
  const stats = calculateStats(values);
  const probability = calculateExceedanceProbability(values, threshold, 'above');
  
  return {
    probability: probability,
    threshold: threshold,
    thresholdMph: thresholdMph,
    stats: stats,
    description: probability > 0.7 ? 'Very High' : 
                 probability > 0.5 ? 'High' : 
                 probability > 0.3 ? 'Moderate' : 'Low',
    message: `${(probability * 100).toFixed(0)}% chance of wind speeds exceeding ${thresholdMph} mph (${threshold} m/s)`
  };
}

/**
 * Calculate "Very Uncomfortable" likelihood
 * Based on heat index (temperature + humidity)
 * Heat Index > 40°C (104°F) is considered very uncomfortable
 */
function calculateVeryUncomfortableLikelihood(temperatureData, humidityData) {
  const temp = temperatureData.T2M || temperatureData.T2M_MAX || [];
  const humidity = humidityData.RH2M || [];
  
  // Calculate heat index for each data point
  const heatIndexValues = [];
  
  for (let i = 0; i < Math.min(temp.length, humidity.length); i++) {
    const t = temp[i].value;
    const h = humidity[i].value;
    
    if (t !== -999 && h !== -999) {
      // Convert Celsius to Fahrenheit for heat index calculation
      const tF = (t * 9/5) + 32;
      
      // Simplified heat index formula (Rothfusz regression)
      if (tF >= 80 && h >= 40) {
        const hi = -42.379 + 
                   2.04901523 * tF + 
                   10.14333127 * h - 
                   0.22475541 * tF * h - 
                   0.00683783 * tF * tF - 
                   0.05481717 * h * h + 
                   0.00122874 * tF * tF * h + 
                   0.00085282 * tF * h * h - 
                   0.00000199 * tF * tF * h * h;
        
        // Convert back to Celsius
        const hiC = (hi - 32) * 5/9;
        heatIndexValues.push(hiC);
      } else {
        heatIndexValues.push(t); // Use actual temperature if conditions don't warrant heat index
      }
    }
  }
  
  const threshold = 40; // Celsius
  const thresholdF = 104; // Fahrenheit
  
  const stats = calculateStats(heatIndexValues);
  const probability = calculateExceedanceProbability(heatIndexValues, threshold, 'above');
  
  return {
    probability: probability,
    threshold: threshold,
    thresholdF: thresholdF,
    stats: stats,
    description: probability > 0.7 ? 'Very High' : 
                 probability > 0.5 ? 'High' : 
                 probability > 0.3 ? 'Moderate' : 'Low',
    message: `${(probability * 100).toFixed(0)}% chance of very uncomfortable conditions (heat index > ${thresholdF}°F)`
  };
}

/**
 * Calculate trend over time (comparing decades)
 */
function calculateTrend(data, parameter) {
  if (!data || !data[parameter] || data[parameter].length < 10) {
    return null;
  }

  const values = data[parameter].filter(d => d.value !== -999);
  
  // Split into two periods: first half and second half
  const midpoint = Math.floor(values.length / 2);
  const firstHalf = values.slice(0, midpoint);
  const secondHalf = values.slice(midpoint);
  
  const firstHalfStats = calculateStats(firstHalf.map(d => d.value));
  const secondHalfStats = calculateStats(secondHalf.map(d => d.value));
  
  if (!firstHalfStats || !secondHalfStats) {
    return null;
  }
  
  const change = secondHalfStats.mean - firstHalfStats.mean;
  const percentChange = (change / firstHalfStats.mean) * 100;
  
  return {
    change: change,
    percentChange: percentChange,
    direction: change > 0 ? 'increasing' : 'decreasing',
    firstPeriod: {
      years: `${firstHalf[0].year}-${firstHalf[firstHalf.length - 1].year}`,
      mean: firstHalfStats.mean
    },
    secondPeriod: {
      years: `${secondHalf[0].year}-${secondHalf[secondHalf.length - 1].year}`,
      mean: secondHalfStats.mean
    }
  };
}

/**
 * Main function to calculate all weather likelihoods
 */
function calculateWeatherLikelihoods(nasaData) {
  const results = {
    veryHot: calculateVeryHotLikelihood(nasaData),
    veryCold: calculateVeryColdLikelihood(nasaData),
    veryWet: calculateVeryWetLikelihood(nasaData),
    veryWindy: calculateVeryWindyLikelihood(nasaData),
    veryUncomfortable: calculateVeryUncomfortableLikelihood(nasaData, nasaData)
  };
  
  // Calculate trends
  results.trends = {
    temperature: calculateTrend(nasaData, 'T2M_MAX'),
    precipitation: calculateTrend(nasaData, 'PRECTOTCORR'),
    wind: calculateTrend(nasaData, 'WS2M')
  };
  
  return results;
}

module.exports = {
  calculateWeatherLikelihoods,
  calculateStats,
  calculateExceedanceProbability,
  calculateTrend
};