/**
 * Activity Suggestion Engine
 * Generates personalized activity recommendations based on weather data
 */

// Activity definitions with weather requirements
export const ACTIVITIES = {
  hiking: {
    name: 'Hiking',
    icon: '🥾',
    category: 'outdoor',
    requirements: {
      tempMin: 10,
      tempMax: 30,
      maxPrecip: 2,
      maxWind: 20,
      minVisibility: 5
    },
    bestConditions: {
      tempMin: 15,
      tempMax: 25,
      maxPrecip: 0,
      maxWind: 10
    }
  },
  running: {
    name: 'Running',
    icon: '🏃',
    category: 'outdoor',
    requirements: {
      tempMin: 5,
      tempMax: 32,
      maxPrecip: 1,
      maxWind: 25
    },
    bestConditions: {
      tempMin: 12,
      tempMax: 22,
      maxPrecip: 0,
      maxWind: 15
    }
  },
  cycling: {
    name: 'Cycling',
    icon: '🚴',
    category: 'outdoor',
    requirements: {
      tempMin: 8,
      tempMax: 35,
      maxPrecip: 0.5,
      maxWind: 20
    },
    bestConditions: {
      tempMin: 15,
      tempMax: 25,
      maxPrecip: 0,
      maxWind: 10
    }
  },
  picnic: {
    name: 'Picnic',
    icon: '🧺',
    category: 'outdoor',
    requirements: {
      tempMin: 15,
      tempMax: 32,
      maxPrecip: 0,
      maxWind: 15
    },
    bestConditions: {
      tempMin: 20,
      tempMax: 28,
      maxPrecip: 0,
      maxWind: 8
    }
  },
  sports: {
    name: 'Outdoor Sports',
    icon: '⚽',
    category: 'outdoor',
    requirements: {
      tempMin: 10,
      tempMax: 35,
      maxPrecip: 0,
      maxWind: 20
    },
    bestConditions: {
      tempMin: 18,
      tempMax: 28,
      maxPrecip: 0,
      maxWind: 12
    }
  },
  photography: {
    name: 'Photography',
    icon: '📷',
    category: 'outdoor',
    requirements: {
      tempMin: 0,
      tempMax: 40,
      maxPrecip: 5,
      maxWind: 30
    },
    bestConditions: {
      tempMin: 10,
      tempMax: 25,
      cloudCover: 'partly_cloudy' // Best for dramatic photos
    }
  },
  beachDay: {
    name: 'Beach Day',
    icon: '🏖️',
    category: 'outdoor',
    requirements: {
      tempMin: 22,
      tempMax: 38,
      maxPrecip: 0,
      maxWind: 20
    },
    bestConditions: {
      tempMin: 25,
      tempMax: 32,
      maxPrecip: 0,
      maxWind: 12
    }
  },
  fishing: {
    name: 'Fishing',
    icon: '🎣',
    category: 'outdoor',
    requirements: {
      tempMin: 5,
      tempMax: 35,
      maxPrecip: 3,
      maxWind: 25
    },
    bestConditions: {
      tempMin: 15,
      tempMax: 28,
      cloudCover: 'cloudy' // Fish bite better on cloudy days
    }
  },
  camping: {
    name: 'Camping',
    icon: '⛺',
    category: 'outdoor',
    requirements: {
      tempMin: 5,
      tempMax: 35,
      maxPrecip: 1,
      maxWind: 25
    },
    bestConditions: {
      tempMin: 15,
      tempMax: 25,
      maxPrecip: 0,
      maxWind: 15
    }
  },
  stargazing: {
    name: 'Stargazing',
    icon: '🌟',
    category: 'outdoor',
    requirements: {
      tempMin: -10,
      tempMax: 30,
      maxPrecip: 0,
      cloudCover: 'clear'
    },
    bestConditions: {
      tempMin: 10,
      tempMax: 25,
      cloudCover: 'clear'
    }
  }
};

/**
 * Calculate activity suitability score (0-100)
 */
export function calculateActivityScore(activity, weatherData) {
  const { requirements, bestConditions } = ACTIVITIES[activity];
  let score = 100;
  
  const temp = weatherData.temperature;
  const precip = weatherData.precipitation;
  const wind = weatherData.windSpeed;
  
  // Temperature scoring
  if (temp < requirements.tempMin || temp > requirements.tempMax) {
    return 0; // Unsuitable
  }
  
  if (temp < bestConditions.tempMin || temp > bestConditions.tempMax) {
    score -= 20;
  }
  
  // Precipitation scoring
  if (precip > requirements.maxPrecip) {
    return 0; // Unsuitable
  }
  
  if (precip > 0) {
    score -= precip * 10;
  }
  
  // Wind scoring
  if (wind > requirements.maxWind) {
    return 0; // Unsuitable
  }
  
  if (wind > bestConditions.maxWind) {
    score -= (wind - bestConditions.maxWind) * 2;
  }
  
  return Math.max(0, Math.min(100, score));
}

