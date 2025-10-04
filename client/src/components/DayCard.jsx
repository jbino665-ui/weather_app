import React from 'react';
import {
  getActivityRecommendations,
  generateWeatherAlerts,
  getDayRating,
  getTimeOfDayRecommendations
} from '../utils/activitySuggestions';

const DayCard = ({ day, preferences, isSelected, onClick }) => {
  const weatherData = {
    temperature: day.temperature,
    precipitation: day.precipitation,
    windSpeed: day.windSpeed,
    tempMin: day.tempMin,
    tempMax: day.tempMax
  };

  const recommendations = getActivityRecommendations(weatherData, preferences);
  const alerts = generateWeatherAlerts(weatherData);
  const dayRating = getDayRating(weatherData);
  const timeRecommendations = getTimeOfDayRecommendations(weatherData);

  // Format date
  const date = new Date(day.date);
  const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
  const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  return (
    <div
      onClick={onClick}
      className={`glass rounded-2xl shadow-xl hover:shadow-2xl transition-all cursor-pointer border-2 hover-lift ${
        isSelected ? 'border-purple-500 ring-4 ring-purple-200' : 'border-white/30'
      }`}
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 text-white p-5 rounded-t-2xl animate-gradient">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-xl">{dayName}</h3>
            <p className="text-sm opacity-95 font-medium">{dateStr}</p>
          </div>
          <div className="text-4xl animate-pulse-slow">{dayRating.emoji}</div>
        </div>
        <div className="mt-3">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold">Overall Rating</span>
            <span className="font-bold text-lg">{dayRating.label}</span>
          </div>
          <div className="w-full bg-white bg-opacity-30 rounded-full h-3 mt-2 shadow-inner">
            <div
              className="bg-white rounded-full h-3 transition-all shadow-lg"
              style={{ width: `${dayRating.score}%` }}
            />
          </div>
        </div>
      </div>

      {/* Weather Summary */}
      <div className="p-5 border-b-2 border-gray-100">
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="bg-gradient-to-br from-orange-50 to-red-50 p-3 rounded-xl border border-orange-200">
            <p className="text-xs text-gray-600 font-semibold mb-1">🌡️ Temp</p>
            <p className="font-bold text-gray-800 text-lg">{day.temperature.toFixed(1)}°C</p>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-3 rounded-xl border border-blue-200">
            <p className="text-xs text-gray-600 font-semibold mb-1">💧 Rain</p>
            <p className="font-bold text-gray-800 text-lg">{day.precipitation.toFixed(1)}mm</p>
          </div>
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-3 rounded-xl border border-green-200">
            <p className="text-xs text-gray-600 font-semibold mb-1">💨 Wind</p>
            <p className="font-bold text-gray-800 text-lg">{day.windSpeed.toFixed(1)}m/s</p>
          </div>
        </div>
      </div>

      {/* Top Activities */}
      <div className="p-5">
        <h4 className="text-sm font-bold text-gray-800 mb-3 flex items-center">
          <span className="mr-2 text-lg">🎯</span>
          Top Activities
        </h4>
        {recommendations.length > 0 ? (
          <div className="space-y-2">
            {recommendations.slice(0, 3).map((rec, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl hover-lift border border-gray-200"
              >
                <div className="flex items-center">
                  <span className="text-2xl mr-3">{rec.icon}</span>
                  <span className="text-sm font-bold text-gray-800">{rec.name}</span>
                </div>
                <span
                  className={`text-xs font-bold px-3 py-1.5 rounded-full shadow-sm ${
                    rec.score >= 75
                      ? 'bg-gradient-to-r from-green-100 to-green-200 text-green-800 border border-green-300'
                      : rec.score >= 50
                      ? 'bg-gradient-to-r from-yellow-100 to-yellow-200 text-yellow-800 border border-yellow-300'
                      : 'bg-gradient-to-r from-orange-100 to-orange-200 text-orange-800 border border-orange-300'
                  }`}
                >
                  {rec.rating}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-600 italic font-medium bg-gray-50 p-3 rounded-xl border border-gray-200">
            ⚠️ Limited outdoor activities recommended
          </p>
        )}
      </div>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="px-5 pb-5">
          <div className="space-y-2">
            {alerts.slice(0, 2).map((alert, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-xl text-xs font-bold border-2 ${
                  alert.type === 'warning'
                    ? 'bg-gradient-to-r from-red-50 to-orange-50 text-red-700 border-red-200'
                    : 'bg-gradient-to-r from-blue-50 to-cyan-50 text-blue-700 border-blue-200'
                }`}
              >
                <span className="mr-2 text-base">{alert.icon}</span>
                <span>{alert.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Expanded Details */}
      {isSelected && (
        <div className="border-t bg-gray-50 p-4 space-y-4 animate-fadeIn">
          {/* Time of Day Recommendations */}
          <div>
            <h4 className="text-sm font-semibold text-gray-700 mb-2">
              ⏰ Best Times
            </h4>
            <div className="space-y-2">
              {timeRecommendations.map((time, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 bg-white rounded">
                  <div className="flex items-center">
                    <span className="text-lg mr-2">{time.icon}</span>
                    <div>
                      <p className="text-sm font-medium text-gray-700">{time.period}</p>
                      <p className="text-xs text-gray-500">{time.time}</p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-gray-700">
                    {time.temp.toFixed(1)}°C
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* All Activities */}
          {recommendations.length > 3 && (
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-2">
                📋 All Activities
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {recommendations.slice(3).map((rec, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 bg-white rounded text-xs"
                  >
                    <span>
                      {rec.icon} {rec.name}
                    </span>
                    <span
                      className={`font-bold ${
                        rec.score >= 75
                          ? 'text-green-600'
                          : rec.score >= 50
                          ? 'text-yellow-600'
                          : 'text-orange-600'
                      }`}
                    >
                      {rec.score}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All Alerts */}
          {alerts.length > 2 && (
            <div>
              <h4 className="text-sm font-semibold text-gray-700 mb-2">
                ⚠️ Weather Alerts
              </h4>
              <div className="space-y-2">
                {alerts.slice(2).map((alert, idx) => (
                  <div
                    key={idx}
                    className={`p-2 rounded text-xs ${
                      alert.type === 'warning'
                        ? 'bg-red-50 text-red-700'
                        : 'bg-blue-50 text-blue-700'
                    }`}
                  >
                    <p className="font-semibold">
                      {alert.icon} {alert.title}
                    </p>
                    <p className="mt-1">{alert.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="text-center pt-2">
            <button className="text-xs text-purple-600 hover:text-purple-700 font-medium">
              Click to collapse ▲
            </button>
          </div>
        </div>
      )}

      {!isSelected && recommendations.length > 3 && (
        <div className="text-center py-2 border-t">
          <button className="text-xs text-purple-600 hover:text-purple-700 font-medium">
            Click for more details ▼
          </button>
        </div>
      )}
    </div>
  );
};

export default DayCard;