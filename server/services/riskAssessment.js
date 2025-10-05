/**
 * Risk Assessment and Safety Index Service
 * Calculates weather-based risk alerts and overall safety scores
 */

const { calculateStats } = require('./probability');

/**
 * Calculate overall safety index (0-100 scale)
 * Lower score = safer conditions
 * Higher score = more dangerous conditions
 */
function calculateSafetyIndex(weatherData, likelihoods) {
  const risks = [];
  let totalRisk = 0;
  const recommendations = [];

  // Temperature risk assessment
  const tempRisk = assessTemperatureRisk(weatherData, likelihoods);
  if (tempRisk.score > 0) {
    risks.push({
      factor: tempRisk.factor,
      severity: tempRisk.score
    });
    totalRisk += tempRisk.score * tempRisk.weight;
    recommendations.push(...tempRisk.recommendations);
  }

  // Precipitation risk assessment
  const precipRisk = assessPrecipitationRisk(weatherData, likelihoods);
  if (precipRisk.score > 0) {
    risks.push({
      factor: precipRisk.factor,
      severity: precipRisk.score
    });
    totalRisk += precipRisk.score * precipRisk.weight;
    recommendations.push(...precipRisk.recommendations);
  }

  // Wind risk assessment
  const windRisk = assessWindRisk(weatherData, likelihoods);
  if (windRisk.score > 0) {
    risks.push({
      factor: windRisk.factor,
      severity: windRisk.score
    });
    totalRisk += windRisk.score * windRisk.weight;
    recommendations.push(...windRisk.recommendations);
  }

  // Humidity/Heat index risk assessment
  const humidityRisk = assessHumidityRisk(weatherData, likelihoods);
  if (humidityRisk.score > 0) {
    risks.push({
      factor: humidityRisk.factor,
      severity: humidityRisk.score
    });
    totalRisk += humidityRisk.score * humidityRisk.weight;
    recommendations.push(...humidityRisk.recommendations);
  }

  // Calculate overall score (weighted average)
  const totalWeight = [tempRisk, precipRisk, windRisk, humidityRisk]
    .reduce((sum, r) => sum + r.weight, 0);
  const overallScore = Math.min(100, Math.round(totalRisk / totalWeight));

  // Determine safety level
  let level = 'SAFE';
  if (overallScore >= 70) {
    level = 'DANGEROUS';
  } else if (overallScore >= 50) {
    level = 'CAUTION';
  } else if (overallScore >= 30) {
    level = 'MODERATE';
  }

  // Add general recommendations based on level
  if (level === 'DANGEROUS') {
    recommendations.unshift('Avoid outdoor activities if possible');
  } else if (level === 'CAUTION') {
    recommendations.unshift('Monitor weather conditions closely');
  } else if (level === 'SAFE' && recommendations.length === 0) {
    recommendations.push('Conditions are favorable for outdoor activities');
  }

  return {
    overallScore,
    level,
    risks: risks.sort((a, b) => b.severity - a.severity), // Sort by severity
    recommendations: [...new Set(recommendations)].slice(0, 5) // Remove duplicates, limit to 5
  };
}

/**
 * Generate detailed risk alerts
 */
