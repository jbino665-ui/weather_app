import React, { useState, useEffect } from 'react';
import MapSelector from './MapSelector';
import ActivityPreferences from './ActivityPreferences';
import WeeklyCalendar from './WeeklyCalendar';
import { fetchWeeklyForecast } from '../services/api';

const DailyPlanner = () => {
  const [location, setLocation] = useState(null);
  const [preferences, setPreferences] = useState([]);
  const [startDate, setStartDate] = useState(new Date());
  const [weeklyData, setWeeklyData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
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

  const handlePreferencesUpdate = (newPreferences) => {
    setPreferences(newPreferences);
    localStorage.setItem('activityPreferences', JSON.stringify(newPreferences));
    setShowPreferences(false);
  };

  const handleDateChange = (e) => {
    setStartDate(new Date(e.target.value));
  };

  const handleGetPlan = async () => {
    if (!location) {
      setError('Please select a location on the map');
      return;
    }

    setLoading(true);
    setError(null);
    setWeeklyData(null);

    try {
      const data = await fetchWeeklyForecast(location.lat, location.lon, startDate);
      setWeeklyData(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch weekly forecast');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header Section */}
      <div className="glass rounded-2xl shadow-2xl p-8 mb-8 border border-white/30 hover-lift animate-gradient bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500">
        <h1 className="text-4xl font-bold mb-3 flex items-center text-white">
          <span className="mr-3 text-5xl">📅</span>
          Plan My Day
        </h1>
        <p className="text-lg text-white/95 font-medium">
          ✨ Get personalized activity recommendations based on 7-day weather forecasts
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel - Map and Controls */}
        <div className="lg:col-span-2 space-y-6">
          {/* Map Selector */}
          <div className="glass rounded-2xl shadow-2xl p-6 hover-lift border border-white/30">
            <h2 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
              <span className="mr-3 text-3xl">📍</span>
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Select Location
              </span>
            </h2>
            <p className="text-sm text-gray-700 mb-4 font-medium">
              🗺️ Click on the map to select your location for activity planning
            </p>
            <MapSelector onLocationSelect={handleLocationSelect} />
            {location && (
              <div className="mt-4 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border-2 border-purple-200 slide-up">
                <p className="text-sm text-gray-800 font-semibold">
                  <span className="text-purple-600">✓ Selected:</span> {location.lat.toFixed(4)}°, {location.lon.toFixed(4)}°
                </p>
              </div>
            )}
          </div>

          {/* Weekly Calendar */}
          {weeklyData && (
            <div className="glass rounded-2xl shadow-2xl p-6 fade-in border border-white/30">
              <h2 className="text-2xl font-bold mb-6 flex items-center">
                <span className="mr-3 text-3xl">📊</span>
                <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  7-Day Activity Plan
                </span>
              </h2>
              <WeeklyCalendar 
                weeklyData={weeklyData} 
                preferences={preferences}
              />
            </div>
          )}
        </div>

        {/* Right Panel - Preferences and Actions */}
        <div className="space-y-6">
          {/* Start Date Selector */}
          <div className="glass rounded-2xl shadow-2xl p-6 hover-lift border border-white/30">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <span className="mr-2 text-2xl">📅</span>
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Select Start Date
              </span>
            </h2>
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-gray-700">
                Choose the first day of your 7-day plan
              </label>
              <input
                type="date"
                value={startDate.toISOString().split('T')[0]}
                onChange={handleDateChange}
                min={new Date(1981, 0, 1).toISOString().split('T')[0]}
                max={new Date(2030, 11, 31).toISOString().split('T')[0]}
                className="w-full px-4 py-3 border-2 border-purple-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-white font-semibold text-gray-800 hover:border-purple-400 transition-colors"
              />
              <div className="p-3 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200">
                <p className="text-sm text-gray-700 font-medium">
                  📊 Planning for: <span className="font-bold text-purple-700">
                    {startDate.toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </span>
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  7-day forecast will start from this date
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setStartDate(new Date())}
                  className="flex-1 py-2 px-3 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 rounded-lg hover:from-purple-200 hover:to-pink-200 transition-all text-sm font-bold border border-purple-200"
                >
                  📅 Today
                </button>
                <button
                  onClick={() => {
                    const tomorrow = new Date();
                    tomorrow.setDate(tomorrow.getDate() + 1);
                    setStartDate(tomorrow);
                  }}
                  className="flex-1 py-2 px-3 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 rounded-lg hover:from-purple-200 hover:to-pink-200 transition-all text-sm font-bold border border-purple-200"
                >
                  ➡️ Tomorrow
                </button>
              </div>
            </div>
          </div>

          {/* Preferences Card */}
          <div className="glass rounded-2xl shadow-2xl p-6 hover-lift border border-white/30">
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <span className="mr-2 text-2xl">⚙️</span>
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Activity Preferences
              </span>
            </h2>
            
            {preferences.length > 0 ? (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {preferences.map((pref) => (
                    <span
                      key={pref}
                      className="px-4 py-2 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 rounded-full text-sm font-bold border-2 border-purple-200 hover-lift"
                    >
                      {pref}
                    </span>
                  ))}
                </div>
                <button
                  onClick={() => setShowPreferences(true)}
                  className="w-full py-3 px-4 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 rounded-xl hover:from-gray-200 hover:to-gray-300 transition-all text-sm font-bold shadow-md hover:shadow-lg"
                >
                  ✏️ Edit Preferences
                </button>
              </div>
            ) : (
              <div>
                <p className="text-sm text-gray-700 mb-3 font-medium">
                  ✨ Set your favorite activities to get personalized recommendations
                </p>
                <button
                  onClick={() => setShowPreferences(true)}
                  className="w-full py-3 px-4 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all font-bold shadow-lg hover:shadow-xl hover-lift"
                >
                  🎯 Set Preferences
                </button>
              </div>
            )}
          </div>

          {/* Get Plan Button */}
          <div className="glass rounded-2xl shadow-2xl p-6 border border-white/30">
            <button
              onClick={handleGetPlan}
              disabled={!location || loading}
              className={`w-full py-5 px-6 rounded-xl font-bold text-lg transition-all ${
                !location || loading
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 text-white hover:from-purple-600 hover:via-pink-600 hover:to-purple-600 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 animate-gradient'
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
                  Loading Your Plan...
                </span>
              ) : (
                <span className="flex items-center justify-center">
                  <span className="mr-2 text-xl">🎯</span>
                  Get My 7-Day Plan
                </span>
              )}
            </button>

            {error && (
              <div className="mt-4 p-4 bg-red-50 border-2 border-red-300 rounded-xl slide-up">
                <p className="text-sm text-red-700 flex items-center font-semibold">
                  <span className="mr-2 text-lg">⚠️</span>
                  {error}
                </p>
              </div>
            )}
          </div>

          {/* Info Panel */}
          <div className="glass rounded-2xl shadow-2xl p-6 border border-white/30 hover-lift">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
              <span className="mr-2 text-2xl">ℹ️</span>
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                How it works
              </span>
            </h3>
            <ul className="space-y-3 text-sm text-gray-700 font-medium">
              <li className="flex items-start p-2 rounded-lg hover:bg-white/50 transition-colors">
                <span className="mr-3 text-xl">1️⃣</span>
                <span>Select your location on the map</span>
              </li>
              <li className="flex items-start p-2 rounded-lg hover:bg-white/50 transition-colors">
                <span className="mr-3 text-xl">2️⃣</span>
                <span>Set your activity preferences (optional)</span>
              </li>
              <li className="flex items-start p-2 rounded-lg hover:bg-white/50 transition-colors">
                <span className="mr-3 text-xl">3️⃣</span>
                <span>Click "Get My 7-Day Plan"</span>
              </li>
              <li className="flex items-start p-2 rounded-lg hover:bg-white/50 transition-colors">
                <span className="mr-3 text-xl">4️⃣</span>
                <span>View personalized recommendations for each day</span>
              </li>
            </ul>
          </div>

          {/* Activities Info */}
          <div className="glass rounded-2xl shadow-2xl p-6 border border-white/30 hover-lift">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
              <span className="mr-2 text-2xl">🎯</span>
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Available Activities
              </span>
            </h3>
            <div className="grid grid-cols-2 gap-2 text-sm font-medium">
              <div className="p-3 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg hover-lift border border-blue-200">🥾 Hiking</div>
              <div className="p-3 bg-gradient-to-br from-green-50 to-green-100 rounded-lg hover-lift border border-green-200">🏃 Running</div>
              <div className="p-3 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg hover-lift border border-yellow-200">🚴 Cycling</div>
              <div className="p-3 bg-gradient-to-br from-pink-50 to-pink-100 rounded-lg hover-lift border border-pink-200">🧺 Picnic</div>
              <div className="p-3 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg hover-lift border border-purple-200">⚽ Sports</div>
              <div className="p-3 bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-lg hover-lift border border-indigo-200">📷 Photography</div>
              <div className="p-3 bg-gradient-to-br from-cyan-50 to-cyan-100 rounded-lg hover-lift border border-cyan-200">🏖️ Beach</div>
              <div className="p-3 bg-gradient-to-br from-teal-50 to-teal-100 rounded-lg hover-lift border border-teal-200">🎣 Fishing</div>
              <div className="p-3 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg hover-lift border border-orange-200">⛺ Camping</div>
              <div className="p-3 bg-gradient-to-br from-violet-50 to-violet-100 rounded-lg hover-lift border border-violet-200">🌟 Stargazing</div>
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

export default DailyPlanner;