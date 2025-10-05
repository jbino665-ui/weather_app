import React, { useState } from 'react';
import { ACTIVITIES } from '../utils/activitySuggestions';

const ActivityPreferences = ({ currentPreferences, onSave, onClose }) => {
  const [selected, setSelected] = useState(currentPreferences || []);

  const toggleActivity = (activityKey) => {
    if (selected.includes(activityKey)) {
      setSelected(selected.filter(key => key !== activityKey));
    } else {
      setSelected([...selected, activityKey]);
    }
  };

  const handleSave = () => {
    onSave(selected);
  };

  const handleSelectAll = () => {
    setSelected(Object.keys(ACTIVITIES));
  };

  const handleClearAll = () => {
    setSelected([]);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4">
      <div className="bg-[#1a2942] rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-cyan-500/30">
        {/* Header */}
        <div className="sticky top-0 bg-gradient-to-r from-cyan-600 to-blue-600 text-white p-6 rounded-t-2xl">
          <h2 className="text-2xl font-bold flex items-center">
            <span className="mr-3">⚙️</span>
            Activity Preferences
          </h2>
          <p className="text-sm opacity-90 mt-2">
            Select activities you enjoy to get personalized recommendations
          </p>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Quick Actions */}
          <div className="flex gap-3 mb-6">
            <button
              onClick={handleSelectAll}
              className="px-4 py-2 bg-cyan-500 text-white rounded-lg hover:bg-cyan-600 transition-colors text-sm font-medium"
            >
              Select All
            </button>
            <button
              onClick={handleClearAll}
              className="px-4 py-2 bg-gray-600 text-gray-200 rounded-lg hover:bg-gray-700 transition-colors text-sm font-medium"
            >
              Clear All
            </button>
            <div className="ml-auto text-sm text-gray-300 flex items-center">
              <span className="font-semibold">{selected.length}</span>
              <span className="ml-1">selected</span>
            </div>
          </div>

          {/* Activity Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Object.entries(ACTIVITIES).map(([key, activity]) => {
              const isSelected = selected.includes(key);
              return (
                <button
                  key={key}
                  onClick={() => toggleActivity(key)}
                  className={`p-4 rounded-lg border-2 transition-all text-left ${
                    isSelected
                      ? 'border-cyan-400 bg-cyan-900/30 shadow-md'
                      : 'border-gray-600 bg-gray-800/50 hover:border-cyan-500 hover:bg-cyan-900/20'
                  }`}
                >
                  <div className="flex items-center">
                    <span className="text-3xl mr-3">{activity.icon}</span>
                    <div className="flex-1">
                      <h3 className="font-semibold text-white">{activity.name}</h3>
                      <p className="text-xs text-gray-400 capitalize">{activity.category}</p>
                    </div>
                    {isSelected && (
                      <svg
                        className="w-6 h-6 text-cyan-400"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Info Message */}
          {selected.length === 0 && (
            <div className="mt-6 p-4 bg-yellow-900/30 border border-yellow-600 rounded-lg">
              <p className="text-sm text-yellow-200 flex items-center">
                <span className="mr-2">💡</span>
                Select at least one activity to get personalized recommendations, or leave empty to see all activities.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-[#0f1c2e] p-6 rounded-b-2xl border-t border-gray-700 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 px-6 bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600 transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-3 px-6 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-lg hover:from-cyan-600 hover:to-blue-600 transition-all font-medium shadow-lg"
          >
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
};

export default ActivityPreferences;