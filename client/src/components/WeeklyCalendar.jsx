import React, { useState } from 'react';
import DayCard from './DayCard';

const WeeklyCalendar = ({ weeklyData, preferences }) => {
  const [selectedDay, setSelectedDay] = useState(null);

  if (!weeklyData || !weeklyData.days) {
    return (
      <div className="text-center py-8 text-gray-500">
        No data available
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Week Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {weeklyData.days.map((day, index) => (
          <DayCard
            key={index}
            day={day}
            preferences={preferences}
            isSelected={selectedDay === index}
            onClick={() => setSelectedDay(selectedDay === index ? null : index)}
          />
        ))}
      </div>

      {/* Location Info */}
      {weeklyData.location && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">
            <strong>Location:</strong> {weeklyData.location.name || `${weeklyData.location.lat.toFixed(4)}°, ${weeklyData.location.lon.toFixed(4)}°`}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            Based on 30+ years of historical weather data from NASA POWER Project
          </p>
        </div>
      )}
    </div>
  );
};

export default WeeklyCalendar;