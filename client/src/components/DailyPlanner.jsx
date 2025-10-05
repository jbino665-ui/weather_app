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
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel - Map and Controls */}
        <div className="lg:col-span-2 space-y-6">
          {/* Map Selector */}
          <div className="bg-[#1a2942] rounded-2xl shadow-2xl p-6 border border-cyan-500/30">
            <div className="flex items-center space-x-3 mb-6">
              <svg className="w-6 h-6 text-cyan-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd"/>
              </svg>
              <svg className="w-6 h-6 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
              </svg>
              <span className="text-lg text-cyan-300 font-medium">Precipitation Probability</span>
            </div>
            <MapSelector onLocationSelect={handleLocationSelect} />
          </div>

          {/* Weekly Calendar */}
          {weeklyData && (
            <div className="bg-[#1a2942] rounded-2xl shadow-2xl p-6 fade-in border border-cyan-500/30">
              <h2 className="text-2xl font-bold mb-6 flex items-center text-white">
                <span className="mr-3 text-3xl">📊</span>
                7-Day Activity Plan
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
          {/* Plan Window Selector */}
          <div className="bg-[#1a2942] rounded-2xl shadow-2xl p-6 border border-cyan-500/30">
            <h2 className="text-xl font-bold text-white mb-6 text-center tracking-wide">
              SELECT PLAN WINDOW
            </h2>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">Start Date</label>
                <input
                  type="date"
                  value={startDate.toISOString().split('T')[0]}
                  onChange={handleDateChange}
                  min={new Date(1981, 0, 1).toISOString().split('T')[0]}
                  max={new Date(2030, 11, 31).toISOString().split('T')[0]}
                  className="w-full px-3 py-2 bg-[#0f1c2e] border border-gray-600 rounded-lg text-white focus:outline-none focus:border-cyan-400 transition-colors"
                />
                <p className="text-xs text-gray-400 mt-1">
                  {startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(startDate.getTime() + 6 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </p>
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-2">Duration</label>
                <div className="px-3 py-2 bg-[#0f1c2e] border border-gray-600 rounded-lg text-white font-semibold">
                  7 Days
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  {startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(startDate.getTime() + 6 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </p>
              </div>
            </div>
          </div>

          {/* Activity Filters */}
          <div className="bg-[#1a2942] rounded-2xl shadow-2xl p-6 border border-cyan-500/30">
            <h2 className="text-xl font-bold text-white mb-6 text-center tracking-wide">
              FILTER BY ACTIVITY
            </h2>
            
            <div className="flex flex-wrap gap-3">
              {preferences.length > 0 ? (
                preferences.map((pref) => (
                  <button
                    key={pref}
                    className="px-4 py-2 bg-cyan-400 text-gray-900 rounded-full text-sm font-semibold hover:bg-cyan-300 transition-colors"
                  >
                    {pref}
                  </button>
                ))
              ) : (
                <>
                  <button className="px-4 py-2 bg-cyan-400 text-gray-900 rounded-full text-sm font-semibold hover:bg-cyan-300 transition-colors">
                    Photography
                  </button>
                  <button className="px-4 py-2 bg-gray-600 text-gray-300 rounded-full text-sm font-semibold hover:bg-gray-500 transition-colors">
                    📷
                  </button>
                  <button className="px-4 py-2 bg-cyan-400 text-gray-900 rounded-full text-sm font-semibold hover:bg-cyan-300 transition-colors">
                    Hiking
                  </button>
                  <button className="px-4 py-2 bg-gray-600 text-gray-300 rounded-full text-sm font-semibold hover:bg-gray-500 transition-colors">
                    🥾
                  </button>
                </>
              )}
            </div>
            <div className="flex flex-wrap gap-3 mt-3">
              <button className="px-4 py-2 bg-gray-600 text-gray-300 rounded-full text-sm font-semibold hover:bg-gray-500 transition-colors">
                Camping
              </button>
              <button className="px-4 py-2 bg-gray-600 text-gray-300 rounded-full text-sm font-semibold hover:bg-gray-500 transition-colors">
                🏕️
              </button>
              <button
                onClick={() => setShowPreferences(true)}
                className="px-4 py-2 bg-gray-700 text-gray-200 rounded-full text-sm font-semibold hover:bg-gray-600 transition-colors border border-gray-500"
              >
                Add New +
              </button>
              <button className="px-4 py-2 bg-green-600 text-white rounded-full text-sm font-semibold hover:bg-green-500 transition-colors">
                +
              </button>
            </div>
          </div>

          {/* Advanced Thresholds */}
          <div className="bg-[#1a2942] rounded-2xl shadow-2xl p-6 border border-cyan-500/30">
            <h2 className="text-xl font-bold text-white mb-6 text-center tracking-wide">
              ADVANCED THRESHOLDS
            </h2>
            
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm text-gray-300 mb-2">
                  <span>Max Temp: 28°C</span>
                </div>
                <input type="range" min="0" max="50" defaultValue="28" className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer" />
              </div>
              
              <div>
                <div className="flex justify-between text-sm text-gray-300 mb-2">
                  <span>Min Wind: 5km/h</span>
                </div>
                <input type="range" min="0" max="100" defaultValue="5" className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer" />
              </div>
              
              <div>
                <div className="flex justify-between text-sm text-gray-300 mb-2">
                  <span>Precip. Chance: &lt; 20%</span>
                  <button className="text-gray-400 hover:text-gray-200">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd"/>
                    </svg>
                  </button>
                </div>
                <input type="range" min="0" max="100" defaultValue="20" className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer" />
              </div>
            </div>
          </div>

          {/* Get Plan Button */}
          <button
            onClick={handleGetPlan}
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
                LOADING...
              </span>
            ) : (
              'GET MY 7-DAY INTELLIGENCE PLAN'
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

          {/* Info Panel - Hidden in new design */}
          <div className="hidden">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
              <span className="mr-2 text-2xl">ℹ️</span>
              <span>How it works</span>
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

          {/* Activities Info - Hidden in new design */}
          <div className="hidden">
            <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
              <span className="mr-2 text-2xl">🎯</span>
              <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Available Activities
              </span>
            </h3>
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