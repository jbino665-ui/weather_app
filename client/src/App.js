import React, { useState } from 'react';
import Dashboard from './components/Dashboard';
import DailyPlanner from './components/DailyPlanner';
import Header from './components/Header';

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [currentView, setCurrentView] = useState('dashboard'); // 'dashboard' or 'planner'

  return (
    <div className={`min-h-screen ${darkMode ? 'dark' : ''}`}>
      <Header darkMode={darkMode} setDarkMode={setDarkMode} />
      
      {/* Navigation Tabs */}
      <div className="glass shadow-lg sticky top-0 z-40 border-b border-white/20">
        <div className="container mx-auto px-4">
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentView('dashboard')}
              className={`px-8 py-4 font-bold transition-all relative group ${
                currentView === 'dashboard'
                  ? 'text-blue-600 bg-gradient-to-br from-blue-50 to-blue-100'
                  : 'text-gray-700 hover:text-blue-600 hover:bg-white/50'
              }`}
            >
              <span className="mr-2 text-xl">🌤️</span>
              <span className="text-base">Weather Analysis</span>
              {currentView === 'dashboard' && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-blue-600 rounded-t-full"></div>
              )}
            </button>
            <button
              onClick={() => setCurrentView('planner')}
              className={`px-8 py-4 font-bold transition-all relative group ${
                currentView === 'planner'
                  ? 'text-purple-600 bg-gradient-to-br from-purple-50 to-pink-100'
                  : 'text-gray-700 hover:text-purple-600 hover:bg-white/50'
              }`}
            >
              <span className="mr-2 text-xl">📅</span>
              <span className="text-base">Plan My Day</span>
              {currentView === 'planner' && (
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-t-full"></div>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="slide-up">
        {currentView === 'dashboard' ? <Dashboard /> : <DailyPlanner />}
      </div>
    </div>
  );
}

export default App;
