import React, { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { Download, Eye, AlertTriangle, TrendingUp, Fuel } from 'lucide-react';

const ExcessFuelConsumption = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('Current Period');

  const pieData = [
    {
      name: 'Tippers',
      value: 30,
      percentage: 27.3,
      color: '#8B5CF6',
      trend: '+5%'
    },
    {
      name: 'Excavators',
      value: 10,
      percentage: 9.1,
      color: '#F87171',
      trend: '-2%'
    },
    {
      name: 'Water Tankers',
      value: 23,
      percentage: 20.9,
      color: '#34D399',
      trend: '+8%'
    },
    {
      name: 'Cranes',
      value: 8,
      percentage: 7.3,
      color: '#FBBF24',
      trend: '+3%'
    },
    {
      name: 'Loaders',
      value: 6,
      percentage: 5.5,
      color: '#60A5FA',
      trend: '-1%'
    },
    {
      name: 'Others',
      value: 33,
      percentage: 30.0,
      color: '#A78BFA',
      trend: '+12%'
    }
  ];

  const totalExcess = pieData.reduce((sum, item) => sum + item.value, 0);

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200">
          <div className="flex items-center space-x-2 mb-2">
            <div 
              className="w-4 h-4 rounded-full" 
              style={{ backgroundColor: data.color }}
            ></div>
            <p className="font-semibold text-gray-900">{data.name}</p>
          </div>
          <div className="space-y-1">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Excess Fuel:</span>
              <span className="text-sm font-medium text-gray-900">{data.value} L</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Percentage:</span>
              <span className="text-sm font-medium text-gray-900">{data.percentage}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Trend:</span>
              <span className={`text-sm font-medium ${data.trend.includes('+') ? 'text-red-600' : 'text-green-600'}`}>
                {data.trend}
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  const CustomLegend = ({ payload }) => {
    return (
      <div className="flex flex-wrap justify-center gap-4 mt-4">
        {payload.map((entry, index) => (
          <div key={index} className="flex items-center space-x-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: entry.color }}
            ></div>
            <span className="text-sm text-gray-700">{entry.value}</span>
          </div>
        ))}
      </div>
    );
  };

  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, value, index }) => {
    const RADIAN = Math.PI / 180;
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        fontSize="12"
        fontWeight="bold"
      >
        {`${value}L`}
      </text>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 mb-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">Excess Fuel Consumption</h2>
          <p className="text-sm text-gray-500">Equipment-wise fuel wastage analysis</p>
        </div>
        
        <div className="flex items-center space-x-3">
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pie Chart */}
        <div className="flex flex-col">
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomizedLabel}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <CustomLegend payload={pieData.map(item => ({ value: item.name, color: item.color }))} />
        </div>

        {/* Statistics and Details */}
        <div className="space-y-6">
          {/* Total Excess Card */}
          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-6 border border-red-200">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-red-500 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-red-800">Total Excess</h3>
                <p className="text-sm text-red-600">Above normal consumption</p>
              </div>
            </div>
            <div className="text-3xl font-bold text-red-800 mb-2">{totalExcess} L</div>
            <div className="flex items-center space-x-2 text-sm text-red-600">
              <TrendingUp className="w-4 h-4" />
              <span>+18% from last period</span>
            </div>
          </div>

          {/* Equipment Breakdown */}
          <div className="space-y-3">
            <h3 className="text-lg font-semibold text-gray-900">Equipment Breakdown</h3>
            {pieData.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-4 h-4 rounded-full" 
                    style={{ backgroundColor: item.color }}
                  ></div>
                  <span className="font-medium text-gray-900">{item.name}</span>
                </div>
                <div className="flex items-center space-x-4">
                  <span className="text-sm font-medium text-gray-700">{item.value} L</span>
                  <span className="text-sm text-gray-500">{item.percentage}%</span>
                  <span className={`text-sm font-medium px-2 py-1 rounded-full ${
                    item.trend.includes('+') 
                      ? 'bg-red-100 text-red-600' 
                      : 'bg-green-100 text-green-600'
                  }`}>
                    {item.trend}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Cost Impact */}
          <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
            <div className="flex items-center space-x-2 mb-2">
              <Fuel className="w-5 h-5 text-yellow-600" />
              <h4 className="font-semibold text-yellow-800">Cost Impact</h4>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-yellow-700">Excess fuel cost:</span>
                <span className="font-medium text-yellow-800">₹{(totalExcess * 95).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-yellow-700">Monthly projection:</span>
                <span className="font-medium text-yellow-800">₹{(totalExcess * 95 * 30).toLocaleString()}</span>
              </div>
              <div className="flex justify-between border-t border-yellow-300 pt-2">
                <span className="text-yellow-700 font-medium">Potential annual savings:</span>
                <span className="font-bold text-yellow-800">₹{(totalExcess * 95 * 365).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Items */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recommended Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
            <h4 className="font-semibold text-blue-800 mb-2">Immediate Actions</h4>
            <ul className="text-sm text-blue-700 space-y-1">
              <li>• Inspect Tippers for maintenance issues</li>
              <li>• Review Others category for anomalies</li>
              <li>• Implement driver training programs</li>
            </ul>
          </div>
          <div className="bg-green-50 rounded-lg p-4 border border-green-200">
            <h4 className="font-semibold text-green-800 mb-2">Long-term Solutions</h4>
            <ul className="text-sm text-green-700 space-y-1">
              <li>• Install advanced fuel monitoring systems</li>
              <li>• Optimize route planning</li>
              <li>• Regular preventive maintenance</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExcessFuelConsumption;