import React from 'react';
import LikelihoodCard from './LikelihoodCard';
import Charts from './Charts';
import TrendsSection from './TrendsSection';
import SafetyIndex from './SafetyIndex';
import RiskAlerts from './RiskAlerts';
import ActivityRecommendation from './ActivityRecommendation';

const Results = ({ data }) => {
  const { location, date, likelihoods, trends, metadata, isPrediction, predictions, type, disclaimer, safetyIndex, riskAlerts, activityRecommendation } = data;
  
  // Check if this is a prediction result
  const isMLPrediction = isPrediction || type === 'prediction';

  return (
    <div className="space-y-6">
      {/* Prediction Banner */}
      {isMLPrediction && (
        <div className="bg-gradient-to-r from-purple-100 via-pink-100 to-blue-100 p-4 rounded-lg border-2 border-purple-300 animate-pulse-slow">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🔮</span>
            <div>
              <p className="text-lg font-bold text-purple-900">ML Weather Prediction</p>
              <p className="text-sm text-purple-700">
                {metadata?.predictionMethod || 'SARIMA with Climate Trend Analysis'}
                {metadata?.overallConfidence && ` • Confidence: ${metadata.overallConfidence}%`}
              </p>
            </div>
          </div>
          {disclaimer && (
            <p className="text-xs text-purple-600 mt-2 italic">⚠️ {disclaimer}</p>
          )}
        </div>
      )}

      {/* Location and Date Info */}
      <div className={`bg-gradient-to-r ${isMLPrediction ? 'from-purple-50 to-pink-50' : 'from-blue-50 to-purple-50'} p-4 rounded-lg`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Location</p>
            <p className="text-lg font-bold text-gray-800">
              {location.city && location.country 
                ? `${location.city}, ${location.country}`
                : location.name || `${location.lat.toFixed(4)}°, ${location.lon.toFixed(4)}°`
              }
            </p>
            <p className="text-xs text-gray-500">
              {location.lat.toFixed(4)}°, {location.lon.toFixed(4)}°
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Date</p>
            <p className="text-lg font-bold text-gray-800">
              {date.monthName} {date.day}{date.year && `, ${date.year}`}
            </p>
            <p className="text-xs text-gray-500">
              {isMLPrediction 
                ? `${metadata?.yearsAhead ? `${metadata.yearsAhead} year${metadata.yearsAhead > 1 ? 's' : ''} ahead • ` : ''}Based on ${metadata?.basedOnYears || 'historical data'}`
                : `Based on ${metadata?.yearsAnalyzed || 'historical'} years of data`
              }
            </p>
          </div>
        </div>
      </div>

      {/* Activity Recommendation - Display first as main feature */}
      {activityRecommendation && (
        <ActivityRecommendation recommendation={activityRecommendation} />
      )}

      {/* Risk Alerts - Display if available */}
      {riskAlerts && riskAlerts.length > 0 && (
        <RiskAlerts alerts={riskAlerts} />
      )}

      {/* Safety Index - Display if available */}
      {safetyIndex && (
        <SafetyIndex safetyData={safetyIndex} />
      )}

      {/* ML Prediction Cards */}
      {isMLPrediction && predictions && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
            <span>🎯</span> Predicted Weather Parameters
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {predictions.temperature && (
              <div className="glass p-4 rounded-lg border-2 border-orange-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl">🌡️</span>
                  <span className="text-xs font-semibold text-orange-600">
                    {predictions.temperature.confidence}% confidence
                  </span>
                </div>
                <p className="text-sm text-gray-600">Temperature</p>
                <p className="text-3xl font-bold text-gray-800">
                  {predictions.temperature.predicted}°C
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Range: {predictions.temperature.range.min}°C - {predictions.temperature.range.max}°C
                </p>
                {predictions.temperature.trend && (
                  <p className="text-xs text-gray-600 mt-1">
                    Trend: {predictions.temperature.trend.direction} 
                    ({predictions.temperature.trend.slope > 0 ? '+' : ''}{predictions.temperature.trend.slope}°C/year)
                  </p>
                )}
              </div>
            )}
            
            {predictions.precipitation && (
              <div className="glass p-4 rounded-lg border-2 border-blue-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl">🌧️</span>
                  <span className="text-xs font-semibold text-blue-600">
                    {predictions.precipitation.confidence}% confidence
                  </span>
                </div>
                <p className="text-sm text-gray-600">Precipitation</p>
                <p className="text-3xl font-bold text-gray-800">
                  {predictions.precipitation.predicted} mm
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Range: {predictions.precipitation.range.min} - {predictions.precipitation.range.max} mm
                </p>
              </div>
            )}
            
            {predictions.windSpeed && (
              <div className="glass p-4 rounded-lg border-2 border-gray-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl">💨</span>
                  <span className="text-xs font-semibold text-gray-600">
                    {predictions.windSpeed.confidence}% confidence
                  </span>
                </div>
                <p className="text-sm text-gray-600">Wind Speed</p>
                <p className="text-3xl font-bold text-gray-800">
                  {predictions.windSpeed.predicted} m/s
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Range: {predictions.windSpeed.range.min} - {predictions.windSpeed.range.max} m/s
                </p>
              </div>
            )}
            
            {predictions.humidity && (
              <div className="glass p-4 rounded-lg border-2 border-cyan-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl">💧</span>
                  <span className="text-xs font-semibold text-cyan-600">
                    {predictions.humidity.confidence}% confidence
                  </span>
                </div>
                <p className="text-sm text-gray-600">Humidity</p>
                <p className="text-3xl font-bold text-gray-800">
                  {predictions.humidity.predicted}%
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Range: {predictions.humidity.range.min}% - {predictions.humidity.range.max}%
                </p>
              </div>
            )}
            
            {predictions.temperatureMax && (
              <div className="glass p-4 rounded-lg border-2 border-red-200">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl">🔥</span>
                  <span className="text-xs font-semibold text-red-600">
                    {predictions.temperatureMax.confidence}% confidence
                  </span>
                </div>
                <p className="text-sm text-gray-600">Max Temperature</p>
                <p className="text-3xl font-bold text-gray-800">
                  {predictions.temperatureMax.predicted}°C
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Range: {predictions.temperatureMax.range.min}°C - {predictions.temperatureMax.range.max}°C
                </p>
              </div>
            )}
            
            {predictions.temperatureMin && (
              <div className="glass p-4 rounded-lg border-2 border-blue-300">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-2xl">❄️</span>
                  <span className="text-xs font-semibold text-blue-600">
                    {predictions.temperatureMin.confidence}% confidence
                  </span>
                </div>
                <p className="text-sm text-gray-600">Min Temperature</p>
                <p className="text-3xl font-bold text-gray-800">
                  {predictions.temperatureMin.predicted}°C
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Range: {predictions.temperatureMin.range.min}°C - {predictions.temperatureMin.range.max}°C
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Likelihood Cards (for historical data) */}
      {!isMLPrediction && likelihoods && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <LikelihoodCard
            title="Very Hot"
            emoji="🌡️"
            likelihood={likelihoods.veryHot}
            color="red"
          />
          <LikelihoodCard
            title="Very Cold"
            emoji="❄️"
            likelihood={likelihoods.veryCold}
            color="blue"
          />
          <LikelihoodCard
            title="Very Wet"
            emoji="🌧️"
            likelihood={likelihoods.veryWet}
            color="cyan"
          />
          <LikelihoodCard
            title="Very Windy"
            emoji="💨"
            likelihood={likelihoods.veryWindy}
            color="gray"
          />
          <LikelihoodCard
            title="Very Uncomfortable"
            emoji="🥵"
            likelihood={likelihoods.veryUncomfortable}
            color="orange"
          />
        </div>
      )}

      {/* Charts */}
      <Charts data={data} />

      {/* Trends */}
      {trends && (trends.temperature || trends.precipitation || trends.wind) && (
        <TrendsSection trends={trends} />
      )}

      {/* Data Source Info */}
      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
        <p className="text-xs text-gray-600">
          <strong>Data Source:</strong> {metadata?.dataSource || 'NASA POWER Project'}
          <br />
          <strong>Generated:</strong> {new Date(metadata?.generatedAt || new Date()).toLocaleString()}
          <br />
          {isMLPrediction ? (
            <>
              <strong>Based on:</strong> {metadata?.basedOnYears || 'Historical data'}
              <br />
              <strong>Prediction Method:</strong> {metadata?.predictionMethod || 'SARIMA with Climate Trend Analysis'}
              <br />
              <strong>Years Ahead:</strong> {metadata?.yearsAhead || 'N/A'}
            </>
          ) : (
            <>
              <strong>Years Analyzed:</strong> {metadata?.yearsAnalyzed || 0} years of historical data
            </>
          )}
        </p>
      </div>
    </div>
  );
};

export default Results;