function generateRiskAlerts(weatherData, likelihoods) {
  const alerts = [];

  // Extreme heat alert
  if (likelihoods.veryHot && likelihoods.veryHot.probability > 0.4) {
    const severity = likelihoods.veryHot.probability > 0.7 ? 'CRITICAL' :
                    likelihoods.veryHot.probability > 0.5 ? 'HIGH' : 'MODERATE';
    
    alerts.push({
      severity,
      title: 'Extreme Heat Risk',
      description: `High probability of temperatures exceeding ${likelihoods.veryHot.thresholdF}°F (${likelihoods.veryHot.threshold}°C)`,
      details: {
        probability: Math.round(likelihoods.veryHot.probability * 100),
        threshold: `${likelihoods.veryHot.thresholdF}°F / ${likelihoods.veryHot.threshold}°C`,
        value: likelihoods.veryHot.stats ? `Avg: ${likelihoods.veryHot.stats.mean.toFixed(1)}°C` : 'N/A'
      },
      recommendations: [
        'Stay hydrated and drink plenty of water',
        'Avoid strenuous outdoor activities during peak hours',
        'Wear light-colored, loose-fitting clothing',
        'Seek air-conditioned or shaded areas'
      ],
      impactAreas: ['Outdoor Sports', 'Hiking', 'Construction Work', 'Gardening']
    });
  }

  // Extreme cold alert
  if (likelihoods.veryCold && likelihoods.veryCold.probability > 0.3) {
    const severity = likelihoods.veryCold.probability > 0.6 ? 'CRITICAL' :
                    likelihoods.veryCold.probability > 0.4 ? 'HIGH' : 'MODERATE';
    
    alerts.push({
      severity,
      title: 'Extreme Cold Risk',
      description: `Possible freezing temperatures below ${likelihoods.veryCold.thresholdF}°F (${likelihoods.veryCold.threshold}°C)`,
      details: {
        probability: Math.round(likelihoods.veryCold.probability * 100),
        threshold: `${likelihoods.veryCold.thresholdF}°F / ${likelihoods.veryCold.threshold}°C`,
        value: likelihoods.veryCold.stats ? `Avg: ${likelihoods.veryCold.stats.mean.toFixed(1)}°C` : 'N/A'
      },
      recommendations: [
        'Dress in layers with warm clothing',
        'Protect exposed skin from frostbite',
        'Limit time outdoors in extreme cold',
        'Keep emergency supplies in vehicles'
      ],
      impactAreas: ['Outdoor Activities', 'Travel', 'Winter Sports', 'Agriculture']
    });
  }

  // Heavy precipitation alert
  if (likelihoods.veryWet && likelihoods.veryWet.probability > 0.3) {
    const severity = likelihoods.veryWet.probability > 0.6 ? 'HIGH' :
                    likelihoods.veryWet.probability > 0.4 ? 'MODERATE' : 'LOW';
    
    alerts.push({
      severity,
      title: 'Heavy Precipitation Risk',
      description: `Elevated chance of significant rainfall exceeding ${likelihoods.veryWet.threshold}mm`,
      details: {
        probability: Math.round(likelihoods.veryWet.probability * 100),
        threshold: `${likelihoods.veryWet.threshold}mm/day`,
        value: likelihoods.veryWet.stats ? `Avg: ${likelihoods.veryWet.stats.mean.toFixed(1)}mm` : 'N/A'
      },
      recommendations: [
        'Carry rain gear and waterproof clothing',
        'Avoid low-lying areas prone to flooding',
        'Drive carefully on wet roads',
        'Postpone outdoor events if possible'
      ],
      impactAreas: ['Outdoor Events', 'Travel', 'Agriculture', 'Construction']
    });
  }

  // High wind alert
  if (likelihoods.veryWindy && likelihoods.veryWindy.probability > 0.3) {
    const severity = likelihoods.veryWindy.probability > 0.6 ? 'HIGH' :
                    likelihoods.veryWindy.probability > 0.4 ? 'MODERATE' : 'LOW';
    
    alerts.push({
      severity,
      title: 'High Wind Risk',
      description: `Strong winds possible, exceeding ${likelihoods.veryWindy.thresholdMph} mph (${likelihoods.veryWindy.threshold} m/s)`,
      details: {
        probability: Math.round(likelihoods.veryWindy.probability * 100),
        threshold: `${likelihoods.veryWindy.thresholdMph} mph / ${likelihoods.veryWindy.threshold} m/s`,
        value: likelihoods.veryWindy.stats ? `Avg: ${likelihoods.veryWindy.stats.mean.toFixed(1)} m/s` : 'N/A'
      },
      recommendations: [
        'Secure loose outdoor items',
        'Avoid activities involving heights',
        'Exercise caution when driving, especially high-profile vehicles',
        'Stay away from trees and power lines'
      ],
      impactAreas: ['Aviation', 'Sailing', 'Cycling', 'Camping', 'Construction']
    });
  }

  // Heat index / uncomfortable conditions alert
  if (likelihoods.veryUncomfortable && likelihoods.veryUncomfortable.probability > 0.3) {
    const severity = likelihoods.veryUncomfortable.probability > 0.6 ? 'HIGH' :
                    likelihoods.veryUncomfortable.probability > 0.4 ? 'MODERATE' : 'LOW';
    
    alerts.push({
      severity,
      title: 'Heat Index Warning',
      description: `Uncomfortable heat index conditions possible (feels like > ${likelihoods.veryUncomfortable.thresholdF}°F)`,
      details: {
        probability: Math.round(likelihoods.veryUncomfortable.probability * 100),
        threshold: `Heat Index > ${likelihoods.veryUncomfortable.thresholdF}°F`,
        value: 'High temperature + humidity'
      },
      recommendations: [
        'Stay hydrated throughout the day',
        'Take frequent breaks in cool areas',
        'Watch for signs of heat exhaustion',
        'Reschedule strenuous activities to cooler times'
      ],
      impactAreas: ['Sports', 'Manual Labor', 'Outdoor Recreation', 'Exercise']
    });
  }

  return alerts;
}

