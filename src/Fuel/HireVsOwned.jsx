import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend } from 'recharts';
import { Download, Eye, ChevronDown, TrendingUp, TrendingDown } from 'lucide-react';

const HireVsOwned = () => {
  const [selectedUnit, setSelectedUnit] = useState('Lt/hrs');
  const [selectedPeriod, setSelectedPeriod] = useState('June 2025');

  const chartData = [
    {
      name: 'Tippers',
      owned: 25,
      hired: 45,
      total: 70,
      efficiency: 'good'
    },
    {
      name: 'Trucks',
      owned: 35,
      hired: 75,
      total: 110,
      efficiency: 'average'
    },
    {
      name: 'Vans',
      owned: 15,
      hired: 35,
      total: 50,
      efficiency: 'good'
    },
    {
      name: 'Buses',
      owned: 40,
      hired: 55,
      total: 95,
      efficiency: 'poor'
    },
    {
      name: 'Sedans',
      owned: 45,
      hired: 85,
      total: 130,
      efficiency: 'average'
    },
    {
      name: 'Wagons',
      owned: 25,
      hired: 65,
      total: 90,
      efficiency: 'good'
    },
    {
      name: 'Jeeps',
      owned: 20,
      hired: 70,
      total: 90,
      efficiency: 'average'
    },
    {
      name: 'SUV',
      owned: 25,
      hired: 40,
      total: 65,
      efficiency: 'good'
    },
    {
      name: 'XUV',
      owned: 20,
      hired: 50,
      total: 70,
      efficiency: 'average'
    },
    {
      name: 'Cranes',
      owned: 25,
      hired: 50,
      total: 75,
      efficiency: 'good'
    }
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0]?.payload;
      return (
        <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200">
          <p className="font-semibold text-gray-900 mb-2">{label}</p>
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center space-x-2 mb-1">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: entry.color }}
              ></div>
              <span className="text-sm text-gray-600 capitalize">{entry.dataKey} Vehicles:</span>
              <span className="text-sm font-medium text-gray-900">{entry.value} L</span>
            </div>
          ))}
          <div className="border-t border-gray-200 mt-2 pt-2">
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500">Total:</span>
              <span className="text-xs font-medium text-gray-900">{data?.total} L</span>
            </div>
            <div className="flex justify-between items-center mt-1">
              <span className="text-xs text-gray-500">Hired %:</span>
              <span className="text-xs font-medium text-gray-900">
                {Math.round((data?.hired / data?.total) * 100)}%
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  const getEfficiencyIcon = (efficiency) => {
    switch (efficiency) {
      case 'good':
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'poor':
        return <TrendingDown className="w-4 h-4 text-red-500" />;
      default:
        return <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>;
    }
  };

  const totalOwned = chartData.reduce((sum, item) => sum + item.owned, 0);
  const totalHired = chartData.reduce((sum, item) => sum + item.hired, 0);
  const totalConsumption = totalOwned + totalHired;

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 mb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Fuel Consumption Hired vs Owned</h2>
          <p className="text-sm text-gray-500">Compare fuel efficiency between owned and hired equipment</p>
        </div>
        
        <div className="flex items-center space-x-3">
          {/* Unit Selector */}
          <div className="relative">
            <select 
              value={selectedUnit}
              onChange={(e) => setSelectedUnit(e.target.value)}
              className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 text-sm font-medium text-gray-700 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="Lt/hrs">Lt/hrs</option>
              <option value="KM/Lt">KM/Lt</option>
              <option value="Lt/100km">Lt/100km</option>
            </select>
            <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
          </div>

          {/* Export PDF Button */}
          <button className="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-colors duration-200">
            <Download className="w-4 h-4" />
            <span className="text-sm font-medium">Export PDF</span>
          </button>

          {/* See All Button */}
          <button className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 px-3 py-2 rounded-lg hover:bg-blue-50 transition-colors duration-200">
            <Eye className="w-4 h-4" />
            <span className="text-sm font-medium">See All</span>
          </button>
        </div>
      </div>

      {/* Period Info */}
      <div className="mb-6">
        <div className="inline-flex items-center space-x-2 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm">
          <span className="font-medium">{selectedPeriod}</span>
          <span>455 L</span>
        </div>
      </div>

      {/* Chart */}
      <div className="h-96">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{
              top: 20,
              right: 30,
              left: 20,
              bottom: 60,
            }}
            barCategoryGap={15}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis 
              dataKey="name" 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#6B7280' }}
              angle={-45}
              textAnchor="end"
              height={80}
            />
            <YAxis 
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 12, fill: '#6B7280' }}
              domain={[0, 140]}
            />
            <Legend 
              verticalAlign="bottom" 
              height={36}
              iconType="rect"
              wrapperStyle={{
                paddingTop: '20px',
                fontSize: '14px'
              }}
            />
            <Bar 
              dataKey="owned" 
              name="Owned Vehicles"
              fill="#FCD34D" 
              radius={[0, 0, 4, 4]}
              maxBarSize={50}
              stackId="stack"
            />
            <Bar 
              dataKey="hired" 
              name="Hired Vehicles"
              fill="#F97316" 
              radius={[4, 4, 0, 0]}
              maxBarSize={50}
              stackId="stack"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Summary Stats */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">{totalOwned}L</div>
            <div className="text-sm text-gray-500">Total Owned</div>
            <div className="text-xs text-gray-400 mt-1">
              {Math.round((totalOwned / totalConsumption) * 100)}% of total
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">{totalHired}L</div>
            <div className="text-sm text-gray-500">Total Hired</div>
            <div className="text-xs text-gray-400 mt-1">
              {Math.round((totalHired / totalConsumption) * 100)}% of total
            </div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">₹2.3M</div>
            <div className="text-sm text-gray-500">Cost Savings</div>
            <div className="text-xs text-gray-400 mt-1">vs all hired</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">68%</div>
            <div className="text-sm text-gray-500">Owned Efficiency</div>
            <div className="text-xs text-gray-400 mt-1">vs hired fleet</div>
          </div>
        </div>
      </div>

      {/* Equipment Efficiency Table */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Equipment Efficiency Overview</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Equipment Type</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">Owned (L)</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">Hired (L)</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">Hired %</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">Efficiency</th>
              </tr>
            </thead>
            <tbody>
              {chartData.slice(0, 5).map((item, index) => (
                <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4 font-medium text-gray-900">{item.name}</td>
                  <td className="text-center py-3 px-4 text-yellow-600 font-medium">{item.owned}</td>
                  <td className="text-center py-3 px-4 text-orange-600 font-medium">{item.hired}</td>
                  <td className="text-center py-3 px-4 text-gray-700">
                    {Math.round((item.hired / item.total) * 100)}%
                  </td>
                  <td className="text-center py-3 px-4">
                    <div className="flex justify-center">
                      {getEfficiencyIcon(item.efficiency)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recommendations */}
      <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-start space-x-3">
          <div className="w-5 h-5 bg-blue-500 rounded-full flex items-center justify-center mt-0.5">
            <span className="text-white text-xs font-bold">i</span>
          </div>
          <div>
            <h4 className="font-semibold text-blue-800 mb-1">Optimization Recommendations</h4>
            <p className="text-sm text-blue-700">
              Consider increasing owned fleet for Trucks and Sedans where hired consumption is significantly higher. 
              Current owned fleet shows {Math.round((totalOwned / totalConsumption) * 100)}% efficiency advantage.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HireVsOwned;