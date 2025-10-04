import React from 'react';

const LikelihoodCard = ({ title, emoji, likelihood, color }) => {
  const { probability, description, message, stats } = likelihood;

  // Color schemes
  const colorSchemes = {
    red: {
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-700',
      bar: 'bg-red-500',
      badge: 'bg-red-100 text-red-800'
    },
    blue: {
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-700',
      bar: 'bg-blue-500',
      badge: 'bg-blue-100 text-blue-800'
    },
    cyan: {
      bg: 'bg-cyan-50',
      border: 'border-cyan-200',
      text: 'text-cyan-700',
      bar: 'bg-cyan-500',
      badge: 'bg-cyan-100 text-cyan-800'
    },
    gray: {
      bg: 'bg-gray-50',
      border: 'border-gray-200',
      text: 'text-gray-700',
      bar: 'bg-gray-500',
      badge: 'bg-gray-100 text-gray-800'
    },
    orange: {
      bg: 'bg-orange-50',
      border: 'border-orange-200',
      text: 'text-orange-700',
      bar: 'bg-orange-500',
      badge: 'bg-orange-100 text-orange-800'
    }
  };

  const scheme = colorSchemes[color] || colorSchemes.gray;

  return (
    <div className={`${scheme.bg} border ${scheme.border} rounded-lg p-4 transition-all hover:shadow-lg`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2">
          <span className="text-2xl">{emoji}</span>
          <h3 className={`font-bold ${scheme.text}`}>{title}</h3>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${scheme.badge}`}>
          {description}
        </span>
      </div>

      {/* Probability */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <span className="text-sm text-gray-600">Probability</span>
          <span className={`text-2xl font-bold ${scheme.text}`}>
            {(probability * 100).toFixed(0)}%
          </span>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div
            className={`${scheme.bar} h-full rounded-full transition-all duration-500`}
            style={{ width: `${probability * 100}%` }}
          />
        </div>
      </div>

      {/* Message */}
      <p className="text-xs text-gray-600 mb-3">
        {message}
      </p>

      {/* Statistics */}
      {stats && (
        <div className="border-t border-gray-200 pt-3 mt-3">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <p className="text-gray-500">Average</p>
              <p className={`font-semibold ${scheme.text}`}>
                {stats.mean.toFixed(1)}
              </p>
            </div>
            <div>
              <p className="text-gray-500">Range</p>
              <p className={`font-semibold ${scheme.text}`}>
                {stats.min.toFixed(1)} - {stats.max.toFixed(1)}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LikelihoodCard;