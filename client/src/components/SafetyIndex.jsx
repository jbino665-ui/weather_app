import React from 'react';

const SafetyIndex = ({ safetyData }) => {
  if (!safetyData) return null;

  const { overallScore, level, risks, recommendations } = safetyData;

  // Safety level configurations
  const levelConfig = {
    'SAFE': {
      color: 'green',
      bgGradient: 'from-green-50 to-emerald-50',
      borderColor: 'border-green-300',
      icon: '✅',
      emoji: '😊',
      textColor: 'text-green-800',
      message: 'Conditions are safe for outdoor activities'
    },
    'MODERATE': {
      color: 'yellow',
      bgGradient: 'from-yellow-50 to-amber-50',
      borderColor: 'border-yellow-300',
      icon: '⚠️',
      emoji: '😐',
      textColor: 'text-yellow-800',
      message: 'Generally safe with some precautions'
    },
    'CAUTION': {
      color: 'orange',
      bgGradient: 'from-orange-50 to-red-50',
      borderColor: 'border-orange-400',
      icon: '⚠️',
      emoji: '😟',
      textColor: 'text-orange-800',
      message: 'Exercise caution during outdoor activities'
    },
    'DANGEROUS': {
      color: 'red',
      bgGradient: 'from-red-50 to-pink-50',
      borderColor: 'border-red-500',
      icon: '🚨',
      emoji: '😰',
      textColor: 'text-red-800',
      message: 'Dangerous conditions - limit outdoor exposure'
    }
  };

  const config = levelConfig[level] || levelConfig['MODERATE'];

  // Calculate gauge rotation (0-180 degrees)
  const rotation = (overallScore / 100) * 180;

  return (
    <div className={`bg-gradient-to-br ${config.bgGradient} rounded-2xl p-6 border-2 ${config.borderColor} shadow-xl`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <span className="text-3xl">{config.icon}</span>
          Safety Index
        </h3>
        <div className="text-4xl">{config.emoji}</div>
      </div>

      {/* Safety Gauge */}
      <div className="relative w-full h-40 mb-6">
        <svg viewBox="0 0 200 120" className="w-full h-full">
          {/* Background arc - gradient from green to red */}
          <defs>
            <linearGradient id="safetyGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" style={{ stopColor: '#10b981', stopOpacity: 1 }} />
              <stop offset="33%" style={{ stopColor: '#fbbf24', stopOpacity: 1 }} />
              <stop offset="66%" style={{ stopColor: '#f97316', stopOpacity: 1 }} />
              <stop offset="100%" style={{ stopColor: '#ef4444', stopOpacity: 1 }} />
            </linearGradient>
          </defs>
          
          {/* Gauge background */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="url(#safetyGradient)"
            strokeWidth="20"
            strokeLinecap="round"
          />
          
          {/* Gauge needle */}
          <g transform={`rotate(${rotation - 90} 100 100)`}>
            <line
              x1="100"
              y1="100"
              x2="100"
              y2="30"
              stroke="#1f2937"
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="100" cy="100" r="8" fill="#1f2937" />
          </g>
          
          {/* Center text */}
          <text
            x="100"
            y="110"
            textAnchor="middle"
            className="text-3xl font-bold fill-gray-800"
          >
            {overallScore}
          </text>
        </svg>
        
        {/* Scale labels */}
        <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs font-semibold px-4">
          <span className="text-green-600">0 Safe</span>
          <span className="text-red-600">100 Danger</span>
        </div>
      </div>

      {/* Safety Level Badge */}
      <div className={`text-center mb-6 p-4 rounded-lg bg-white/50 border-2 ${config.borderColor}`}>
        <p className={`text-2xl font-bold ${config.textColor} mb-2`}>
          {level}
        </p>
        <p className={`text-sm ${config.textColor} font-medium`}>
          {config.message}
        </p>
      </div>

      {/* Risk Factors */}
      {risks && risks.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
            <span>🎯</span> Active Risk Factors
          </h4>
          <div className="space-y-2">
            {risks.map((risk, index) => (
              <div
                key={index}
                className="flex items-center justify-between bg-white/60 p-3 rounded-lg border border-gray-300"
              >
                <span className="text-sm font-medium text-gray-800">{risk.factor}</span>
                <div className="flex items-center gap-2">
                  <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${
                        risk.severity > 70 ? 'bg-red-500' :
                        risk.severity > 40 ? 'bg-orange-500' :
                        'bg-yellow-500'
                      }`}
                      style={{ width: `${risk.severity}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-gray-600 w-8">
                    {risk.severity}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {recommendations && recommendations.length > 0 && (
        <div>
          <h4 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2">
            <span>💡</span> Safety Recommendations
          </h4>
          <ul className="space-y-2">
            {recommendations.map((rec, index) => (
              <li
                key={index}
                className="flex items-start gap-2 text-sm text-gray-700 bg-white/60 p-3 rounded-lg border border-gray-300"
              >
                <span className="text-lg flex-shrink-0">•</span>
                <span className="font-medium">{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default SafetyIndex;
