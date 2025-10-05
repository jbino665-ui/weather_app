import React from 'react';

const RiskAlerts = ({ alerts }) => {
  if (!alerts || alerts.length === 0) {
    return (
      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border-2 border-green-300 shadow-xl">
        <div className="flex items-center gap-3">
          <span className="text-4xl">✅</span>
          <div>
            <h3 className="text-xl font-bold text-green-800">No Active Alerts</h3>
            <p className="text-sm text-green-600 font-medium">
              Weather conditions are within normal ranges
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Alert severity configurations
  const alertConfig = {
    'CRITICAL': {
      icon: '🚨',
      bgGradient: 'from-red-100 to-pink-100',
      borderColor: 'border-red-500',
      textColor: 'text-red-900',
      badgeColor: 'bg-red-600',
      animation: 'animate-pulse'
    },
    'HIGH': {
      icon: '⚠️',
      bgGradient: 'from-orange-100 to-red-100',
      borderColor: 'border-orange-500',
      textColor: 'text-orange-900',
      badgeColor: 'bg-orange-600',
      animation: ''
    },
    'MODERATE': {
      icon: '⚡',
      bgGradient: 'from-yellow-100 to-orange-100',
      borderColor: 'border-yellow-500',
      textColor: 'text-yellow-900',
      badgeColor: 'bg-yellow-600',
      animation: ''
    },
    'LOW': {
      icon: 'ℹ️',
      bgGradient: 'from-blue-100 to-cyan-100',
      borderColor: 'border-blue-400',
      textColor: 'text-blue-900',
      badgeColor: 'bg-blue-600',
      animation: ''
    }
  };

  // Sort alerts by severity
  const severityOrder = { 'CRITICAL': 0, 'HIGH': 1, 'MODERATE': 2, 'LOW': 3 };
  const sortedAlerts = [...alerts].sort((a, b) => 
    severityOrder[a.severity] - severityOrder[b.severity]
  );

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <span className="text-3xl">⚠️</span>
          Weather Risk Alerts
        </h3>
        <span className="px-3 py-1 bg-red-600 text-white rounded-full text-sm font-bold">
          {alerts.length} {alerts.length === 1 ? 'Alert' : 'Alerts'}
        </span>
      </div>

      {/* Alert Cards */}
      <div className="space-y-3">
        {sortedAlerts.map((alert, index) => {
          const config = alertConfig[alert.severity] || alertConfig['MODERATE'];
          
          return (
            <div
              key={index}
              className={`bg-gradient-to-br ${config.bgGradient} rounded-xl p-5 border-2 ${config.borderColor} shadow-lg ${config.animation}`}
            >
              {/* Alert Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-start gap-3">
                  <span className="text-3xl flex-shrink-0">{config.icon}</span>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className={`text-lg font-bold ${config.textColor}`}>
                        {alert.title}
                      </h4>
                      <span className={`px-2 py-1 ${config.badgeColor} text-white text-xs font-bold rounded-full`}>
                        {alert.severity}
                      </span>
                    </div>
                    <p className={`text-sm ${config.textColor} font-medium`}>
                      {alert.description}
                    </p>
                  </div>
                </div>
              </div>

              {/* Alert Details */}
              {alert.details && (
                <div className="mt-4 space-y-2">
                  {alert.details.value && (
                    <div className="flex items-center justify-between bg-white/50 px-4 py-2 rounded-lg">
                      <span className={`text-sm font-semibold ${config.textColor}`}>
                        Current Value:
                      </span>
                      <span className={`text-sm font-bold ${config.textColor}`}>
                        {alert.details.value}
                      </span>
                    </div>
                  )}
                  {alert.details.threshold && (
                    <div className="flex items-center justify-between bg-white/50 px-4 py-2 rounded-lg">
                      <span className={`text-sm font-semibold ${config.textColor}`}>
                        Safe Threshold:
                      </span>
                      <span className={`text-sm font-bold ${config.textColor}`}>
                        {alert.details.threshold}
                      </span>
                    </div>
                  )}
                  {alert.details.probability && (
                    <div className="flex items-center justify-between bg-white/50 px-4 py-2 rounded-lg">
                      <span className={`text-sm font-semibold ${config.textColor}`}>
                        Probability:
                      </span>
                      <span className={`text-sm font-bold ${config.textColor}`}>
                        {alert.details.probability}%
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Recommendations */}
              {alert.recommendations && alert.recommendations.length > 0 && (
                <div className="mt-4 bg-white/60 rounded-lg p-4">
                  <p className={`text-xs font-bold ${config.textColor} mb-2`}>
                    🛡️ Recommended Actions:
                  </p>
                  <ul className="space-y-1">
                    {alert.recommendations.map((rec, idx) => (
                      <li
                        key={idx}
                        className={`text-sm ${config.textColor} font-medium flex items-start gap-2`}
                      >
                        <span className="flex-shrink-0">•</span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Impact Areas */}
              {alert.impactAreas && alert.impactAreas.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className={`text-xs font-semibold ${config.textColor}`}>
                    Affected Activities:
                  </span>
                  {alert.impactAreas.map((area, idx) => (
                    <span
                      key={idx}
                      className={`px-2 py-1 bg-white/70 ${config.textColor} text-xs font-medium rounded-full border ${config.borderColor}`}
                    >
                      {area}
                    </span>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Summary Footer */}
      <div className="bg-gray-100 rounded-lg p-4 border border-gray-300">
        <p className="text-xs text-gray-700 font-medium">
          <strong>📌 Note:</strong> Risk alerts are based on historical weather patterns and probability thresholds. 
          Always check current weather forecasts before outdoor activities.
        </p>
      </div>
    </div>
  );
};

export default RiskAlerts;
