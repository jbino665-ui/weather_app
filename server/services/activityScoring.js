/**
 * Activity Suitability Scoring Service
 * Implements tiered scoring system (Excellent/Good/Poor) based on climate rules
 * 
 * Scoring System:
 * - Excellent (5/5): ALL conditions within ideal range
 * - Poor (1/5): ANY critical condition in "Avoid If" category (hard filter)
 * - Good (3/5): No critical failures, but some conditions outside ideal range
 */

/**
 * Activity definitions with ideal ranges and fail conditions
 */
const ACTIVITY_RULES = {
  HIKING: {
    name: 'Hiking / Trekking',
    emoji: '⛰️',
    ideal: {
      tempMin: 15,
      tempMax: 24,
      windMax: 15, // mph (calm wind)
      precipMax: 0.5 // mm/hr
    },
    fail: {
      tempMax: 30, // Temperature > 30°C
      precipMin: 5 // Heavy rain ≥ 5mm/hr
    },
    description: 'Best in mild temperatures with calm winds'
  },
  
  CYCLING: {
    name: 'Cycling / Biking',
    emoji: '🚴',
    ideal: {
      tempMin: 15,
      tempMax: 25,
      windMin: 5, // mph
      windMax: 15, // mph
      precipMax: 0.5
    },
    fail: {
      windMax: 35, // Wind > 35 mph
      precipMin: 5 // Heavy rain
    },
    description: 'Ideal with moderate winds and dry conditions'
  },
  
  BEACH: {
    name: 'Beach Day / Watersports',
    emoji: '🏖️',
    ideal: {
      tempMin: 25,
      tempMax: 35,
      cloudCoverMax: 30, // Bright sun
      precipMax: 0,
      windMax: 15 // mph (strong wind blows sand)
    },
    fail: {
      tempMin: 20, // Temperature < 20°C
      windMin: 25, // Strong wind blows sand
      precipMin: 0.1 // Any rain
    },
    description: 'Perfect for warm, sunny, calm days'
  },
  
  STARGAZING: {
    name: 'Stargazing',
    emoji: '🔭',
    ideal: {
      cloudCoverMax: 10, // Clear skies (0-10%)
      precipMax: 0,
      moonPhase: 'new' // Minimal moonlight (optional)
    },
    fail: {
      cloudCoverMin: 50, // Cloud cover > 50%
      precipMin: 0.1 // Any rain
    },
    description: 'Requires clear, cloudless skies'
  },
  
  PHOTOGRAPHY: {
    name: 'Photography (Outdoor/Landscape)',
    emoji: '📸',
    ideal: {
      visibilityMin: 10, // km (excellent visibility)
      precipMax: 0.5,
      tempMin: 0, // Wide range acceptable
      tempMax: 40
    },
    fail: {
      precipMin: 5, // Heavy rain/snow (equipment damage risk)
      visibilityMax: 1 // Heavy haze/fog
    },
    description: 'Best with excellent visibility and dry conditions'
  },
  
  RUNNING: {
    name: 'Running / Jogging',
    emoji: '🏃',
    ideal: {
      tempMin: 10,
      tempMax: 22,
      precipMax: 0,
      windMax: 20 // mph
    },
    fail: {
      tempMax: 35, // Extreme heat
      tempMin: -5, // Extreme cold
      precipMin: 3 // Moderate to heavy rain
    },
    description: 'Comfortable in cool to mild temperatures'
  },
  
  SWIMMING: {
    name: 'Swimming (Outdoor)',
    emoji: '🏊',
    ideal: {
      tempMin: 24,
      tempMax: 35,
      precipMax: 0,
      windMax: 15
    },
    fail: {
      tempMin: 20, // Too cold
      precipMin: 1, // Rain
      windMin: 30 // Strong wind
    },
    description: 'Requires warm weather and calm conditions'
  },
  
  PICNIC: {
    name: 'Picnic',
    emoji: '🧺',
    ideal: {
      tempMin: 18,
      tempMax: 28,
      precipMax: 0,
      windMax: 15
    },
    fail: {
      precipMin: 0.5, // Any significant rain
      windMin: 25 // Strong wind
    },
    description: 'Perfect for pleasant, calm days'
  },
  
  FISHING: {
    name: 'Fishing',
    emoji: '🎣',
    ideal: {
      tempMin: 10,
      tempMax: 30,
      windMax: 20,
      precipMax: 1 // Light rain acceptable
    },
    fail: {
      windMin: 35, // Dangerous on water
      precipMin: 10 // Heavy rain
    },
    description: 'Suitable in various conditions, avoid storms'
  },
  
  CAMPING: {
    name: 'Camping',
    emoji: '⛺',
    ideal: {
      tempMin: 10,
      tempMax: 28,
      precipMax: 0,
      windMax: 20
    },
    fail: {
      tempMin: 0, // Freezing
      precipMin: 5, // Heavy rain
      windMin: 40 // Storm conditions
    },
    description: 'Best in mild, dry weather'
  }
};

