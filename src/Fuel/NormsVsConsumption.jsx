import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend } from 'recharts';
import { Download, Eye, ChevronDown } from 'lucide-react';

const NormsVsConsumption = () => {
  const [selectedUnit, setSelectedUnit] = useState('Lt/hrs');
  const [selectedPeriod, setSelectedPeriod] = useState('June 2025');

  const chartData = [
    {
      name: 'Tippers',
      norms: 97,
      consumption: 27,
      variance: 70
    },
    {
      name: 'Trucks',
      norms: 97,
      consumption: 31,
      variance: 66
    },
    {
      name: 'Vans',
      norms: 76,
      consumption: 24,
      variance: 52
    },
    {
      name: 'Buses',
      norms: 69,
      consumption: 55,
      variance: 14
    },
    {
      name: 'Sedans',
      norms: 87,
      consumption: 87,
      variance: 0
    },
    {
      name: 'Wagons',
      norms: 95,
      consumption: 65,
      variance: 30
    },
    {
      name: 'Jeeps',
      norms: 44,
      consumption: 34,
      variance: 10
    },
    {
      name: 'SUV',
      norms: 39,
      consumption: 11,
      variance: 28
    },
    {
      name: 'XUV',
      norms: 69,
      consumption: 39,
      variance: 30
    },
    {
      name: 'Cranes',
      norms: 91,
      consumption: 32,
      variance: 59
    }
  ];

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200">
          <p className="font-semibold text-gray-900 mb-2">{label}</p>
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center space-x-2 mb-1">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: entry.color }}
              ></div>
              <span className="text-sm text-gray-600 capitalize">{entry.dataKey}:</span>
              <span className="text-sm font-medium text-gray-900">{entry.value} L</span>
            </div>
          ))}
          <div className="border-t border-gray-200 mt-2 pt-2">
            <span className="text-xs text-gray-500">
              Variance: {payload[0]?.payload?.variance} L
            </span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 mb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Norms vs Consumption</h2>
          <p className="text-sm text-gray-500">Equipment-wise fuel efficiency comparison</p>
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
          <span>76 L</span>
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
              domain={[0, 120]}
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
              dataKey="norms" 
              name="Norms"
              fill="#FCD34D" 
              radius={[4, 4, 0, 0]}
              maxBarSize={50}
            />
            <Bar 
              dataKey="consumption" 
              name="Consumption"
              fill="#F97316" 
              radius={[4, 4, 0, 0]}
              maxBarSize={50}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Summary Stats */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">72.4%</div>
            <div className="text-sm text-gray-500">Avg Efficiency</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">5</div>
            <div className="text-sm text-gray-500">Over Consumption</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">3</div>
            <div className="text-sm text-gray-500">Within Norms</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">2</div>
            <div className="text-sm text-gray-500">Under Consumption</div>
          </div>
        </div>
      </div>

      {/* Alert Section */}
      <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
        <div className="flex items-start space-x-3">
          <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center mt-0.5">
            <span className="text-white text-xs font-bold">!</span>
          </div>
          <div>
            <h4 className="font-semibold text-red-800 mb-1">High Consumption Alert</h4>
            <p className="text-sm text-red-700">
              Sedans showing consumption equal to norms. Tippers and Trucks showing significantly higher consumption than norms. 
              Immediate attention required.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NormsVsConsumption;