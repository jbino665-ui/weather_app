import React from 'react';

const Header = ({ darkMode, setDarkMode }) => {
  return (
    <header className="glass shadow-2xl border-b border-white/20">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="text-5xl animate-pulse-slow">🌍</div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                NASA Weather Intelligence
              </h1>
              <p className="text-sm text-gray-700 mt-1 font-medium">
                🛰️ Powered by 30+ years of NASA Earth observation data
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <a
              href="https://power.larc.nasa.gov/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all shadow-md hover:shadow-lg flex items-center font-medium text-sm hover-lift"
            >
              <span className="mr-2">📡</span>
              NASA POWER API
            </a>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;