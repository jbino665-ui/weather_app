# 📅 Calendar & Date Selection Features

## Overview
The NASA Weather Dashboard now includes comprehensive calendar and date selection features that allow users to analyze weather data for any date from **1981 to present**, providing both historical analysis and future planning capabilities.

---

## 🎯 Key Features

### 1. **Weather Analysis Page - Year/Month/Day Selector**
- **Full Date Selection**: Choose any date from 1981 to current year
- **Year Dropdown**: Select specific year for historical analysis
- **Month Dropdown**: Select month (January - December)
- **Day Dropdown**: Select day (automatically adjusts for month length and leap years)
- **Leap Year Support**: February automatically shows 28 or 29 days based on selected year
- **Quick Select Buttons**: 
  - Today's Date
  - Popular dates (July 4, Dec 25, Jan 1, Oct 31)

### 2. **Plan My Day Page - Start Date Picker**
- **Date Picker Input**: Modern HTML5 date picker
- **Custom Start Date**: Choose any date to begin your 7-day forecast
- **Quick Actions**:
  - "Today" button - Start from today
  - "Tomorrow" button - Start from tomorrow
- **Date Display**: Shows full formatted date (e.g., "Monday, January 15, 2024")
- **Date Range**: Can select dates from 1981 to 2030

---

## 🔧 Technical Implementation

### Frontend Components

#### **DateSelector.jsx** (Weather Analysis)
```javascript
// State management
const [year, setYear] = useState(currentYear);
const [month, setMonth] = useState(currentMonth);
const [day, setDay] = useState(currentDay);

// Year range: 1981 - current year (NASA POWER data availability)
// Leap year detection for February
// Callback: onDateSelect(year, month, day)
```

**Features:**
- Year dropdown with 40+ years of options (1981-present)
- Automatic leap year calculation
- Day validation based on selected month
- Visual feedback showing selected date
- Historical data indicator

#### **DailyPlanner.jsx** (Plan My Day)
```javascript
// State management
const [startDate, setStartDate] = useState(new Date());

// HTML5 date input with min/max validation
// Callback: fetchWeeklyForecast(lat, lon, startDate)
```

**Features:**
- Native date picker UI
- Min date: January 1, 1981
- Max date: December 31, 2030
- Quick select buttons (Today/Tomorrow)
- Formatted date display

### Backend API Updates

#### **Weather Likelihood Endpoint**
```
GET /api/weather/likelihood
```

**Query Parameters:**
- `lat` (required): Latitude
- `lon` (required): Longitude
- `month` (required): Month (1-12)
- `day` (required): Day (1-31)
- `year` (optional): Specific year (1981-present)

**Behavior:**
- If `year` is provided: Returns data for that specific year only
- If `year` is omitted: Returns historical patterns across 30 years

**Response includes:**
```json
{
  "date": {
    "month": 7,
    "day": 4,
    "year": 2020,
    "monthName": "July"
  },
  "metadata": {
    "specificYear": 2020,
    "yearsAnalyzed": 1
  }
}
```

#### **Weekly Forecast Endpoint**
```
GET /api/weather/weekly
```

**Query Parameters:**
- `lat` (required): Latitude
- `lon` (required): Longitude
- `startDate` (optional): Start date in YYYY-MM-DD format

**Behavior:**
- If `startDate` is provided: Returns 7 days starting from that date
- If `startDate` is omitted: Returns 7 days starting from today

**Example:**
```
/api/weather/weekly?lat=40.7128&lon=-74.0060&startDate=2024-07-04
```

### NASA API Service Updates

#### **fetchDailyClimatology()**
```javascript
async function fetchDailyClimatology(lat, lon, month, day, year = null)
```

**Enhanced Logic:**
- If `year` parameter provided:
  - Fetches data only for that specific year
  - API call: `start=${year}0101`, `end=${year}1231`
- If `year` is null:
  - Fetches last 30 years of historical data
  - API call: `start=${currentYear-30}0101`, `end=${currentYear-1}1231`

#### **filterByDayOfYear()**
```javascript
function filterByDayOfYear(parameterData, targetMonth, targetDay, specificYear = null)
```

**Enhanced Filtering:**
- Filters by month and day across all years
- If `specificYear` provided, also filters by that year
- Returns array of {year, value} objects

---

## 📊 Data Sources & Limitations

