/**
 * Activity Recommendation Service
 * Evaluates weather conditions and recommends indoor vs outdoor activities
 */

/**
 * Generate activity recommendation based on weather data
 */
function generateActivityRecommendation(weatherData, likelihoods, safetyIndex) {
  const factors = {
    temperature: evaluateTemperature(weatherData, likelihoods),
    precipitation: evaluatePrecipitation(weatherData, likelihoods),
    wind: evaluateWind(weatherData, likelihoods),
    safety: evaluateSafety(safetyIndex)
  };

  // Calculate weighted outdoor score (0-100)
  // Higher score = better for outdoor
  const outdoorScore = calculateOutdoorScore(factors);

  // Determine recommendation type
  let type = 'MIXED';
  if (outdoorScore >= 70) {
    type = 'OUTDOOR';
  } else if (outdoorScore <= 40) {
    type = 'INDOOR';
  }

  // Generate reasons
  const reasons = generateReasons(factors, type);

  // Suggest activities
  const activities = suggestActivities(type, factors, outdoorScore);

  return {
    type: type,
    score: Math.round(outdoorScore),
    reasons: reasons,
    suitableActivities: activities.suitable,
    unsuitable: activities.unsuitable,
    factors: factors
  };
}

/**
 * Evaluate temperature suitability
 */
function evaluateTemperature(weatherData, likelihoods) {
  let score = 100;
  let issues = [];

  // Check extreme heat
  if (likelihoods.veryHot && likelihoods.veryHot.probability > 0.5) {
    score -= 40;
    issues.push('Extreme heat conditions');
  } else if (likelihoods.veryHot && likelihoods.veryHot.probability > 0.3) {
    score -= 20;
    issues.push('High temperatures expected');
  }

  // Check extreme cold
  if (likelihoods.veryCold && likelihoods.veryCold.probability > 0.5) {
    score -= 40;
    issues.push('Freezing temperatures');
  } else if (likelihoods.veryCold && likelihoods.veryCold.probability > 0.3) {
    score -= 20;
    issues.push('Cold weather expected');
  }

  // Check comfortable range
  if (likelihoods.veryHot && likelihoods.veryHot.stats && 
      likelihoods.veryHot.stats.mean >= 15 && likelihoods.veryHot.stats.mean <= 28) {
    issues.push('Comfortable temperature range');
  }

  return {
    score: Math.max(0, score),
    issues: issues,
    favorable: score > 70
  };
}

/**
 * Evaluate precipitation impact
 */
function evaluatePrecipitation(weatherData, likelihoods) {
  let score = 100;
  let issues = [];

  if (likelihoods.veryWet && likelihoods.veryWet.probability > 0.6) {
    score -= 50;
    issues.push('Heavy rainfall likely');
  } else if (likelihoods.veryWet && likelihoods.veryWet.probability > 0.4) {
    score -= 30;
    issues.push('Moderate rain possible');
  } else if (likelihoods.veryWet && likelihoods.veryWet.probability > 0.2) {
    score -= 15;
    issues.push('Light rain possible');
  } else {
    issues.push('Dry conditions expected');
  }

  return {
    score: Math.max(0, score),
    issues: issues,
    favorable: score > 70
  };
}

/**
 * Evaluate wind conditions
 */
function evaluateWind(weatherData, likelihoods) {
  let score = 100;
  let issues = [];

  if (likelihoods.veryWindy && likelihoods.veryWindy.probability > 0.5) {
    score -= 40;
    issues.push('Strong winds expected');
  } else if (likelihoods.veryWindy && likelihoods.veryWindy.probability > 0.3) {
    score -= 20;
    issues.push('Moderate winds possible');
  } else {
    issues.push('Calm wind conditions');
  }

  return {
    score: Math.max(0, score),
    issues: issues,
    favorable: score > 70
  };
}

/**
 * Evaluate overall safety
 */
function evaluateSafety(safetyIndex) {
  let score = 100;
  let issues = [];

  if (!safetyIndex) {
    return { score: 75, issues: ['Safety data unavailable'], favorable: true };
  }

  const safetyScore = safetyIndex.overallScore;

  if (safetyScore >= 70) {
    score = 20;
    issues.push('Dangerous conditions detected');
  } else if (safetyScore >= 50) {
    score = 40;
    issues.push('Caution advised');
  } else if (safetyScore >= 30) {
    score = 70;
    issues.push('Generally safe conditions');
  } else {
    score = 100;
    issues.push('Safe conditions');
  }

  return {
    score: score,
    issues: issues,
    favorable: score > 60
  };
}

