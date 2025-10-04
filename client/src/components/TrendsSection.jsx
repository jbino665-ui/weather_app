import React from 'react';

const TrendsSection = ({ trends }) => {
  const { temperature, precipitation, wind } = trends;

  const TrendCard = ({ title, trend, emoji, unit }) => {
    if (!trend) return null;

    const isIncreasing = trend.direction === 'increasing';
    const arrow = isIncreasing ? '📈' : '📉';
    const colorClass = isIncreasing ? 'text-red-600' : 'text-blue-600';
    const bgClass = isIncreasing ? 'bg-red-50' : 'bg-blue-50';

    return (
      <div className={`${bgClass} p-4 rounded-lg border border-gray-200`}>
        <div className="flex items-center justify-between mb-2">
          <h4 className="font-semibold text-gray-800 flex items-center">
            <span className="mr-2">{emoji}</span>
            {title}
          </h4>
          <span className="text-2xl">{arrow}</span>
        </div>

        <div className="space-y-2">
          <div>
            <p className="text-sm text-gray-600">Change</p>
            <p className={`text-xl font-bold ${colorClass}`}>
              {trend.change > 0 ? '+' : ''}{trend.change.toFixed(2)} {unit}
              <span className="text-sm ml-2">
                ({trend.percentChange > 0 ? '+' : ''}{trend.percentChange.toFixed(1)}%)
              </span>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-white p-2 rounded">
              <p className="text-gray-500">{trend.firstPeriod.years}</p>
              <p className="font-semibold text-gray-800">
                {trend.firstPeriod.mean.toFixed(1)} {unit}
              </p>
            </div>
            <div className="bg-white p-2 rounded">
              <p className="text-gray-500">{trend.secondPeriod.years}</p>
              <p className="font-semibold text-gray-800">
                {trend.secondPeriod.mean.toFixed(1)} {unit}
              </p>
            </div>
          </div>

          <p className="text-xs text-gray-600 mt-2">
            {isIncreasing ? 'Increasing' : 'Decreasing'} trend over time
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold text-gray-800 flex items-center">
        <span className="mr-2">📊</span>
        Historical Trends
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <TrendCard
          title="Temperature"
          trend={temperature}
          emoji="🌡️"
          unit="°C"
        />
        <TrendCard
          title="Precipitation"
          trend={precipitation}
          emoji="🌧️"
          unit="mm"
        />
        <TrendCard
          title="Wind Speed"
          trend={wind}
          emoji="💨"
          unit="m/s"
        />
      </div>

      {/* Interpretation */}
      <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
        <p className="text-sm text-gray-700">
          <strong>💡 Interpretation:</strong> These trends compare the first half and second half 
          of the historical data period. An increasing trend suggests that conditions have become 
          more extreme over time, while a decreasing trend suggests moderation.
        </p>
      </div>
    </div>
  );
};

export default TrendsSection;