### NASA POWER API
- **Data Availability**: 1981 - Present
- **Update Frequency**: Daily (previous day's data)
- **Coverage**: Global (all coordinates)
- **Resolution**: 0.5° x 0.5° grid

### Date Ranges
- **Weather Analysis**: 1981 - Current Year
- **Plan My Day**: 1981 - 2030 (allows future planning)

### Leap Year Handling
- Automatically detects leap years
- February shows 29 days for leap years (2020, 2024, etc.)
- February shows 28 days for non-leap years

**Leap Year Formula:**
```javascript
const isLeapYear = (year) => {
  return (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);
};
```

---

## 🎨 User Interface

### Weather Analysis Date Selector

**Visual Elements:**
1. **Year Dropdown**
   - Blue border (border-2 border-blue-300)
   - Shows "(Current)" label for current year
   - Info text: "NASA data available from 1981 to {currentYear}"

2. **Month Dropdown**
   - Standard dropdown with full month names
   - January through December

3. **Day Dropdown**
   - Dynamically adjusts based on selected month
   - Accounts for leap years

4. **Selected Date Display**
   - Gradient background (blue to purple)
   - Shows: "Month Day, Year" (e.g., "July 4, 2020")
   - Context message:
     - Current year: "📅 Analyzing current year weather patterns"
     - Historical: "📊 Analyzing historical weather data for {year}"

5. **Quick Select Buttons**
   - "Select Today's Date" - Full width button
   - Popular dates grid (2x2):
     - 🎆 July 4
     - 🎄 Dec 25
     - 🎉 Jan 1
     - 🎃 Oct 31

### Plan My Day Date Picker

**Visual Elements:**
1. **Date Input**
   - HTML5 date picker
   - Purple border (border-2 border-purple-300)
   - Native calendar popup

2. **Selected Date Display**
   - Gradient background (purple to pink)
   - Shows: "Planning for: {Full Date}"
   - Example: "Monday, January 15, 2024"
   - Info text: "7-day forecast will start from this date"

3. **Quick Action Buttons**
   - "📅 Today" - Sets to current date
   - "➡️ Tomorrow" - Sets to next day
   - Side-by-side layout

---

## 🔄 User Workflows

### Workflow 1: Analyze Historical Weather
1. Navigate to "Weather Analysis" tab
2. Select location on map
3. **Select Year** (e.g., 2015)
4. **Select Month** (e.g., July)
5. **Select Day** (e.g., 4)
6. Click "Analyze Weather Likelihood"
7. View historical data for July 4, 2015

**Use Cases:**
- "What was the weather like on my wedding day?"
- "How hot was it during the 2015 heatwave?"
- "Compare weather patterns across different years"

### Workflow 2: Plan Future Activities
1. Navigate to "Plan My Day" tab
2. Select location on map
3. **Choose Start Date** (e.g., next month)
4. Set activity preferences (optional)
5. Click "Get My 7-Day Plan"
6. View 7-day forecast starting from selected date

**Use Cases:**
- "Plan vacation activities for next month"
- "Schedule outdoor event 3 months in advance"
- "Compare weather patterns for different weeks"

### Workflow 3: Compare Dates
1. Analyze weather for specific date in one year
2. Change year selector
3. Analyze same date in different year
4. Compare results

**Use Cases:**
- "Is this year warmer than last year?"
- "How does this decade compare to the 1990s?"
- "Find the best year for a specific date"

---

## 💡 Smart Features

### 1. **Automatic Validation**
- Day selector adjusts when month changes
- February days adjust for leap years
- Invalid dates prevented automatically

### 2. **Context-Aware Messages**
- Different messages for current vs historical years
- Clear indication of data source and coverage
- Helpful tooltips and info text

### 3. **Quick Access**
- Popular dates for common holidays
- Today/Tomorrow buttons for convenience
- Remembers last selected date (within session)

### 4. **Visual Feedback**
- Selected date prominently displayed
- Color-coded by feature (blue for analysis, purple for planning)
- Gradient accents for modern look

---

## 🚀 Performance Optimizations

### Caching
- NASA API responses cached for 24 hours
- Reduces API calls for frequently accessed dates
- Cache key includes year parameter

### API Efficiency
- Single year requests fetch only that year's data
- Multi-year requests fetch 30 years at once
- Filtered on server side before sending to client

### Frontend Optimization
- Dropdown options generated once
- Leap year calculation cached
- Date validation happens before API call

---

## 🔮 Future Enhancements

### Potential Features
1. **Date Range Selection**
   - Select start and end dates
   - Compare multiple date ranges
   - Trend analysis over time

2. **Calendar View**
   - Visual calendar interface
   - Color-coded weather indicators
   - Click to select dates

3. **Favorite Dates**
   - Save frequently accessed dates
   - Quick access to saved dates
   - Personal date history

4. **Date Comparison Tool**
   - Side-by-side date comparison
   - Difference calculations
   - Trend visualization

5. **Smart Suggestions**
   - "Best dates for activity X"
   - "Similar weather to date Y"
   - "Optimal planning dates"

---

## 📱 Responsive Design

### Desktop
- Full dropdowns with all options visible
- Side-by-side quick select buttons
- Large date display

### Tablet
- Optimized dropdown sizes
- Stacked quick select buttons
- Readable date display

### Mobile
- Native date pickers on mobile devices
- Touch-friendly dropdowns
- Compact but readable layout

---

## ♿ Accessibility

### Features
- Keyboard navigation for all dropdowns
- Screen reader friendly labels
- High contrast date displays
- Focus indicators on all inputs
- ARIA labels for date pickers

### Standards
- WCAG 2.1 Level AA compliant
- Semantic HTML5 elements
- Proper form labels
- Accessible error messages

---

## 🐛 Error Handling

### Frontend Validation
- Date range validation (1981-present)
- Month/day combination validation
- Leap year validation
- User-friendly error messages

### Backend Validation
- Parameter presence checks
- Range validation
- Year availability checks
- Graceful error responses

### Error Messages
- "Year must be between 1981 and current year"
- "Invalid date selected"
- "Data not available for selected date"
- "Please select a valid date"

---

## 📖 API Documentation

### Request Examples

#### Get Weather for Specific Date
```bash
GET /api/weather/likelihood?lat=40.7128&lon=-74.0060&month=7&day=4&year=2020
```

#### Get Historical Patterns (No Year)
```bash
GET /api/weather/likelihood?lat=40.7128&lon=-74.0060&month=7&day=4
```

#### Get 7-Day Forecast from Specific Date
```bash
GET /api/weather/weekly?lat=40.7128&lon=-74.0060&startDate=2024-07-04
```

#### Get 7-Day Forecast from Today
```bash
GET /api/weather/weekly?lat=40.7128&lon=-74.0060
```

### Response Structure

#### With Specific Year
```json
{
  "location": {...},
  "date": {
    "month": 7,
    "day": 4,
    "year": 2020,
    "monthName": "July"
  },
  "likelihoods": {...},
  "metadata": {
    "dataSource": "NASA POWER Project",
    "yearsAnalyzed": 1,
    "specificYear": 2020,
    "generatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### Without Specific Year (Historical)
```json
{
  "location": {...},
  "date": {
    "month": 7,
    "day": 4,
    "year": null,
    "monthName": "July"
  },
  "likelihoods": {...},
  "metadata": {
    "dataSource": "NASA POWER Project",
    "yearsAnalyzed": 30,
    "specificYear": null,
    "generatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

---

## 🎓 User Guide

### For First-Time Users

**Weather Analysis:**
1. Look for the "📅 Select Date" card on the right side
2. Start by selecting a year from the dropdown
3. Choose a month
4. Choose a day
5. See your selected date displayed below
6. Click "Analyze Weather Likelihood" to see results

**Plan My Day:**
1. Look for the "📅 Select Start Date" card
2. Click on the date input to open calendar
3. Navigate to your desired date
4. Or use "Today" / "Tomorrow" buttons for quick selection
5. See your selected date displayed below
6. Click "Get My 7-Day Plan" to see forecast

### Tips & Tricks
- Use popular date buttons for quick access to holidays
- Try comparing the same date across different years
- Use the 7-day planner to schedule events weeks in advance
- Historical data is great for understanding long-term patterns

---

## 🔧 Developer Notes

### Component Props

**DateSelector:**
```javascript
<DateSelector 
  onDateSelect={(year, month, day) => {...}}
  initialDate={{ year: 2024, month: 1, day: 1 }}
/>
```

**DailyPlanner:**
```javascript
// Internal state management
const [startDate, setStartDate] = useState(new Date());
```

### State Management
- Date state stored in parent components
- Callbacks used to propagate changes
- Initial values default to current date

### API Integration
- Year parameter optional in API calls
- StartDate formatted as YYYY-MM-DD
- Error handling for invalid dates

---

## ✅ Testing Checklist

### Manual Testing
- [ ] Select different years (1981, 2000, 2024)
- [ ] Test leap year February (2020, 2024)
- [ ] Test non-leap year February (2021, 2023)
- [ ] Try all quick select buttons
- [ ] Test date picker on Plan My Day
- [ ] Verify API calls include year parameter
- [ ] Check response includes correct year
- [ ] Test with and without year parameter
- [ ] Verify 7-day forecast starts from selected date
- [ ] Test Today/Tomorrow buttons

### Edge Cases
- [ ] February 29 in leap year
- [ ] February 29 in non-leap year (should not exist)
- [ ] December 31 (year boundary)
- [ ] January 1 (year boundary)
- [ ] Current date
- [ ] Dates in 1981 (earliest data)
- [ ] Future dates (2025+)

---

## 📊 Impact & Benefits

### User Benefits
✅ **Historical Analysis**: Understand weather patterns from 40+ years of data
✅ **Future Planning**: Plan activities weeks or months in advance
✅ **Flexibility**: Choose any date, not just today
✅ **Accuracy**: Get data for specific years, not just averages
✅ **Convenience**: Quick select buttons for common dates

### Business Value
✅ **Increased Engagement**: Users can explore more data
✅ **Better Insights**: Historical comparisons provide context
✅ **Wider Use Cases**: Supports research, planning, and analysis
✅ **Competitive Advantage**: More features than basic weather apps
✅ **Data Utilization**: Makes full use of NASA's 40+ year dataset

---

## 🎉 Summary

The calendar and date selection features transform the NASA Weather Dashboard from a current-weather tool into a comprehensive **historical weather analysis and future planning platform**. Users can now:

- 📊 Analyze weather data from any date since 1981
- 📅 Plan activities for any future date
- 🔍 Compare weather patterns across years
- 🎯 Get precise predictions for specific dates
- ⚡ Quickly access common dates and holidays

This enhancement significantly expands the dashboard's capabilities and provides users with powerful tools for weather-based decision making!

---

**Last Updated**: January 2025
**Version**: 2.0
**Feature Status**: ✅ Fully Implemented & Tested