/**
 * Assess temperature-related risks
 */
function assessTemperatureRisk(weatherData, likelihoods) {
  let score = 0;
  const recommendations = [];

  // Check for extreme heat
  if (likelihoods.veryHot && likelihoods.veryHot.probability > 0.4) {
    score = Math.min(100, likelihoods.veryHot.probability * 100);
    recommendations.push('Take precautions against heat exhaustion');
  }

  // Check for extreme cold
  if (likelihoods.veryCold && likelihoods.veryCold.probability > 0.3) {
    const coldScore = likelihoods.veryCold.probability * 100;
    score = Math.max(score, coldScore);
    recommendations.push('Protect against cold weather exposure');
  }

  return {
    factor: 'Temperature Extremes',
    score: Math.round(score),
    weight: 0.3,
    recommendations
  };
}

/**
 * Assess precipitation-related risks
 */
function assessPrecipitationRisk(weatherData, likelihoods) {
  let score = 0;
  const recommendations = [];

  if (likelihoods.veryWet && likelihoods.veryWet.probability > 0.3) {
    score = Math.min(100, likelihoods.veryWet.probability * 85);
    recommendations.push('Prepare for wet conditions');
    
    if (likelihoods.veryWet.probability > 0.5) {
      recommendations.push('Watch for potential flooding');
    }
  }

  return {
    factor: 'Heavy Precipitation',
    score: Math.round(score),
    weight: 0.25,
    recommendations
  };
}

/**
 * Assess wind-related risks
 */
function assessWindRisk(weatherData, likelihoods) {
  let score = 0;
  const recommendations = [];

  if (likelihoods.veryWindy && likelihoods.veryWindy.probability > 0.3) {
    score = Math.min(100, likelihoods.veryWindy.probability * 90);
    recommendations.push('Secure outdoor items and structures');
    
    if (likelihoods.veryWindy.probability > 0.5) {
      recommendations.push('Exercise extreme caution outdoors');
    }
  }

  return {
    factor: 'Strong Winds',
    score: Math.round(score),
    weight: 0.25,
    recommendations
  };
}

/**
 * Assess humidity/heat index risks
 */
function assessHumidityRisk(weatherData, likelihoods) {
  let score = 0;
  const recommendations = [];

  if (likelihoods.veryUncomfortable && likelihoods.veryUncomfortable.probability > 0.3) {
    score = Math.min(100, likelihoods.veryUncomfortable.probability * 80);
    recommendations.push('Monitor for heat-related illnesses');
    
    if (likelihoods.veryUncomfortable.probability > 0.5) {
      recommendations.push('Limit outdoor exposure during peak hours');
    }
  }

  return {
    factor: 'Heat Index / Humidity',
    score: Math.round(score),
    weight: 0.2,
    recommendations
  };
}

module.exports = {
  calculateSafetyIndex,
  generateRiskAlerts
};
