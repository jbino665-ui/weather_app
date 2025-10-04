import React from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const Charts = ({ data }) => {
  const { historicalData, likelihoods, type, isPrediction } = data;

  // Don't render charts for predictions (they don't have the same data structure)
  const isMLPrediction = isPrediction || type === 'prediction';
  if (isMLPrediction) {
    return null;
  }

  // Check if we have the required data
  if (!historicalData || !likelihoods) {
    return null;
  }

  // Prepare temperature data for line chart
  const temperatureData = historicalData.T2M_MAX || historicalData.T2M || [];
  const tempChartData = temperatureData
    .filter(d => d.value !== -999)
    .map(d => ({
      year: d.year,
      temperature: d.value
    }))
    .sort((a, b) => a.year - b.year);

  // Prepare precipitation data
  const precipData = historicalData.PRECTOTCORR || [];
  const precipChartData = precipData
    .filter(d => d.value !== -999 && d.value > 0)
    .map(d => ({
      year: d.year,
      precipitation: d.value
    }))
    .sort((a, b) => a.year - b.year);

  // Prepare likelihood comparison data for bar chart
  const likelihoodComparisonData = [
    {
      condition: 'Very Hot',
      probability: (likelihoods.veryHot.probability * 100).toFixed(1),
      fill: '#ef4444'
    },
    {
      condition: 'Very Cold',
      probability: (likelihoods.veryCold.probability * 100).toFixed(1),
      fill: '#3b82f6'
    },
    {
      condition: 'Very Wet',
      probability: (likelihoods.veryWet.probability * 100).toFixed(1),
      fill: '#06b6d4'
    },
    {
      condition: 'Very Windy',
      probability: (likelihoods.veryWindy.probability * 100).toFixed(1),
      fill: '#6b7280'
    },
    {
      condition: 'Uncomfortable',
      probability: (likelihoods.veryUncomfortable.probability * 100).toFixed(1),
      fill: '#f97316'
    }
  ];

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-bold text-gray-800 flex items-center">
        <span className="mr-2">📈</span>
        Historical Data Visualization
      </h3>

      {/* Likelihood Comparison Bar Chart */}
      <div className="bg-white p-4 rounded-lg border border-gray-200">
        <h4 className="text-lg font-semibold text-gray-700 mb-4">
          Weather Condition Probabilities
        </h4>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={likelihoodComparisonData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="condition" />
            <YAxis label={{ value: 'Probability (%)', angle: -90, position: 'insideLeft' }} />
            <Tooltip />
            <Bar dataKey="probability" fill="#8884d8">
              {likelihoodComparisonData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Temperature Trend Line Chart */}
      {tempChartData.length > 0 && (
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <h4 className="text-lg font-semibold text-gray-700 mb-4">
            Temperature Trend Over Years
          </h4>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={tempChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis label={{ value: 'Temperature (°C)', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="temperature"
                stroke="#ef4444"
                strokeWidth={2}
                dot={{ r: 3 }}
                name="Max Temperature"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Precipitation Trend Line Chart */}
      {precipChartData.length > 0 && (
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <h4 className="text-lg font-semibold text-gray-700 mb-4">
            Precipitation Trend Over Years
          </h4>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={precipChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="year" />
              <YAxis label={{ value: 'Precipitation (mm)', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="precipitation"
                stroke="#06b6d4"
                strokeWidth={2}
                dot={{ r: 3 }}
                name="Precipitation"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default Charts;