import React, { useState } from 'react';
import UnifiedDashboard from './components/UnifiedDashboard';
import Header from './components/Header';
import SpaceBackground3D from './components/SpaceBackground3D';
import ChatAssistant from './components/ChatAssistant';

function App() {
  const [darkMode, setDarkMode] = useState(false);
  const [weatherContext, setWeatherContext] = useState(null);

  return (
    <div className={`min-h-screen bg-[#0a1628] ${darkMode ? 'dark' : ''} relative overflow-hidden`}>
      {/* 3D Space Background */}
      <SpaceBackground3D />
      
      {/* Main Content Wrapper */}
      <div className="relative z-10">
        <Header darkMode={darkMode} setDarkMode={setDarkMode} />
      
      {/* Navigation Bar */}
      <div className="bg-[#132337] shadow-lg sticky top-0 z-40 border-b border-gray-700/50">
        <div className="container mx-auto px-8">
          <div className="flex items-center justify-between py-5">
            <div className="flex items-center space-x-3">
              <span className="text-2xl">🌤️</span>
              <h2 className="text-xl font-bold text-white tracking-wide">
                Weather Intelligence Dashboard
              </h2>
            </div>
            <a
              href="https://power.larc.nasa.gov/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-2 font-semibold transition-all text-gray-400 hover:text-gray-200 border border-gray-600 rounded-lg hover:border-cyan-400"
            >
              <span className="text-sm tracking-wide">🛰️ NASA POWER API</span>
            </a>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="slide-up">
        <UnifiedDashboard />
      </div>
      </div>

      {/* AI Chat Assistant */}
      <ChatAssistant weatherContext={weatherContext} />
    </div>
  );
}

export default App;
