import React, { useState } from 'react';
import MapSelector from './MapSelector';
import DateSelector from './DateSelector';
import Results from './Results';
import ExportButtons from './ExportButtons';
import { fetchWeatherLikelihood, predictWeather } from '../services/api';

const Dashboard = () => {
  const [location, setLocation] = useState(null);
  const [date, setDate] = useState({ 
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1, 
    day: new Date().getDate() 
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState(null);

  const handleLocationSelect = (lat, lon) => {
    setLocation({ lat, lon });
    setError(null);
  };

  const handleDateSelect = (year, month, day) => {
    setDate({ year, month, day });
    setError(null);
  };

  const handleAnalyze = async () => {
    if (!location) {
      setError('Please select a location on the map');
      return;
    }

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const currentYear = new Date().getFullYear();
      let data;
      
      // Use prediction API for future years, historical API for past/current years
      if (date.year > currentYear) {
        console.log(`🔮 Predicting weather for future year: ${date.year}`);
        data = await predictWeather(
          location.lat,
          location.lon,
          date.month,
          date.day,
          date.year
        );
        // Add flag to indicate this is a prediction
        data.isPrediction = true;
      } else {
        console.log(`📊 Fetching historical data for year: ${date.year}`);
        data = await fetchWeatherLikelihood(
          location.lat,
          location.lon,
          date.month,
          date.day,
          date.year
        );
        data.isPrediction = false;
      }
      
      setResults(data);
    } catch (err) {
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel - Map and Date Selection */}
        <div className="lg:col-span-2 space-y-6">
          {/* Map Selector */}
          <div className="bg-[#1a2942] rounded-2xl shadow-2xl p-6 border border-cyan-500/30">
            <div className="flex items-center space-x-3 mb-6">
              <svg className="w-6 h-6 text-cyan-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/>
              </svg>
              <span className="text-lg text-cyan-300 font-medium">Select Location</span>
            </div>
            <MapSelector onLocationSelect={handleLocationSelect} />
            {location && (
              <div className="mt-4 p-4 bg-cyan-900/30 rounded-xl border border-cyan-500/50 slide-up">
                <p className="text-sm text-cyan-100 font-semibold">
                  <span className="text-cyan-400">✓ Selected:</span> {location.lat.toFixed(4)}°, {location.lon.toFixed(4)}°
                </p>
              </div>
            )}
          </div>

          {/* Results */}
          {results && (
            <div className="bg-[#1a2942] rounded-2xl shadow-2xl p-6 fade-in border border-cyan-500/30">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold flex items-center text-white">
                  <span className="mr-3 text-3xl">📊</span>
                  Weather Likelihood Results
                </h2>
                <ExportButtons data={results} />
              </div>
              <Results data={results} />
            </div>
          )}
        </div>

        {/* Right Panel - Date Selection and Controls */}
        <div className="space-y-6">
          {/* Date Selector */}
          <div className="bg-[#1a2942] rounded-2xl shadow-2xl p-6 border border-cyan-500/30">
            <h2 className="text-xl font-bold text-white mb-6 text-center tracking-wide">
              SELECT DATE
            </h2>
            <DateSelector onDateSelect={handleDateSelect} initialDate={date} />
          </div>

          {/* Analyze Button */}
          <button
            onClick={handleAnalyze}
            disabled={!location || loading}
            className={`w-full py-6 px-6 rounded-xl font-bold text-xl transition-all ${
              !location || loading
                ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-orange-500 to-orange-600 text-white hover:from-orange-600 hover:to-orange-700 shadow-xl hover:shadow-2xl transform hover:scale-105'
            }`}
          >
            {loading ? (
              <span className="flex items-center justify-center">
                <svg className="animate-spin h-6 w-6 mr-3" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                ANALYZING...
              </span>
            ) : (
              'ANALYZE WEATHER LIKELIHOOD'
            )}
          </button>

          {error && (
            <div className="mt-4 p-4 bg-red-900/50 border border-red-500 rounded-xl slide-up">
              <p className="text-sm text-red-200 flex items-center font-semibold">
                <span className="mr-2 text-lg">⚠️</span>
                {error}
              </p>
            </div>
          )}

          {/* Info Panel */}
          <div className="glass rounded-2xl shadow-2xl p-6 border border-white/30 hover-lift">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
              <span className="mr-2 text-2xl">ℹ️</span>
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                How it works
              </span>
            </h3>
            <ul className="space-y-3 text-sm text-gray-700 font-medium">
              <li className="flex items-start p-2 rounded-lg hover:bg-gray-700/50 transition-colors">
                <span className="mr-3 text-xl">1️⃣</span>
                <span>Select a location by clicking on the map</span>
              </li>
              <li className="flex items-start p-2 rounded-lg hover:bg-gray-700/50 transition-colors">
                <span className="mr-3 text-xl">2️⃣</span>
                <span>Choose a day of the year (month + date)</span>
              </li>
              <li className="flex items-start p-2 rounded-lg hover:bg-gray-700/50 transition-colors">
                <span className="mr-3 text-xl">3️⃣</span>
                <span>Click "Analyze" to see historical weather patterns</span>
              </li>
              <li className="flex items-start p-2 rounded-lg hover:bg-gray-700/50 transition-colors">
                <span className="mr-3 text-xl">4️⃣</span>
                <span>View probabilities and export results</span>
              </li>
            </ul>
            
            <div className="mt-5 pt-5 border-t-2 border-gray-200">
              <p className="text-xs text-gray-700 leading-relaxed font-medium">
                <strong className="text-blue-600">📡 Data Source:</strong> NASA POWER Project
                <br />
                <strong className="text-purple-600">📊 Coverage:</strong> 30+ years of historical data
                <br />
                <strong className="text-pink-600">🌐 Resolution:</strong> 0.5° x 0.5° grid
              </p>
            </div>
          </div>

          {/* Use Cases */}
          <div className="glass rounded-2xl shadow-2xl p-6 border border-white/30 hover-lift">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
              <span className="mr-2 text-2xl">💡</span>
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Use Cases
              </span>
            </h3>
            <div className="space-y-3 text-sm">
              <div className="p-4 bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl border-2 border-yellow-200 hover-lift">
                <p className="font-bold text-gray-800 flex items-center">
                  <span className="mr-2 text-xl">🏖️</span>
                  Vacation Planning
                </p>
                <p className="text-gray-700 text-xs mt-2 font-medium">
                  Plan trips months in advance with confidence
                </p>
              </div>
              <div className="p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border-2 border-green-200 hover-lift">
                <p className="font-bold text-gray-800 flex items-center">
                  <span className="mr-2 text-xl">🥾</span>
                  Hiking & Outdoor
                </p>
                <p className="text-gray-700 text-xs mt-2 font-medium">
                  Check trail conditions for specific dates
                </p>
              </div>
              <div className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl border-2 border-blue-200 hover-lift">
                <p className="font-bold text-gray-800 flex items-center">
                  <span className="mr-2 text-xl">🎣</span>
                  Fishing & Boating
                </p>
                <p className="text-gray-700 text-xs mt-2 font-medium">
                  Analyze wind and weather patterns
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;