/**
 * Get activity recommendations for a day
 */
export function getActivityRecommendations(weatherData, userPreferences = []) {
  const recommendations = [];
  
  // If user has preferences, prioritize those activities
  const activitiesToCheck = userPreferences.length > 0 
    ? userPreferences 
    : Object.keys(ACTIVITIES);
  
  for (const activityKey of activitiesToCheck) {
    const score = calculateActivityScore(activityKey, weatherData);
    
    if (score > 0) {
      recommendations.push({
        activity: activityKey,
        name: ACTIVITIES[activityKey].name,
        icon: ACTIVITIES[activityKey].icon,
        score: score,
        rating: getScoreRating(score)
      });
    }
  }
  
  // Sort by score (highest first)
  recommendations.sort((a, b) => b.score - a.score);
  
  return recommendations;
}

/**
 * Get rating label from score
 */
function getScoreRating(score) {
  if (score >= 90) return 'Excellent';
  if (score >= 75) return 'Great';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Fair';
  return 'Poor';
}

/**
 * Get time of day recommendations
 */
export function getTimeOfDayRecommendations(dailyWeather) {
  const morning = {
    period: 'Morning',
    icon: '🌅',
    time: '6 AM - 12 PM',
    temp: dailyWeather.tempMin + (dailyWeather.tempMax - dailyWeather.tempMin) * 0.3,
    conditions: dailyWeather
  };
  
  const afternoon = {
    period: 'Afternoon',
    icon: '☀️',
    time: '12 PM - 6 PM',
    temp: dailyWeather.tempMax,
    conditions: dailyWeather
  };
  
  const evening = {
    period: 'Evening',
    icon: '🌆',
    time: '6 PM - 10 PM',
    temp: dailyWeather.tempMin + (dailyWeather.tempMax - dailyWeather.tempMin) * 0.5,
    conditions: dailyWeather
  };
  
  return [morning, afternoon, evening];
}

/**
 * Generate weather alerts
 */
export function generateWeatherAlerts(weatherData) {
  const alerts = [];
  
  // High temperature alert
  if (weatherData.temperature > 35) {
    alerts.push({
      type: 'warning',
      icon: '🌡️',
      title: 'Extreme Heat',
      message: 'Stay hydrated and avoid prolonged sun exposure'
    });
  }
  
  // Low temperature alert
  if (weatherData.temperature < 0) {
    alerts.push({
      type: 'warning',
      icon: '❄️',
      title: 'Freezing Temperatures',
      message: 'Dress warmly and watch for ice'
    });
  }
  
  // High wind alert
  if (weatherData.windSpeed > 30) {
    alerts.push({
      type: 'warning',
      icon: '💨',
      title: 'High Winds',
      message: 'Secure loose objects and avoid outdoor activities'
    });
  }
  
  // Precipitation alert
  if (weatherData.precipitation > 5) {
    alerts.push({
      type: 'info',
      icon: '🌧️',
      title: 'Heavy Rain Expected',
      message: 'Bring an umbrella and plan indoor activities'
    });
  }
  
  // UV warning (simplified - based on clear skies and high temp)
  if (weatherData.temperature > 25 && weatherData.precipitation === 0) {
    alerts.push({
      type: 'info',
      icon: '☀️',
      title: 'High UV Index',
      message: 'Apply sunscreen and wear protective clothing'
    });
  }
  
  return alerts;
}

/**
 * Get overall day rating
 */
export function getDayRating(weatherData) {
  let score = 100;
  
  const temp = weatherData.temperature;
  const precip = weatherData.precipitation;
  const wind = weatherData.windSpeed;
  
  // Temperature scoring (ideal: 18-25°C)
  if (temp < 10 || temp > 32) score -= 30;
  else if (temp < 15 || temp > 28) score -= 15;
  
  // Precipitation scoring
  if (precip > 10) score -= 40;
  else if (precip > 5) score -= 25;
  else if (precip > 1) score -= 10;
  
  // Wind scoring
  if (wind > 30) score -= 30;
  else if (wind > 20) score -= 15;
  else if (wind > 15) score -= 5;
  
  score = Math.max(0, Math.min(100, score));
  
  return {
    score,
    label: getScoreRating(score),
    emoji: score >= 75 ? '😊' : score >= 50 ? '😐' : '😔'
  };
}