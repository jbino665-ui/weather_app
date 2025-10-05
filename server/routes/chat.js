const express = require('express');
const router = express.Router();

// Simple in-memory cache for faster responses
const responseCache = new Map();
const CACHE_SIZE = 100;
const CACHE_TTL = 3600000; // 1 hour

// Weather-related knowledge base
const weatherKnowledge = {
  temperature: {
    keywords: ['temperature', 'temp', 'hot', 'cold', 'warm', 'cool', 'heat', 'freeze'],
    responses: [
      "Temperature is measured in degrees Celsius or Fahrenheit. It indicates how hot or cold the air is. High temperatures (above 30°C/86°F) can be uncomfortable and potentially dangerous, while low temperatures (below 0°C/32°F) can lead to freezing conditions.",
      "The temperature data from NASA POWER comes from satellite observations and climate models. It's highly accurate and used for agricultural, renewable energy, and climate research worldwide.",
      "Heat index combines temperature and humidity to show how hot it actually feels. High heat index values (above 40°C/104°F) can be dangerous and may cause heat exhaustion or heat stroke."
    ]
  },
  precipitation: {
    keywords: ['rain', 'precipitation', 'rainfall', 'wet', 'storm', 'shower', 'drizzle', 'downpour'],
    responses: [
      "Precipitation includes all forms of water falling from the sky - rain, snow, sleet, or hail. It's measured in millimeters (mm) or inches. Light rain is 0-2.5mm/hour, moderate is 2.5-10mm/hour, and heavy rain is over 10mm/hour.",
      "NASA's precipitation data comes from the Global Precipitation Measurement (GPM) mission, which uses satellites to track rainfall patterns worldwide. This helps predict floods, droughts, and agricultural conditions.",
      "The probability of precipitation shows the likelihood of measurable rainfall (at least 0.01 inches) at a specific location during a given time period."
    ]
  },
  humidity: {
    keywords: ['humidity', 'humid', 'moisture', 'damp', 'muggy', 'sticky'],
    responses: [
      "Relative humidity measures the amount of water vapor in the air compared to the maximum it could hold at that temperature. 100% humidity means the air is saturated. High humidity (above 70%) makes it feel hotter and can make breathing difficult.",
      "Low humidity (below 30%) can cause dry skin, irritated sinuses, and increased static electricity. It also increases the risk of wildfires. Ideal indoor humidity is typically 30-50%.",
      "Humidity affects how we perceive temperature. High humidity prevents sweat from evaporating, making us feel hotter. This is why we use the heat index to show the 'feels like' temperature."
    ]
  },
  wind: {
    keywords: ['wind', 'windy', 'breeze', 'gust', 'gale', 'windspeed', 'wind speed'],
    responses: [
      "Wind speed is typically measured in meters per second (m/s), kilometers per hour (km/h), or miles per hour (mph). Light breeze is 2-5 m/s, moderate wind is 8-11 m/s, and strong wind is over 14 m/s.",
      "Wind direction tells you where the wind is coming from. For example, a 'north wind' blows from north to south. Wind patterns are crucial for aviation, sailing, and predicting weather changes.",
      "Strong winds can be dangerous for outdoor activities. Winds over 20 m/s (45 mph) can make walking difficult and damage structures. Always check wind forecasts before outdoor activities."
    ]
  },
  safety: {
    keywords: ['safe', 'safety', 'danger', 'dangerous', 'risk', 'hazard', 'warning', 'alert'],
    responses: [
      "The Safety Index combines multiple weather factors (temperature, precipitation, wind, humidity) to give you an overall safety score. Green (80-100) means safe conditions, Yellow (60-79) means caution advised, Orange (40-59) means risky conditions, and Red (below 40) means dangerous conditions.",
      "Always check weather alerts before planning outdoor activities. Extreme heat, severe storms, high winds, and heavy precipitation can all pose serious risks. When in doubt, postpone outdoor plans.",
      "Weather-related safety tips: Stay hydrated in hot weather, seek shelter during storms, avoid outdoor activities during extreme conditions, and always have an emergency plan."
    ]
  },
  nasa: {
    keywords: ['nasa', 'satellite', 'power', 'data', 'api', 'source', 'accurate', 'accuracy'],
    responses: [
      "NASA POWER (Prediction Of Worldwide Energy Resources) provides solar and meteorological data from NASA research for support of renewable energy, building energy efficiency, and agricultural needs. The data comes from satellite observations and climate models.",
      "NASA's weather data is highly accurate and used by researchers, farmers, engineers, and governments worldwide. It combines data from multiple satellites and ground stations to provide comprehensive global coverage.",
      "The data includes over 40 years of historical weather information, allowing for accurate climate analysis and predictions. This dashboard uses NASA POWER API to fetch real-time and historical weather data for any location on Earth."
    ]
  },
  activities: {
    keywords: ['activity', 'activities', 'outdoor', 'hiking', 'sports', 'picnic', 'beach', 'camping', 'plan'],
    responses: [
      "The dashboard provides activity recommendations based on current weather conditions. It considers temperature, precipitation, wind, and humidity to suggest suitable outdoor activities and warn against risky ones.",
      "Best weather for outdoor activities: Temperature 15-25°C (59-77°F), low precipitation, moderate humidity (40-60%), and light winds (under 5 m/s). Always check the forecast before planning outdoor events.",
      "Different activities have different weather requirements. Water sports need calm winds, hiking needs clear skies and moderate temperatures, while indoor activities are better during extreme weather."
    ]
  },
  forecast: {
    keywords: ['forecast', 'prediction', 'future', 'tomorrow', 'next week', 'upcoming', 'predict'],
    responses: [
      "Weather forecasts use historical data, current conditions, and climate models to predict future weather. Short-term forecasts (1-3 days) are highly accurate, while long-term forecasts (7+ days) are less certain.",
      "This dashboard uses NASA's historical data and statistical models to predict weather patterns. The predictions are based on decades of climate data for your specific location.",
      "Weather can be unpredictable, especially in certain regions. Always check updated forecasts closer to your planned date, and have backup plans for outdoor activities."
    ]
  },
  location: {
    keywords: ['location', 'place', 'where', 'city', 'country', 'coordinates', 'latitude', 'longitude'],
    responses: [
      "You can search for weather data by city name, address, or by clicking directly on the interactive map. The system uses coordinates (latitude and longitude) to fetch precise weather data from NASA.",
      "Weather can vary significantly even within the same city due to factors like elevation, proximity to water bodies, and urban heat islands. For best results, select the exact location you're interested in.",
      "The dashboard provides weather data for any location on Earth. Simply use the search bar or click on the map to explore weather patterns anywhere in the world."
    ]
  }
};

