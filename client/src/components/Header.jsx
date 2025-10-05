import React from 'react';

const Header = ({ darkMode, setDarkMode }) => {
  return (
    <header className="bg-gradient-to-b from-[#0a1628] to-[#132337] shadow-2xl border-b border-cyan-500/30">
      <div className="container mx-auto px-8 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {/* NASA Planet Logo */}
            <div className="relative w-14 h-14">
              <svg viewBox="0 0 64 64" className="w-full h-full">
                {/* Planet */}
                <circle cx="32" cy="32" r="24" fill="#06b6d4" opacity="0.8"/>
                <circle cx="32" cy="32" r="20" fill="#0891b2"/>
                {/* Ring */}
                <ellipse cx="32" cy="32" rx="36" ry="10" fill="none" stroke="#22d3ee" strokeWidth="3" opacity="0.9"/>
              </svg>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white tracking-wide">
                NASA Weather Intelligence
              </h1>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="w-10 h-10 rounded-full bg-gray-700/50 hover:bg-gray-600/50 transition-colors flex items-center justify-center">
              <svg className="w-6 h-6 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;