/**
 * Calculate activity suitability score for a given day
 * @param {Object} weatherData - Weather data for the day
 * @param {string} activityKey - Activity key (e.g., 'HIKING', 'CYCLING')
 * @returns {Object} Score object with rating, reasons, and details
 */
function calculateActivityScore(weatherData, activityKey) {
  const activity = ACTIVITY_RULES[activityKey];
  
  if (!activity) {
    return {
      activity: activityKey,
      rating: 'UNKNOWN',
      score: 0,
      reasons: ['Activity not found'],
      suitable: false
    };
  }
  
  // Extract weather parameters
  const temp = weatherData.temperature || 20;
  const precip = weatherData.precipitation || 0;
  const wind = convertWindSpeed(weatherData.windSpeed || 0, 'm/s', 'mph');
  const cloudCover = weatherData.cloudCover || estimateCloudCover(precip);
  const visibility = weatherData.visibility || estimateVisibility(precip, temp);
  
  // Check for FAIL conditions (hard filter)
  const failReasons = checkFailConditions(activity, temp, precip, wind, cloudCover, visibility);
  
  if (failReasons.length > 0) {
    return {
      activity: activity.name,
      emoji: activity.emoji,
      rating: 'POOR',
      score: 1,
      stars: '⭐',
      reasons: failReasons,
      suitable: false,
      warning: true,
      color: '#dc3545' // Red
    };
  }
  
  // Check for EXCELLENT conditions (all ideal)
  const idealReasons = checkIdealConditions(activity, temp, precip, wind, cloudCover, visibility);
  
  if (idealReasons.allIdeal) {
    return {
      activity: activity.name,
      emoji: activity.emoji,
      rating: 'EXCELLENT',
      score: 5,
      stars: '⭐⭐⭐⭐⭐',
      reasons: idealReasons.reasons,
      suitable: true,
      warning: false,
      color: '#28a745' // Green
    };
  }
  
  // Otherwise, it's GOOD (no failures, but not all ideal)
  return {
    activity: activity.name,
    emoji: activity.emoji,
    rating: 'GOOD',
    score: 3,
    stars: '⭐⭐⭐',
    reasons: idealReasons.reasons,
    suitable: true,
    warning: false,
    color: '#ffc107' // Yellow/Amber
  };
}

/**
 * Check if any fail conditions are met (hard filter)
 */
function checkFailConditions(activity, temp, precip, wind, cloudCover, visibility) {
  const reasons = [];
  const fail = activity.fail;
  
  if (!fail) return reasons;
  
  // Temperature checks
  if (fail.tempMax !== undefined && temp > fail.tempMax) {
    reasons.push(`❌ Too hot (${temp.toFixed(1)}°C > ${fail.tempMax}°C)`);
  }
  if (fail.tempMin !== undefined && temp < fail.tempMin) {
    reasons.push(`❌ Too cold (${temp.toFixed(1)}°C < ${fail.tempMin}°C)`);
  }
  
  // Precipitation checks
  if (fail.precipMin !== undefined && precip >= fail.precipMin) {
    reasons.push(`❌ Heavy rain (${precip.toFixed(1)}mm ≥ ${fail.precipMin}mm)`);
  }
  
  // Wind checks
  if (fail.windMax !== undefined && wind > fail.windMax) {
    reasons.push(`❌ Too windy (${wind.toFixed(1)}mph > ${fail.windMax}mph)`);
  }
  if (fail.windMin !== undefined && wind >= fail.windMin) {
    reasons.push(`❌ Strong winds (${wind.toFixed(1)}mph ≥ ${fail.windMin}mph)`);
  }
  
  // Cloud cover checks
  if (fail.cloudCoverMin !== undefined && cloudCover >= fail.cloudCoverMin) {
    reasons.push(`❌ Too cloudy (${cloudCover.toFixed(0)}% ≥ ${fail.cloudCoverMin}%)`);
  }
  
  // Visibility checks
  if (fail.visibilityMax !== undefined && visibility <= fail.visibilityMax) {
    reasons.push(`❌ Poor visibility (${visibility.toFixed(1)}km ≤ ${fail.visibilityMax}km)`);
  }
  
  return reasons;
}

