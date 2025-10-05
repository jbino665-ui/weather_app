import React, { useState, useEffect } from 'react';
import MapSelector from './MapSelector';
import DateSelector from './DateSelector';
import Results from './Results';
import ExportButtons from './ExportButtons';
import ActivityPreferences from './ActivityPreferences';
import WeeklyCalendar from './WeeklyCalendar';
import { fetchWeatherLikelihood, predictWeather, fetchWeeklyForecast } from '../services/api';

const UnifiedDashboard = () => {
  // Shared state
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);

  // Weather Analysis state
  const [date, setDate] = useState({ 
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1, 
    day: new Date().getDate() 
  });
  const [loadingAnalysis, setLoadingAnalysis] = useState(false);
  const [results, setResults] = useState(null);

  // Daily Planner state
  const [preferences, setPreferences] = useState([]);
  const [startDate, setStartDate] = useState(new Date());
  const [weeklyData, setWeeklyData] = useState(null);
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [showPreferences, setShowPreferences] = useState(false);

  // Load preferences from localStorage
  useEffect(() => {
    const savedPreferences = localStorage.getItem('activityPreferences');
    if (savedPreferences) {
      setPreferences(JSON.parse(savedPreferences));
    }
  }, []);

  const handleLocationSelect = (lat, lon) => {
    setLocation({ lat, lon });
    setError(null);
  };

  const handleDateSelect = (year, month, day) => {
    setDate({ year, month, day });
    setError(null);
  };

  const handlePreferencesUpdate = (newPreferences) => {
    setPreferences(newPreferences);
    localStorage.setItem('activityPreferences', JSON.stringify(newPreferences));
    setShowPreferences(false);
  };

  const handleDateChange = (e) => {
    setStartDate(new Date(e.target.value));
  };

  // Weather Analysis Handler
  const handleAnalyze = async () => {
    if (!location) {
      setError('Please select a location on the map');
      return;
    }

    setLoadingAnalysis(true);
    setError(null);
    setResults(null);

    try {
      const currentYear = new Date().getFullYear();
      let data;
      
      if (date.year > currentYear) {
        console.log(`🔮 Predicting weather for future year: ${date.year}`);
        data = await predictWeather(
          location.lat,
          location.lon,
          date.month,
          date.day,
          date.year
        );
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
      setError('Failed to fetch weather data. Please try again.');
    } finally {
      setLoadingAnalysis(false);
    }
  };

  // Daily Planner Handler
  const handleGetPlan = async () => {
    // STRICT VALIDATION: Ensure location is selected
    if (!location) {
      setError('Please select a location on the map');
      return;
    }

    // STRICT VALIDATION: Ensure coordinates are valid numbers
    if (typeof location.lat !== 'number' || typeof location.lon !== 'number') {
      setError('Invalid location coordinates. Please select a location again.');
      console.error('❌ Invalid location type:', location);
      return;
    }

    // STRICT VALIDATION: Ensure coordinates are within valid ranges
    if (location.lat < -90 || location.lat > 90) {
      setError('Invalid latitude. Must be between -90 and 90.');
      console.error('❌ Invalid latitude:', location.lat);
      return;
    }

    if (location.lon < -180 || location.lon > 180) {
      setError('Invalid longitude. Must be between -180 and 180.');
      console.error('❌ Invalid longitude:', location.lon);
      return;
    }

    console.log('🚀 GET 7-DAY PLAN CLICKED');
    console.log('📍 Location:', location);
    console.log('📍 Validated Coordinates:', { lat: location.lat, lon: location.lon });
    console.log('📅 Start Date:', startDate);
    console.log('🎯 Preferences:', preferences);

    setLoadingPlan(true);
    setError(null);
    setWeeklyData(null);

    try {
      // ENFORCE: Pass validated coordinates explicitly
      const data = await fetchWeeklyForecast(location.lat, location.lon, startDate);
      console.log('✅ Weekly Forecast Data Received:', data);
      console.log('📊 Number of days:', data?.days?.length);
      console.log('🌡️ Sample day data:', data?.days?.[0]);
      
      // VALIDATION: Ensure we received valid data
      if (!data || !data.days || data.days.length === 0) {
        throw new Error('No forecast data received from server');
      }
      
      setWeeklyData(data);
    } catch (err) {
      console.error('❌ Error fetching weekly forecast:', err);
      setError('Failed to fetch weekly forecast. Please try again.');
    } finally {
      setLoadingPlan(false);
    }
  };

  return (
    <div className="container mx-auto px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel - Map and Results */}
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

          {/* Weather Analysis Results */}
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

          {/* Weekly Calendar */}
          {weeklyData && (
            <div className="bg-[#1a2942] rounded-2xl shadow-2xl p-6 fade-in border border-cyan-500/30">
              <h2 className="text-2xl font-bold mb-6 flex items-center text-white">
                <span className="mr-3 text-3xl">📅</span>
                7-Day Activity Plan
              </h2>
              <WeeklyCalendar 
                weeklyData={weeklyData} 
                preferences={preferences}
              />
            </div>
          )}
        </div>

        {/* Right Panel - Controls */}
        <div className="space-y-6">
          {/* Section Tabs */}
          <div className="bg-[#1a2942] rounded-2xl shadow-2xl p-2 border border-cyan-500/30">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  setResults(null);
                  setWeeklyData(null);
                }}
                className="px-4 py-3 rounded-lg font-semibold text-sm transition-all bg-cyan-500/20 text-cyan-300 border border-cyan-500/50"
              >
                📊 Weather Analysis
              </button>
              <button
                onClick={() => {
                  setResults(null);
                  setWeeklyData(null);
                }}
                className="px-4 py-3 rounded-lg font-semibold text-sm transition-all bg-purple-500/20 text-purple-300 border border-purple-500/50"
              >
                📅 Plan My Day
              </button>
            </div>
          </div>

          {/* Weather Analysis Section */}
          <div className="bg-[#1a2942] rounded-2xl shadow-2xl p-6 border border-cyan-500/30">
            <h2 className="text-xl font-bold text-white mb-6 text-center tracking-wide flex items-center justify-center">
              <span className="mr-2">📊</span>
              WEATHER ANALYSIS
            </h2>
            <DateSelector onDateSelect={handleDateSelect} initialDate={date} />
            
            <button
              onClick={handleAnalyze}
              disabled={!location || loadingAnalysis}
              className={`w-full mt-6 py-4 px-6 rounded-xl font-bold text-lg transition-all ${
                !location || loadingAnalysis
                  ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:from-cyan-600 hover:to-blue-700 shadow-xl hover:shadow-2xl transform hover:scale-105'
              }`}
            >
              {loadingAnalysis ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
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
                'ANALYZE WEATHER'
              )}
            </button>
          </div>

          {/* Daily Planner Section */}
          <div className="bg-[#1a2942] rounded-2xl shadow-2xl p-6 border border-purple-500/30">
            <h2 className="text-xl font-bold text-white mb-6 text-center tracking-wide flex items-center justify-center">
              <span className="mr-2">📅</span>
              PLAN MY DAY
            </h2>
            
            {/* Date Range Selector */}
            <div className="mb-6">
              <label className="block text-sm text-gray-300 mb-2">Start Date</label>
              <input
                type="date"
                value={startDate.toISOString().split('T')[0]}
                onChange={handleDateChange}
                min={new Date(1981, 0, 1).toISOString().split('T')[0]}
                max={new Date(2030, 11, 31).toISOString().split('T')[0]}
                className="w-full px-3 py-2 bg-[#0f1c2e] border border-gray-600 rounded-lg text-white focus:outline-none focus:border-purple-400 transition-colors"
              />
              <p className="text-xs text-gray-400 mt-2">
                📆 {startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(startDate.getTime() + 6 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} (7 days)
              </p>
            </div>

            {/* Activity Filters */}
            <div className="mb-6">
              <label className="block text-sm text-gray-300 mb-3">Activity Preferences</label>
              <div className="flex flex-wrap gap-2">
                {preferences.length > 0 ? (
                  preferences.map((pref) => (
                    <button
                      key={pref}
                      className="px-3 py-1.5 bg-purple-500 text-white rounded-full text-xs font-semibold hover:bg-purple-400 transition-colors"
                    >
                      {pref}
                    </button>
                  ))
                ) : (
                  <>
                    <button className="px-3 py-1.5 bg-purple-500 text-white rounded-full text-xs font-semibold">
                      📷 Photography
                    </button>
                    <button className="px-3 py-1.5 bg-purple-500 text-white rounded-full text-xs font-semibold">
                      🥾 Hiking
                    </button>
                  </>
                )}
                <button
                  onClick={() => setShowPreferences(true)}
                  className="px-3 py-1.5 bg-gray-700 text-gray-200 rounded-full text-xs font-semibold hover:bg-gray-600 transition-colors border border-gray-500"
                >
                  + Add
                </button>
              </div>
            </div>

            <button
              onClick={handleGetPlan}
              disabled={!location || loadingPlan}
              className={`w-full py-4 px-6 rounded-xl font-bold text-lg transition-all ${
                !location || loadingPlan
                  ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-purple-500 to-pink-600 text-white hover:from-purple-600 hover:to-pink-700 shadow-xl hover:shadow-2xl transform hover:scale-105'
              }`}
            >
              {loadingPlan ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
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
                  LOADING...
                </span>
              ) : (
                'GET 7-DAY PLAN'
              )}
            </button>
          </div>

          {/* Error Display */}
          {error && (
            <div className="p-4 bg-red-900/50 border border-red-500 rounded-xl slide-up">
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
                <span>Choose analysis type: single day or 7-day plan</span>
              </li>
              <li className="flex items-start p-2 rounded-lg hover:bg-gray-700/50 transition-colors">
                <span className="mr-3 text-xl">3️⃣</span>
                <span>Set your preferences and date range</span>
              </li>
              <li className="flex items-start p-2 rounded-lg hover:bg-gray-700/50 transition-colors">
                <span className="mr-3 text-xl">4️⃣</span>
                <span>Click analyze or get plan to see results</span>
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

      {/* Preferences Modal */}
      {showPreferences && (
        <ActivityPreferences
          currentPreferences={preferences}
          onSave={handlePreferencesUpdate}
          onClose={() => setShowPreferences(false)}
        />
      )}
    </div>
  );
};

export default UnifiedDashboard;