/**
 * Calculate weighted outdoor suitability score
 */
function calculateOutdoorScore(factors) {
  const weights = {
    temperature: 0.3,
    precipitation: 0.35,
    wind: 0.15,
    safety: 0.2
  };

  const score = 
    factors.temperature.score * weights.temperature +
    factors.precipitation.score * weights.precipitation +
    factors.wind.score * weights.wind +
    factors.safety.score * weights.safety;

  return Math.round(score);
}

/**
 * Generate human-readable reasons
 */
function generateReasons(factors, type) {
  const reasons = [];

  // Temperature reasons
  if (factors.temperature.favorable) {
    reasons.push({
      text: factors.temperature.issues[factors.temperature.issues.length - 1] || 'Temperature is comfortable',
      positive: true
    });
  } else {
    reasons.push({
      text: factors.temperature.issues[0] || 'Temperature may be uncomfortable',
      positive: false
    });
  }

  // Precipitation reasons
  if (factors.precipitation.favorable) {
    reasons.push({
      text: factors.precipitation.issues[factors.precipitation.issues.length - 1] || 'Dry weather expected',
      positive: true
    });
  } else {
    reasons.push({
      text: factors.precipitation.issues[0] || 'Rain may occur',
      positive: false
    });
  }

  // Wind reasons
  if (factors.wind.favorable) {
    reasons.push({
      text: factors.wind.issues[factors.wind.issues.length - 1] || 'Wind conditions are favorable',
      positive: true
    });
  } else {
    reasons.push({
      text: factors.wind.issues[0] || 'Windy conditions possible',
      positive: false
    });
  }

  // Safety reasons
  if (factors.safety.favorable) {
    reasons.push({
      text: factors.safety.issues[factors.safety.issues.length - 1] || 'Overall safe conditions',
      positive: true
    });
  } else {
    reasons.push({
      text: factors.safety.issues[0] || 'Safety concerns present',
      positive: false
    });
  }

  return reasons;
}

/**
 * Suggest specific activities
 */
function suggestActivities(type, factors, score) {
  const suitable = [];
  const unsuitable = [];

  if (type === 'OUTDOOR') {
    // Great outdoor conditions
    suitable.push('🏃 Running & Jogging');
    suitable.push('🚴 Cycling');
    suitable.push('🏖️ Beach Activities');
    suitable.push('⛺ Camping');
    suitable.push('🥾 Hiking');
    suitable.push('⚽ Outdoor Sports');
    
    if (factors.wind.score < 60) {
      unsuitable.push('🪁 Kite Flying');
    }
  } else if (type === 'INDOOR') {
    // Better for indoor
    suitable.push('🏋️ Gym Workout');
    suitable.push('📚 Reading');
    suitable.push('🎮 Gaming');
    suitable.push('🍳 Cooking');
    suitable.push('🧘 Indoor Yoga');
    suitable.push('🎨 Arts & Crafts');
    
    unsuitable.push('🏃 Outdoor Running');
    unsuitable.push('⛺ Camping');
    unsuitable.push('🏖️ Beach Visits');
    
    if (factors.precipitation.score < 50) {
      unsuitable.push('🚴 Cycling');
    }
  } else {
    // Mixed conditions
    suitable.push('🚶 Walking');
    suitable.push('📸 Photography');
    suitable.push('☕ Café Visits');
    suitable.push('🛍️ Shopping');
    
    if (score >= 55) {
      suitable.push('⛳ Golf');
      suitable.push('🎾 Tennis');
    } else {
      suitable.push('🏊 Swimming (Indoor)');
      suitable.push('🎳 Bowling');
    }
    
    if (factors.precipitation.score < 40) {
      unsuitable.push('🏖️ Beach Activities');
    }
  }

  return {
    suitable: suitable.slice(0, 6),
    unsuitable: unsuitable.slice(0, 4)
  };
}

module.exports = {
  generateActivityRecommendation
};