/**
 * Check if all ideal conditions are met
 */
function checkIdealConditions(activity, temp, precip, wind, cloudCover, visibility) {
  const reasons = [];
  const ideal = activity.ideal;
  let allIdeal = true;
  
  if (!ideal) {
    return { allIdeal: false, reasons: ['No ideal conditions defined'] };
  }
  
  // Temperature checks
  if (ideal.tempMin !== undefined && ideal.tempMax !== undefined) {
    if (temp >= ideal.tempMin && temp <= ideal.tempMax) {
      reasons.push(`✅ Perfect temperature (${temp.toFixed(1)}°C)`);
    } else {
      reasons.push(`⚠️ Temperature outside ideal range (${temp.toFixed(1)}°C, ideal: ${ideal.tempMin}-${ideal.tempMax}°C)`);
      allIdeal = false;
    }
  }
  
  // Precipitation checks
  if (ideal.precipMax !== undefined) {
    if (precip <= ideal.precipMax) {
      reasons.push(`✅ Dry conditions (${precip.toFixed(1)}mm)`);
    } else {
      reasons.push(`⚠️ More rain than ideal (${precip.toFixed(1)}mm, ideal: ≤${ideal.precipMax}mm)`);
      allIdeal = false;
    }
  }
  
  // Wind checks
  if (ideal.windMin !== undefined && ideal.windMax !== undefined) {
    if (wind >= ideal.windMin && wind <= ideal.windMax) {
      reasons.push(`✅ Ideal wind (${wind.toFixed(1)}mph)`);
    } else if (wind < ideal.windMin) {
      reasons.push(`⚠️ Too calm (${wind.toFixed(1)}mph, ideal: ${ideal.windMin}-${ideal.windMax}mph)`);
      allIdeal = false;
    } else {
      reasons.push(`⚠️ Too windy (${wind.toFixed(1)}mph, ideal: ${ideal.windMin}-${ideal.windMax}mph)`);
      allIdeal = false;
    }
  } else if (ideal.windMax !== undefined) {
    if (wind <= ideal.windMax) {
      reasons.push(`✅ Calm winds (${wind.toFixed(1)}mph)`);
    } else {
      reasons.push(`⚠️ Windier than ideal (${wind.toFixed(1)}mph, ideal: ≤${ideal.windMax}mph)`);
      allIdeal = false;
    }
  }
  
  // Cloud cover checks
  if (ideal.cloudCoverMax !== undefined) {
    if (cloudCover <= ideal.cloudCoverMax) {
      reasons.push(`✅ Clear skies (${cloudCover.toFixed(0)}% clouds)`);
    } else {
      reasons.push(`⚠️ Cloudier than ideal (${cloudCover.toFixed(0)}%, ideal: ≤${ideal.cloudCoverMax}%)`);
      allIdeal = false;
    }
  }
  
  // Visibility checks
  if (ideal.visibilityMin !== undefined) {
    if (visibility >= ideal.visibilityMin) {
      reasons.push(`✅ Excellent visibility (${visibility.toFixed(1)}km)`);
    } else {
      reasons.push(`⚠️ Visibility below ideal (${visibility.toFixed(1)}km, ideal: ≥${ideal.visibilityMin}km)`);
      allIdeal = false;
    }
  }
  
  return { allIdeal, reasons };
}

/**
 * Calculate scores for all activities for a given day
 */
