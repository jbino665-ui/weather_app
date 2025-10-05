import React, { useState } from 'react';
import {
  getActivityRecommendations,
  generateWeatherAlerts,
  getDayRating,
} from '../utils/activitySuggestions';

const DayCard = ({ day, preferences, index }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const weatherData = {
    temperature: day.temperature,
    precipitation: day.precipitation,
    windSpeed: day.windSpeed,
    tempMin: day.tempMin,
    tempMax: day.tempMax
  };

  // Log data for first day only to avoid console spam
  if (index === 0) {
    console.log('🎴 DayCard - Day Data:', day);
    console.log('🌡️ Weather Data:', weatherData);
    console.log('🎯 Preferences:', preferences);
  }

  const recommendations = getActivityRecommendations(weatherData, preferences);
  const alerts = generateWeatherAlerts(weatherData);
  const dayRating = getDayRating(weatherData);
  
  if (index === 0) {
    console.log('✅ Recommendations:', recommendations);
    console.log('⚠️ Alerts:', alerts);
    console.log('⭐ Day Rating:', dayRating);
  }

  // Format date
  const date = new Date(day.date);
  const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
  const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  // Get rating color
  const getRatingColor = (score) => {
    if (score >= 75) return 'bg-emerald-500';
    if (score >= 50) return 'bg-yellow-500';
    return 'bg-orange-500';
  };

  const getRatingDotColor = (score) => {
    if (score >= 75) return 'bg-emerald-400 shadow-emerald-400/50';
    if (score >= 50) return 'bg-yellow-400 shadow-yellow-400/50';
    return 'bg-orange-400 shadow-orange-400/50';
  };

  // Get activity rating bar width and color
  const getActivityBarStyle = (score) => {
    let color = 'from-emerald-400 to-emerald-600';
    if (score < 75) color = 'from-yellow-400 to-yellow-600';
    if (score < 50) color = 'from-orange-400 to-orange-600';
    
    return {
      width: `${score}%`,
      background: `linear-gradient(to right, ${color})`
    };
  };

  return (
    <div className="group relative">
      {/* Main Timeline Item */}
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        className={`
          relative flex items-center gap-6 p-5 rounded-xl cursor-pointer
          transition-all duration-300 border border-cyan-500/20
          ${isExpanded 
            ? 'bg-gradient-to-r from-cyan-500/10 to-purple-500/10 border-cyan-500/50 shadow-lg shadow-cyan-500/20' 
            : 'bg-[#0f1d2e]/80 hover:bg-[#132337] hover:border-cyan-500/40'
          }
          backdrop-blur-sm
        `}
      >
        {/* Timeline Connector */}
        <div className="absolute left-[52px] top-full h-5 w-0.5 bg-gradient-to-b from-cyan-500/50 to-transparent" 
             style={{ display: index === 6 ? 'none' : 'block' }} />

        {/* Day Indicator with Rating Dot */}
        <div className="flex flex-col items-center min-w-[80px]">
          <div className="relative">
            <div className={`
              w-12 h-12 rounded-full flex items-center justify-center
              bg-gradient-to-br from-cyan-500/20 to-purple-500/20 
              border-2 border-cyan-500/50 backdrop-blur-sm
              group-hover:scale-110 transition-transform duration-300
            `}>
              <span className="text-lg font-bold text-cyan-300">{dayName}</span>
            </div>
            {/* Rating Dot */}
            <div className={`
              absolute -top-1 -right-1 w-4 h-4 rounded-full
              ${getRatingDotColor(dayRating.score)}
              shadow-lg animate-pulse
            `} />
          </div>
          <span className="text-xs text-gray-400 mt-1 font-medium">{dateStr}</span>
        </div>

        {/* Compact Weather Data */}
        <div className="flex items-center gap-6 flex-1 min-w-0">
          {/* Temperature */}
          <div className="flex items-center gap-2">
            <span className="text-orange-400 text-lg">🌡️</span>
            <span className="text-white font-bold text-lg">{day.temperature.toFixed(1)}°C</span>
          </div>

          {/* Precipitation */}
          <div className="flex items-center gap-2">
            <span className="text-blue-400 text-lg">💧</span>
            <span className="text-gray-300 font-medium">{day.precipitation.toFixed(1)}mm</span>
          </div>

          {/* Wind Speed */}
          <div className="flex items-center gap-2">
            <span className="text-cyan-400 text-lg">💨</span>
            <span className="text-gray-300 font-medium">{day.windSpeed.toFixed(1)}m/s</span>
          </div>

          {/* Divider */}
          <div className="h-8 w-px bg-gradient-to-b from-transparent via-cyan-500/30 to-transparent" />

          {/* Top Activities Preview */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 overflow-x-auto scrollbar-hide">
              {recommendations.slice(0, 3).map((rec, idx) => (
                <div 
                  key={idx}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#0a1628]/60 border border-cyan-500/20 whitespace-nowrap"
                >
                  <span className="text-base">{rec.icon}</span>
                  <span className="text-xs text-gray-300 font-medium">{rec.name}</span>
                  <div className={`
                    w-1.5 h-1.5 rounded-full
                    ${getRatingDotColor(rec.score)}
                  `} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Expand Indicator */}
        <div className="flex items-center gap-2">
          <span className={`
            text-cyan-400 transition-transform duration-300
            ${isExpanded ? 'rotate-180' : ''}
          `}>
            ▼
          </span>
        </div>
      </div>

      {/* Expanded Details */}
      {isExpanded && (
        <div className="mt-2 ml-[96px] p-6 rounded-xl bg-[#0a1628]/90 border border-cyan-500/20 backdrop-blur-sm animate-fadeIn">
          {/* Activity Ratings - Primary Focus */}
          <div className="mb-6">
            <h4 className="text-sm font-bold text-cyan-300 mb-4 flex items-center gap-2">
              <span className="text-lg">🎯</span>
              ACTIVITY SUITABILITY
            </h4>
            <div className="space-y-3">
              {recommendations.slice(0, 6).map((rec, idx) => (
                <div key={idx} className="group/activity">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{rec.icon}</span>
                      <span className="text-sm font-semibold text-white">{rec.name}</span>
                    </div>
                    <span className="text-xs font-bold text-cyan-300">{rec.score}/100</span>
                  </div>
                  {/* Progress Bar */}
                  <div className="h-2 bg-[#132337] rounded-full overflow-hidden border border-cyan-500/20">
                    <div 
                      className={`h-full bg-gradient-to-r transition-all duration-500 ${
                        rec.score >= 75 
                          ? 'from-emerald-400 to-emerald-600' 
                          : rec.score >= 50 
                          ? 'from-yellow-400 to-yellow-600' 
                          : 'from-orange-400 to-orange-600'
                      }`}
                      style={{ width: `${rec.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Weather Alerts */}
          {alerts.length > 0 && (
            <div className="mb-6">
              <h4 className="text-sm font-bold text-cyan-300 mb-3 flex items-center gap-2">
                <span className="text-lg">⚠️</span>
                WEATHER ALERTS
              </h4>
              <div className="space-y-2">
                {alerts.slice(0, 3).map((alert, idx) => (
                  <div
                    key={idx}
                    className={`
                      p-3 rounded-lg text-xs font-medium border
                      ${alert.type === 'warning'
                        ? 'bg-red-500/10 text-red-300 border-red-500/30'
                        : 'bg-blue-500/10 text-blue-300 border-blue-500/30'
                      }
                    `}
                  >
                    <span className="mr-2">{alert.icon}</span>
                    <span>{alert.title}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Temperature Range */}
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 rounded-lg bg-[#132337] border border-cyan-500/20">
              <div className="text-xs text-gray-400 mb-1">Min Temp</div>
              <div className="text-lg font-bold text-blue-300">{day.tempMin?.toFixed(1) || (day.temperature - 3).toFixed(1)}°C</div>
            </div>
            <div className="p-3 rounded-lg bg-[#132337] border border-cyan-500/20">
              <div className="text-xs text-gray-400 mb-1">Max Temp</div>
              <div className="text-lg font-bold text-orange-300">{day.tempMax?.toFixed(1) || (day.temperature + 3).toFixed(1)}°C</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DayCard;