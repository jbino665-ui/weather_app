import React from 'react';

const ActivityRecommendation = ({ recommendation }) => {
  if (!recommendation) return null;

  const { type, score, reasons, suitableActivities, unsuitable } = recommendation;

  // Configuration for Indoor vs Outdoor
  const config = {
    'OUTDOOR': {
      icon: '🌤️',
      emoji: '😃',
      title: 'Perfect for Outdoor Activities',
      bgGradient: 'from-green-50 to-emerald-50',
      borderColor: 'border-green-400',
      textColor: 'text-green-800',
      badgeColor: 'bg-green-600',
      accentColor: 'text-green-600',
      scoreBarColor: 'bg-gradient-to-r from-green-400 to-emerald-500'
    },
    'INDOOR': {
      icon: '🏠',
      emoji: '😌',
      title: 'Better Suited for Indoor Activities',
      bgGradient: 'from-blue-50 to-indigo-50',
      borderColor: 'border-blue-400',
      textColor: 'text-blue-800',
      badgeColor: 'bg-blue-600',
      accentColor: 'text-blue-600',
      scoreBarColor: 'bg-gradient-to-r from-blue-400 to-indigo-500'
    },
    'MIXED': {
      icon: '⚖️',
      emoji: '😊',
      title: 'Mixed Conditions',
      bgGradient: 'from-yellow-50 to-orange-50',
      borderColor: 'border-yellow-400',
      textColor: 'text-yellow-800',
      badgeColor: 'bg-yellow-600',
      accentColor: 'text-yellow-600',
      scoreBarColor: 'bg-gradient-to-r from-yellow-400 to-orange-500'
    }
  };

  const style = config[type] || config['MIXED'];

  return (
    <div className={`bg-gradient-to-br ${style.bgGradient} rounded-2xl p-6 border-2 ${style.borderColor} shadow-xl`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <span className="text-5xl">{style.icon}</span>
          <div>
            <h3 className={`text-2xl font-bold ${style.textColor}`}>
              {style.title}
            </h3>
            <p className={`text-sm ${style.textColor} opacity-80 font-medium`}>
              Based on current weather conditions
            </p>
          </div>
        </div>
        <span className="text-5xl">{style.emoji}</span>
      </div>

      {/* Score Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className={`text-sm font-bold ${style.textColor}`}>
            {type === 'OUTDOOR' ? 'Outdoor Suitability' : type === 'INDOOR' ? 'Indoor Recommendation' : 'Activity Flexibility'}
          </span>
          <span className={`text-lg font-bold ${style.accentColor}`}>
            {score}%
          </span>
        </div>
        <div className="w-full h-4 bg-white/50 rounded-full overflow-hidden shadow-inner">
          <div
            className={`h-full ${style.scoreBarColor} transition-all duration-1000 ease-out rounded-full`}
            style={{ width: `${score}%` }}
          />
        </div>
      </div>

      {/* Reasons */}
      {reasons && reasons.length > 0 && (
        <div className="mb-6">
          <h4 className={`text-sm font-bold ${style.textColor} mb-3 flex items-center gap-2`}>
            <span>📋</span> Why This Recommendation?
          </h4>
          <div className="space-y-2">
            {reasons.map((reason, index) => (
              <div
                key={index}
                className="flex items-start gap-2 bg-white/60 p-3 rounded-lg border border-gray-300"
              >
                <span className="text-lg flex-shrink-0">
                  {reason.positive ? '✅' : '⚠️'}
                </span>
                <span className={`text-sm font-medium ${style.textColor}`}>
                  {reason.text}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Suitable Activities */}
      {suitableActivities && suitableActivities.length > 0 && (
        <div className="mb-4">
          <h4 className={`text-sm font-bold ${style.textColor} mb-3 flex items-center gap-2`}>
            <span>👍</span> Recommended Activities
          </h4>
          <div className="flex flex-wrap gap-2">
            {suitableActivities.map((activity, index) => (
              <span
                key={index}
                className={`px-3 py-2 ${style.badgeColor} text-white text-sm font-medium rounded-full shadow-md`}
              >
                {activity}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Unsuitable Activities */}
      {unsuitable && unsuitable.length > 0 && (
        <div>
          <h4 className={`text-sm font-bold ${style.textColor} mb-3 flex items-center gap-2`}>
            <span>⛔</span> Not Recommended
          </h4>
          <div className="flex flex-wrap gap-2">
            {unsuitable.map((activity, index) => (
              <span
                key={index}
                className="px-3 py-2 bg-red-100 text-red-800 text-sm font-medium rounded-full border border-red-300"
              >
                {activity}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Footer Note */}
      <div className="mt-6 pt-4 border-t-2 border-gray-300">
        <p className={`text-xs ${style.textColor} font-medium flex items-start gap-2`}>
          <span className="flex-shrink-0">💡</span>
          <span>
            This recommendation is based on temperature, precipitation, wind speed, and safety index. 
            Always check real-time forecasts before planning activities.
          </span>
        </p>
      </div>
    </div>
  );
};

export default ActivityRecommendation;
