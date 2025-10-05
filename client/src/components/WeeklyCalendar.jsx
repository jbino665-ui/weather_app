import React from 'react';
import DayCard from './DayCard';

const WeeklyCalendar = ({ weeklyData, preferences }) => {
  if (!weeklyData || !weeklyData.days) {
    return (
      <div className="text-center py-12 text-gray-400">
        <div className="text-4xl mb-4">📅</div>
        <p className="text-lg">No forecast data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-cyan-500/20">
        <div>
          <h3 className="text-lg font-bold text-white mb-1">7-Day Activity Forecast</h3>
          <p className="text-xs text-gray-400">
            Click any day to view detailed activity ratings and weather alerts
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-lg shadow-emerald-400/50" />
            <span className="text-gray-400">Excellent</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-yellow-400 shadow-lg shadow-yellow-400/50" />
            <span className="text-gray-400">Good</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-orange-400 shadow-lg shadow-orange-400/50" />
            <span className="text-gray-400">Fair</span>
          </div>
        </div>
      </div>

      {/* Timeline View */}
      <div className="space-y-0 max-w-6xl">
        {weeklyData.days.map((day, index) => (
          <DayCard
            key={index}
            day={day}
            preferences={preferences}
            index={index}
          />
        ))}
      </div>

      {/* Location Info */}
      {weeklyData.location && (
        <div className="mt-8 p-4 rounded-xl bg-[#0a1628]/60 border border-cyan-500/20 backdrop-blur-sm">
          <div className="flex items-start gap-3">
            <span className="text-2xl">📍</span>
            <div>
              <p className="text-sm text-gray-300 font-medium">
                {weeklyData.location.name || `${weeklyData.location.lat.toFixed(4)}°, ${weeklyData.location.lon.toFixed(4)}°`}
              </p>
              <p className="text-xs text-gray-500 mt-1">
                Forecast based on 30+ years of historical weather data from NASA POWER Project
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WeeklyCalendar;