// General responses
const generalResponses = {
  greeting: [
    "Hello! I'm your NASA Weather Assistant. I can help you understand weather data, forecasts, and safety information. What would you like to know?",
    "Hi there! I'm here to help you with weather-related questions. Feel free to ask about temperature, precipitation, safety, or any weather topic!",
    "Welcome! I can explain weather patterns, help interpret forecasts, and provide safety advice. How can I assist you today?"
  ],
  thanks: [
    "You're welcome! Feel free to ask if you have more questions about weather or the dashboard.",
    "Happy to help! Let me know if you need anything else about weather conditions or forecasts.",
    "Glad I could help! Don't hesitate to ask more questions about weather data or safety."
  ],
  unclear: [
    "I'm not sure I understand. Could you rephrase your question? I can help with weather data, forecasts, temperature, precipitation, humidity, wind, safety, and NASA data.",
    "I didn't quite catch that. Try asking about specific weather topics like temperature, rain, wind, humidity, or safety conditions.",
    "Could you be more specific? I'm here to help with weather-related questions about forecasts, conditions, safety, and how to use this dashboard."
  ],
  capabilities: [
    "I can help you with:\n• Understanding weather data (temperature, precipitation, humidity, wind)\n• Interpreting forecasts and predictions\n• Safety advice for different weather conditions\n• Activity recommendations based on weather\n• Information about NASA POWER data\n• How to use this dashboard effectively\n\nWhat would you like to know?",
    "I'm your weather expert! I can explain weather patterns, help you understand the dashboard, provide safety tips, recommend activities based on conditions, and answer questions about NASA's weather data. What interests you?"
  ]
};

