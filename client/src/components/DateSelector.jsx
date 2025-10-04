import React, { useState, useEffect } from 'react';

const DateSelector = ({ onDateSelect, initialDate }) => {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(initialDate?.year || currentYear);
  const [month, setMonth] = useState(initialDate?.month || new Date().getMonth() + 1);
  const [day, setDay] = useState(initialDate?.day || new Date().getDate());

  const months = [
    { value: 1, name: 'January', days: 31 },
    { value: 2, name: 'February', days: 29 }, // Leap year max
    { value: 3, name: 'March', days: 31 },
    { value: 4, name: 'April', days: 30 },
    { value: 5, name: 'May', days: 31 },
    { value: 6, name: 'June', days: 30 },
    { value: 7, name: 'July', days: 31 },
    { value: 8, name: 'August', days: 31 },
    { value: 9, name: 'September', days: 30 },
    { value: 10, name: 'October', days: 31 },
    { value: 11, name: 'November', days: 30 },
    { value: 12, name: 'December', days: 31 },
  ];

  // Generate year options (NASA POWER data from 1981 to present + 10 years future predictions)
  const generateYearOptions = () => {
    const years = [];
    const maxYear = currentYear + 10; // Allow predictions up to 10 years ahead
    for (let y = 1981; y <= maxYear; y++) {
      years.push(y);
    }
    return years.reverse(); // Most recent first
  };

  const selectedMonth = months.find(m => m.value === month);
  
  // Check if selected year is a leap year
  const isLeapYear = (year) => {
    return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
  };
  
  // Adjust February days based on leap year
  const maxDays = selectedMonth?.value === 2 
    ? (isLeapYear(year) ? 29 : 28)
    : (selectedMonth?.days || 31);

  useEffect(() => {
    // Adjust day if it exceeds the max days in the selected month
    if (day > maxDays) {
      setDay(maxDays);
      onDateSelect(year, month, maxDays);
    } else {
      onDateSelect(year, month, day);
    }
  }, [year, month, day, maxDays, onDateSelect]);

  const handleYearChange = (e) => {
    const newYear = parseInt(e.target.value);
    setYear(newYear);
  };

  const handleMonthChange = (e) => {
    const newMonth = parseInt(e.target.value);
    setMonth(newMonth);
  };

  const handleDayChange = (e) => {
    const newDay = parseInt(e.target.value);
    setDay(newDay);
  };

  const handleToday = () => {
    const today = new Date();
    setYear(today.getFullYear());
    setMonth(today.getMonth() + 1);
    setDay(today.getDate());
  };

  return (
    <div className="space-y-4">
      {/* Year Selector */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center">
          <span className="mr-2">📆</span>
          Year
        </label>
        <select
          value={year}
          onChange={handleYearChange}
          className="w-full px-4 py-3 border-2 border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white font-semibold text-gray-800 hover:border-blue-400 transition-colors"
        >
          {generateYearOptions().map((y) => (
            <option key={y} value={y}>
              {y} {y === currentYear ? '(Current)' : y > currentYear ? '🔮 Future' : ''}
            </option>
          ))}
        </select>
        <p className="text-xs text-gray-500 mt-1">
          {year > currentYear 
            ? `🔮 ML Prediction available up to ${currentYear + 10}`
            : `📊 NASA data available from 1981 to ${currentYear}`
          }
        </p>
      </div>

      {/* Month Selector */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Month
        </label>
        <select
          value={month}
          onChange={handleMonthChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          {months.map((m) => (
            <option key={m.value} value={m.value}>
              {m.name}
            </option>
          ))}
        </select>
      </div>

      {/* Day Selector */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Day
        </label>
        <select
          value={day}
          onChange={handleDayChange}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          {Array.from({ length: maxDays }, (_, i) => i + 1).map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      {/* Quick Select: Today */}
      <button
        onClick={handleToday}
        className="w-full py-2 px-4 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm font-medium"
      >
        📅 Select Today's Date
      </button>

      {/* Selected Date Display */}
      <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border-2 border-blue-200">
        <p className="text-sm text-gray-600 mb-1">Selected Date:</p>
        <p className="text-2xl font-bold text-gray-800">
          {selectedMonth?.name} {day}, {year}
        </p>
        <p className="text-xs text-gray-500 mt-2">
          {year === currentYear 
            ? '📅 Analyzing current year weather patterns'
            : year > currentYear
            ? `🔮 Predicting weather for ${year} using ML (${year - currentYear} year${year - currentYear > 1 ? 's' : ''} ahead)`
            : `📊 Analyzing historical weather data for ${year}`
          }
        </p>
      </div>

      {/* Popular Dates */}
      <div className="border-t pt-4">
        <p className="text-sm font-semibold text-gray-700 mb-2">Quick Select:</p>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => { setMonth(7); setDay(4); }}
            className="py-2 px-3 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-xs"
          >
            🎆 July 4
          </button>
          <button
            onClick={() => { setMonth(12); setDay(25); }}
            className="py-2 px-3 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors text-xs"
          >
            🎄 Dec 25
          </button>
          <button
            onClick={() => { setMonth(1); setDay(1); }}
            className="py-2 px-3 bg-yellow-50 text-yellow-700 rounded-lg hover:bg-yellow-100 transition-colors text-xs"
          >
            🎉 Jan 1
          </button>
          <button
            onClick={() => { setMonth(10); setDay(31); }}
            className="py-2 px-3 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition-colors text-xs"
          >
            🎃 Oct 31
          </button>
        </div>
      </div>
    </div>
  );
};

export default DateSelector;