function calculateAllActivityScores(weatherData) {
  const scores = {};
  
  for (const activityKey in ACTIVITY_RULES) {
    scores[activityKey] = calculateActivityScore(weatherData, activityKey);
  }
  
  return scores;
}

/**
 * Get top recommended activities for a day
 */
function getTopActivities(weatherData, limit = 5) {
  const allScores = calculateAllActivityScores(weatherData);
  
  // Sort by score (descending) and filter suitable activities
  const sortedActivities = Object.values(allScores)
    .filter(activity => activity.suitable)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
  
  return sortedActivities;
}

/**
 * Get activities to avoid for a day
 */
function getActivitiesToAvoid(weatherData, limit = 3) {
  const allScores = calculateAllActivityScores(weatherData);
  
  // Filter poor-rated activities
  const poorActivities = Object.values(allScores)
    .filter(activity => activity.rating === 'POOR')
    .slice(0, limit);
  
  return poorActivities;
}

/**
 * Helper: Convert wind speed between units
 */
function convertWindSpeed(speed, fromUnit, toUnit) {
  // Convert to m/s first
  let speedInMS = speed;
  
  if (fromUnit === 'mph') {
    speedInMS = speed * 0.44704;
  } else if (fromUnit === 'kmh') {
    speedInMS = speed * 0.277778;
  }
  
  // Convert from m/s to target unit
  if (toUnit === 'mph') {
    return speedInMS * 2.23694;
  } else if (toUnit === 'kmh') {
    return speedInMS * 3.6;
  }
  
  return speedInMS;
}

/**
 * Helper: Estimate cloud cover from precipitation
 */
function estimateCloudCover(precip) {
  if (precip === 0) return 10; // Clear
  if (precip < 1) return 30; // Partly cloudy
  if (precip < 5) return 60; // Mostly cloudy
  return 90; // Overcast
}

/**
 * Helper: Estimate visibility from precipitation and temperature
 */
function estimateVisibility(precip, temp) {
  if (precip > 10) return 2; // Heavy rain
  if (precip > 5) return 5; // Moderate rain
  if (precip > 1) return 10; // Light rain
  if (temp < 5 && precip > 0) return 3; // Fog/mist conditions
  return 15; // Clear
}

/**
 * Generate activity summary for 7-day forecast
 */
function generateWeeklyActivitySummary(weeklyWeatherData) {
  const dailyScores = weeklyWeatherData.map(day => ({
    date: day.date,
    dayOfWeek: day.dayOfWeek,
    topActivities: getTopActivities(day, 3),
    avoidActivities: getActivitiesToAvoid(day, 2),
    allScores: calculateAllActivityScores(day)
  }));
  
  // Find best day for each activity
  const bestDays = {};
  
  for (const activityKey in ACTIVITY_RULES) {
    const activity = ACTIVITY_RULES[activityKey];
    let bestDay = null;
    let bestScore = 0;
    
    dailyScores.forEach((day, index) => {
      const score = day.allScores[activityKey];
      if (score.score > bestScore) {
        bestScore = score.score;
        bestDay = {
          dayIndex: index,
          date: day.date,
          dayOfWeek: day.dayOfWeek,
          score: score
        };
      }
    });
    
    if (bestDay) {
      bestDays[activityKey] = bestDay;
    }
  }
  
  return {
    dailyScores,
    bestDays,
    summary: generateWeeklySummary(dailyScores)
  };
}

/**
 * Generate human-readable weekly summary
 */
function generateWeeklySummary(dailyScores) {
  const excellentDays = dailyScores.filter(day => 
    day.topActivities.some(a => a.rating === 'EXCELLENT')
  );
  
  const poorDays = dailyScores.filter(day => 
    day.avoidActivities.length > 0
  );
  
  return {
    totalDays: dailyScores.length,
    excellentDays: excellentDays.length,
    poorDays: poorDays.length,
    bestDay: excellentDays.length > 0 ? excellentDays[0].date : null,
    worstDay: poorDays.length > 0 ? poorDays[poorDays.length - 1].date : null
  };
}

module.exports = {
  calculateActivityScore,
  calculateAllActivityScores,
  getTopActivities,
  getActivitiesToAvoid,
  generateWeeklyActivitySummary,
  ACTIVITY_RULES
};