// Pre-compile regex patterns for faster matching
const patterns = {
  greeting: /^(hi|hello|hey|greetings|good morning|good afternoon|good evening)/,
  thanks: /(thank|thanks|thx|appreciate)/,
  capabilities: /(what can you|help me|can you do|your capabilities|how can you help)/,
  current: /(current|now|today|this location)/
};

// Create keyword index for O(1) lookup
const keywordIndex = new Map();
for (const [category, data] of Object.entries(weatherKnowledge)) {
  for (const keyword of data.keywords) {
    if (!keywordIndex.has(keyword)) {
      keywordIndex.set(keyword, []);
    }
    keywordIndex.get(keyword).push({ category, weight: keyword.length });
  }
}

// Analyze message and generate response (optimized)
function generateResponse(message, context, history) {
  const lowerMessage = message.toLowerCase().trim();
  
  // Fast pattern matching with pre-compiled regex
  if (patterns.greeting.test(lowerMessage)) {
    return generalResponses.greeting[Math.floor(Math.random() * generalResponses.greeting.length)];
  }
  
  if (patterns.thanks.test(lowerMessage)) {
    return generalResponses.thanks[Math.floor(Math.random() * generalResponses.thanks.length)];
  }
  
  if (patterns.capabilities.test(lowerMessage)) {
    return generalResponses.capabilities[Math.floor(Math.random() * generalResponses.capabilities.length)];
  }
  
  // Context-specific quick response
  if (context && patterns.current.test(lowerMessage)) {
    const parts = [];
    if (context.temperature) parts.push(`🌡️ ${context.temperature}°C`);
    if (context.precipitation) parts.push(`🌧️ ${context.precipitation}mm`);
    if (context.humidity) parts.push(`💧 ${context.humidity}%`);
    if (context.windSpeed) parts.push(`💨 ${context.windSpeed} m/s`);
    
    let response = "Current weather:\n" + parts.join(' | ');
    
    if (context.safetyIndex) {
      response += `\n\n🛡️ Safety: ${context.safetyIndex}/100 - `;
      response += context.safetyIndex >= 80 ? "Safe!" : 
                  context.safetyIndex >= 60 ? "Caution advised" : 
                  context.safetyIndex >= 40 ? "Risky conditions" : "Dangerous!";
    }
    
    return response;
  }
  
  // Fast keyword matching using index
  const scores = new Map();
  const words = lowerMessage.split(/\s+/);
  
  for (const word of words) {
    for (const [keyword, categories] of keywordIndex) {
      if (word.includes(keyword) || keyword.includes(word)) {
        for (const { category, weight } of categories) {
          scores.set(category, (scores.get(category) || 0) + weight);
        }
      }
    }
  }
  
  // Get best match
  let bestMatch = null;
  let highestScore = 0;
  
  for (const [category, score] of scores) {
    if (score > highestScore) {
      highestScore = score;
      bestMatch = category;
    }
  }
  
  // Return matched response
  if (bestMatch) {
    const responses = weatherKnowledge[bestMatch].responses;
    return responses[Math.floor(Math.random() * responses.length)];
  }
  
  // Default response
  return generalResponses.unclear[Math.floor(Math.random() * generalResponses.unclear.length)];
}

// Chat endpoint (optimized with caching)
router.post('/', async (req, res) => {
  try {
    const { message, context, history } = req.body;
    
    if (!message || typeof message !== 'string') {
      return res.status(400).json({ 
        error: 'Message is required and must be a string' 
      });
    }
    
    // Create cache key (exclude context for better cache hits)
    const cacheKey = message.toLowerCase().trim();
    
    // Check cache first
    const cached = responseCache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp < CACHE_TTL)) {
      return res.json({ 
        response: cached.response,
        timestamp: new Date().toISOString(),
        cached: true
      });
    }
    
    // Generate response
    const response = generateResponse(message, context, history);
    
    // Update cache (with size limit)
    if (responseCache.size >= CACHE_SIZE) {
      const firstKey = responseCache.keys().next().value;
      responseCache.delete(firstKey);
    }
    responseCache.set(cacheKey, { 
      response, 
      timestamp: Date.now() 
    });
    
    res.json({ 
      response,
      timestamp: new Date().toISOString(),
      cached: false
    });
    
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ 
      error: 'Failed to process chat message',
      response: 'Sorry, I encountered an error. Please try again.'
    });
  }
});

module.exports = router;