import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line, AreaChart, Area, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { Download, Eye, AlertTriangle, TrendingUp, Fuel, RefreshCw, Calendar, Filter, DollarSign, Truck, Clock, Settings, Target, Award, Users, MapPin, Zap, Activity } from 'lucide-react';

// Dummy data generator for realistic fleet scenarios
const generateDummyData = (fleetType) => {
  const equipmentTypes = [
    'Excavators', 'Bulldozers', 'Dump Trucks', 'Concrete Mixers', 
    'Cranes', 'Loaders', 'Graders', 'Compactors', 'Generators', 'Pumps'
  ];
  
  const baseConsumption = {
    'Excavators': { base: 45, variance: 15 },
    'Bulldozers': { base: 55, variance: 20 },
    'Dump Trucks': { base: 35, variance: 12 },
    'Concrete Mixers': { base: 25, variance: 8 },
    'Cranes': { base: 40, variance: 18 },
    'Loaders': { base: 30, variance: 10 },
    'Graders': { base: 38, variance: 15 },
    'Compactors': { base: 20, variance: 7 },
    'Generators': { base: 15, variance: 5 },
    'Pumps': { base: 12, variance: 4 }
  };

  // Adjust consumption based on fleet type
  const multiplier = fleetType === 'hired' ? 1.3 : fleetType === 'own' ? 0.8 : 1.0;
  
  return equipmentTypes.map((type, index) => {
    const config = baseConsumption[type];
    const excess = Math.floor((config.base + (Math.random() - 0.5) * config.variance) * multiplier);
    return {
      name: type,
      value: Math.max(excess, 5), // Minimum 5L excess
      efficiency: Math.floor(75 + Math.random() * 20), // 75-95% efficiency
      utilizationRate: Math.floor(60 + Math.random() * 35), // 60-95% utilization
      maintenanceScore: Math.floor(70 + Math.random() * 25), // 70-95 maintenance score
      operatorRating: Math.floor(3 + Math.random() * 2), // 3-5 star rating
      projectType: ['Highway', 'Building', 'Bridge', 'Infrastructure'][Math.floor(Math.random() * 4)],
      location: ['Delhi', 'Mumbai', 'Bangalore', 'Chennai', 'Hyderabad'][Math.floor(Math.random() * 5)],
      age: Math.floor(1 + Math.random() * 8), // 1-8 years
      lastMaintenance: Math.floor(Math.random() * 90), // Days since last maintenance
      fleetType: fleetType
    };
  });
};

// Generate trend data for analytics
const generateTrendData = () => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
  return months.map(month => ({
    month,
    own: Math.floor(800 + Math.random() * 200),
    hired: Math.floor(1200 + Math.random() * 300),
    both: Math.floor(2000 + Math.random() * 400),
    efficiency: Math.floor(75 + Math.random() * 15),
    cost: Math.floor(80000 + Math.random() * 20000)
  }));
};

const ExcessFuelConsumption = () => {
  const [activeTab, setActiveTab] = useState('both');
  const [data, setData] = useState([]);
  const [trendData] = useState(generateTrendData());
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState('overview');
  const [fromDate, setFromDate] = useState('01/01/2024');
  const [toDate, setToDate] = useState('31/07/2024');

  // Color palettes for different visualizations
  const colorPalette = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', 
    '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E9', '#F8C471', '#82E0AA'
  ];

  const fleetColors = {
    own: '#059669',    // Green
    hired: '#F59E0B',  // Amber
    both: '#6366F1'    // Indigo
  };

  // Load data based on active tab
  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      let newData = [];
      if (activeTab === 'both') {
        newData = [
          ...generateDummyData('own').map(item => ({ ...item, fleetType: 'own' })),
          ...generateDummyData('hired').map(item => ({ ...item, fleetType: 'hired' }))
        ];
      } else {
        newData = generateDummyData(activeTab);
      }
      setData(newData);
      setLoading(false);
    }, 500);
  }, [activeTab]);

  // Process data for analytics
  const processedData = data.map((item, index) => {
    const totalValue = data.reduce((sum, d) => sum + d.value, 0);
    const percentage = totalValue > 0 ? ((item.value / totalValue) * 100) : 0;
    
    return {
      ...item,
      percentage: parseFloat(percentage.toFixed(1)),
      color: colorPalette[index % colorPalette.length],
      costImpact: item.value * 95,
      displayName: item.name,
      severity: item.value > 80 ? 'high' : item.value > 40 ? 'medium' : 'low',
      riskScore: Math.floor((item.value * 0.4) + ((100 - item.efficiency) * 0.3) + ((100 - item.utilizationRate) * 0.2) + ((100 - item.maintenanceScore) * 0.1))
    };
  }).sort((a, b) => b.value - a.value);

  // Calculate KPIs
  const totalExcess = processedData.reduce((sum, item) => sum + item.value, 0);
  const totalCostImpact = processedData.reduce((sum, item) => sum + item.costImpact, 0);
  const avgEfficiency = processedData.reduce((sum, item) => sum + item.efficiency, 0) / processedData.length || 0;
  const avgUtilization = processedData.reduce((sum, item) => sum + item.utilizationRate, 0) / processedData.length || 0;
  const highRiskEquipment = processedData.filter(item => item.severity === 'high').length;

  // Fleet comparison data
  const fleetComparison = activeTab === 'both' ? [
    {
      type: 'Own Fleet',
      excess: processedData.filter(d => d.fleetType === 'own').reduce((sum, d) => sum + d.value, 0),
      efficiency: processedData.filter(d => d.fleetType === 'own').reduce((sum, d) => sum + d.efficiency, 0) / processedData.filter(d => d.fleetType === 'own').length || 0,
      cost: processedData.filter(d => d.fleetType === 'own').reduce((sum, d) => sum + d.costImpact, 0),
      count: processedData.filter(d => d.fleetType === 'own').length
    },
    {
      type: 'Hired Fleet',
      excess: processedData.filter(d => d.fleetType === 'hired').reduce((sum, d) => sum + d.value, 0),
      efficiency: processedData.filter(d => d.fleetType === 'hired').reduce((sum, d) => sum + d.efficiency, 0) / processedData.filter(d => d.fleetType === 'hired').length || 0,
      cost: processedData.filter(d => d.fleetType === 'hired').reduce((sum, d) => sum + d.costImpact, 0),
      count: processedData.filter(d => d.fleetType === 'hired').length
    }
  ] : [];

  const TabButton = ({ tab, label, icon: Icon }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-200 ${
        activeTab === tab 
          ? `bg-${fleetColors[tab] === '#059669' ? 'green' : fleetColors[tab] === '#F59E0B' ? 'yellow' : 'indigo'}-100 text-${fleetColors[tab] === '#059669' ? 'green' : fleetColors[tab] === '#F59E0B' ? 'yellow' : 'indigo'}-800 border-2 border-${fleetColors[tab] === '#059669' ? 'green' : fleetColors[tab] === '#F59E0B' ? 'yellow' : 'indigo'}-300` 
          : 'bg-white text-gray-600 hover:bg-gray-50 border-2 border-gray-200'
      }`}
    >
      <Icon className="w-4 h-4" />
      <span>{label}</span>
    </button>
  );

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 rounded-lg shadow-xl border border-gray-200 min-w-64">
          <div className="flex items-center space-x-2 mb-3">
            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: data.color }}></div>
            <p className="font-semibold text-gray-900">{data.displayName}</p>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Excess Fuel:</span>
              <span className="font-semibold">{data.value}L</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Efficiency:</span>
              <span className="font-semibold">{data.efficiency}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Utilization:</span>
              <span className="font-semibold">{data.utilizationRate}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Risk Score:</span>
              <span className={`font-semibold ${data.riskScore > 60 ? 'text-red-600' : data.riskScore > 30 ? 'text-yellow-600' : 'text-green-900'}`}>
                {data.riskScore}
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="mb-4 lg:mb-0">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Megha Engineering Fleet Analytics</h1>
              <p className="text-gray-600">Comprehensive fuel consumption and fleet performance monitoring</p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-gray-50 px-4 py-2 rounded-lg">
                <Calendar className="w-4 h-4 text-gray-500" />
                <input 
                  type="text" 
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  className="bg-transparent text-sm border-none outline-none w-20"
                />
                <span>-</span>
                <input 
                  type="text" 
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  className="bg-transparent text-sm border-none outline-none w-20"
                />
              </div>
              
              <button className="flex items-center space-x-2 bg-[#059669] hover:bg-green-800 text-white px-4 py-2 rounded-lg">
                <Download className="w-4 h-4" />
                <span>Export Report</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Fleet Type Tabs */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 sm:mb-0">Fleet Analysis</h2>
            <div className="flex space-x-2">
              <TabButton tab="both" label="Combined Fleet" icon={Activity} />
              <TabButton tab="own" label="Own Fleet" icon={Truck} />
              <TabButton tab="hired" label="Hired Fleet" icon={Users} />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-12">
            <div className="flex flex-col items-center justify-center">
              <RefreshCw className="w-8 h-8 text-blue-600 animate-spin mb-4" />
              <p className="text-gray-600">Loading fleet analytics...</p>
            </div>
          </div>
        ) : (
          <>
            {/* Key Performance Indicators */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
              <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl shadow-lg border border-red-200 p-6">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 bg-red-500 rounded-lg flex items-center justify-center">
                    <Fuel className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-red-800">Total Excess</h3>
                    <p className="text-xs text-red-600">Fuel Consumption</p>
                  </div>
                </div>
                <div className="text-2xl font-bold text-red-800">{totalExcess.toLocaleString()} L</div>
                <div className="text-xs text-red-600 mt-1">vs. standard consumption</div>
              </div>

              <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl shadow-lg border border-yellow-200 p-6">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 bg-yellow-500 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-yellow-800">Cost Impact</h3>
                    <p className="text-xs text-yellow-600">Monthly Loss</p>
                  </div>
                </div>
                <div className="text-2xl font-bold text-yellow-800">₹{(totalCostImpact/1000).toFixed(0)}K</div>
                <div className="text-xs text-yellow-600 mt-1">@ ₹95 per liter</div>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl shadow-lg border border-green-200 p-6">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 bg-[#059669] rounded-lg flex items-center justify-center">
                    <Zap className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-green-800">Avg Efficiency</h3>
                    <p className="text-xs text-green-900">Fleet Performance</p>
                  </div>
                </div>
                <div className="text-2xl font-bold text-green-800">{avgEfficiency.toFixed(1)}%</div>
                <div className="text-xs text-green-900 mt-1">operational efficiency</div>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl shadow-lg border border-blue-200 p-6">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                    <Clock className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-blue-800">Utilization</h3>
                    <p className="text-xs text-blue-600">Equipment Usage</p>
                  </div>
                </div>
                <div className="text-2xl font-bold text-blue-800">{avgUtilization.toFixed(1)}%</div>
                <div className="text-xs text-blue-600 mt-1">average utilization</div>
              </div>

              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl shadow-lg border border-purple-200 p-6">
                <div className="flex items-center space-x-3 mb-3">
                  <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-purple-800">High Risk</h3>
                    <p className="text-xs text-purple-600">Equipment Count</p>
                  </div>
                </div>
                <div className="text-2xl font-bold text-purple-800">{highRiskEquipment}</div>
                <div className="text-xs text-purple-600 mt-1">need immediate attention</div>
              </div>
            </div>

            {/* Fleet Comparison (when Both tab is active) */}
            {activeTab === 'both' && (
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Fleet Performance Comparison</h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={fleetComparison}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="type" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="excess" fill="#FF6B6B" name="Excess Fuel (L)" />
                        <Bar dataKey="efficiency" fill="#4ECDC4" name="Efficiency %" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="space-y-4">
                    {fleetComparison.map((fleet, index) => (
                      <div key={index} className="bg-gray-50 rounded-lg p-4">
                        <h4 className="font-semibold text-gray-900 mb-2">{fleet.type}</h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Equipment Count:</span>
                            <span className="font-medium ml-2">{fleet.count}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Total Excess:</span>
                            <span className="font-medium ml-2">{fleet.excess}L</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Avg Efficiency:</span>
                            <span className="font-medium ml-2">{fleet.efficiency.toFixed(1)}%</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Cost Impact:</span>
                            <span className="font-medium ml-2">₹{(fleet.cost/1000).toFixed(0)}K</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Main Analytics Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Excess Consumption Chart */}
              <div className="lg:col-span-2 bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Equipment-wise Excess Consumption</h3>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setViewMode('pie')}
                      className={`px-3 py-1 rounded text-sm ${viewMode === 'pie' ? 'bg-blue-100 text-blue-800' : 'text-gray-600'}`}
                    >
                      Pie
                    </button>
                    <button
                      onClick={() => setViewMode('bar')}
                      className={`px-3 py-1 rounded text-sm ${viewMode === 'bar' ? 'bg-blue-100 text-blue-800' : 'text-gray-600'}`}
                    >
                      Bar
                    </button>
                  </div>
                </div>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    {viewMode === 'pie' ? (
                      <PieChart>
                        <Pie
                          data={processedData.slice(0, 8)}
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                          label={({ value, percentage }) => percentage > 5 ? `${value}L` : ''}
                        >
                          {processedData.slice(0, 8).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                      </PieChart>
                    ) : (
                      <BarChart data={processedData.slice(0, 8)}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="displayName" angle={-45} textAnchor="end" height={100} />
                        <YAxis />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="value" fill="#8884d8">
                          {processedData.slice(0, 8).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Performance Metrics */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics</h3>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={processedData.slice(0, 6).map(item => ({
                      name: item.displayName.split(' ')[0],
                      efficiency: item.efficiency,
                      utilization: item.utilizationRate,
                      maintenance: item.maintenanceScore,
                      rating: item.operatorRating * 20
                    }))}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="name" />
                      <PolarRadiusAxis angle={90} domain={[0, 100]} />
                      <Radar name="Efficiency" dataKey="efficiency" stroke="#059669" fill="#059669" fillOpacity={0.1} />
                      <Radar name="Utilization" dataKey="utilization" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.1} />
                      <Radar name="Maintenance" dataKey="maintenance" stroke="#6366F1" fill="#6366F1" fillOpacity={0.1} />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Trend Analysis */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Fuel Consumption Trends</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    {activeTab === 'both' ? (
                      <>
                        <Line type="monotone" dataKey="own" stroke="#059669" strokeWidth={2} name="Own Fleet" />
                        <Line type="monotone" dataKey="hired" stroke="#F59E0B" strokeWidth={2} name="Hired Fleet" />
                        <Line type="monotone" dataKey="both" stroke="#6366F1" strokeWidth={2} name="Combined" />
                      </>
                    ) : (
                      <Line type="monotone" dataKey={activeTab} stroke={fleetColors[activeTab]} strokeWidth={2} name={`${activeTab.charAt(0).toUpperCase()}${activeTab.slice(1)} Fleet`} />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Detailed Equipment Table */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Equipment Performance Details</h3>
                <div className="flex items-center space-x-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <select className="text-sm border border-gray-300 rounded px-2 py-1">
                    <option>All Equipment</option>
                    <option>High Risk</option>
                    <option>Low Efficiency</option>
                  </select>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-900">Equipment</th>
                      <th className="text-right py-3 px-4 font-semibold text-gray-900">Excess (L)</th>
                      <th className="text-right py-3 px-4 font-semibold text-gray-900">Efficiency</th>
                      <th className="text-right py-3 px-4 font-semibold text-gray-900">Utilization</th>
                      <th className="text-right py-3 px-4 font-semibold text-gray-900">Risk Score</th>
                      <th className="text-center py-3 px-4 font-semibold text-gray-900">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {processedData.slice(0, 10).map((item, index) => (
                      <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-4 h-4 rounded-full" style={{ backgroundColor: item.color }}></div>
                            <div>
                              <div className="font-medium text-gray-900">{item.displayName}</div>
                              <div className="text-sm text-gray-500">{item.location} • {item.projectType}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="font-medium text-gray-900">{item.value}</div>
                          <div className="text-sm text-red-600">₹{(item.costImpact/1000).toFixed(1)}K</div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className={`font-medium ${item.efficiency >= 85 ? 'text-green-900' : item.efficiency >= 70 ? 'text-yellow-600' : 'text-red-600'}`}>
                            {item.efficiency}%
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className={`font-medium ${item.utilizationRate >= 80 ? 'text-green-900' : item.utilizationRate >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                            {item.utilizationRate}%
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className={`font-medium ${item.riskScore <= 30 ? 'text-green-900' : item.riskScore <= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                            {item.riskScore}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-center">
                          <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                            item.severity === 'high' ? 'bg-red-100 text-red-700' :
                            item.severity === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                            'bg-green-100 text-green-700'
                          }`}>
                            {item.severity.toUpperCase()}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Strategic Insights & Recommendations */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Cost Optimization Opportunities */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Target className="w-5 h-5 text-green-900" />
                  <h3 className="text-lg font-semibold text-gray-900">Cost Optimization Opportunities</h3>
                </div>
                <div className="space-y-4">
                  <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                    <h4 className="font-semibold text-green-800 mb-2">Immediate Actions (0-30 days)</h4>
                    <ul className="text-sm text-green-700 space-y-1">
                      <li>• Optimize {processedData[0]?.displayName} operations - Save ₹{((processedData[0]?.costImpact * 0.3)/1000).toFixed(0)}K/month</li>
                      <li>• Implement driver training for hired fleet operators</li>
                      <li>• Review fuel quality at {processedData.filter(item => item.severity === 'high').length} high-risk sites</li>
                      <li>• Install real-time monitoring on top 5 fuel consumers</li>
                    </ul>
                  </div>
                  <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <h4 className="font-semibold text-blue-800 mb-2">Medium-term Strategy (1-6 months)</h4>
                    <ul className="text-sm text-blue-700 space-y-1">
                      <li>• Renegotiate hired fleet contracts with efficiency clauses</li>
                      <li>• Upgrade maintenance protocols for aging equipment</li>
                      <li>• Deploy predictive maintenance systems</li>
                      <li>• Establish performance benchmarks by project type</li>
                    </ul>
                  </div>
                </div>
                
                <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Potential Monthly Savings:</span>
                    <span className="font-bold text-green-900">₹{((totalCostImpact * 0.25)/1000).toFixed(0)}K - ₹{((totalCostImpact * 0.4)/1000).toFixed(0)}K</span>
                  </div>
                </div>
              </div>

              {/* Fleet Performance Insights */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Award className="w-5 h-5 text-blue-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Strategic Fleet Insights</h3>
                </div>
                
                <div className="space-y-4">
                  {/* Fleet Type Analysis */}
                  {activeTab === 'both' && (
                    <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                      <h4 className="font-semibold text-yellow-800 mb-2">Fleet Type Analysis</h4>
                      <div className="text-sm text-yellow-700 space-y-1">
                        <p>• Hired fleet shows {((fleetComparison[1]?.excess / fleetComparison[1]?.count) - (fleetComparison[0]?.excess / fleetComparison[0]?.count)).toFixed(1)}L higher excess per unit</p>
                        <p>• Own fleet operates at {(fleetComparison[0]?.efficiency - fleetComparison[1]?.efficiency).toFixed(1)}% better efficiency</p>
                        <p>• Consider increasing own fleet ratio for long-term projects</p>
                      </div>
                    </div>
                  )}
                  
                  {/* Equipment Performance */}
                  <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                    <h4 className="font-semibold text-purple-800 mb-2">Equipment Performance</h4>
                    <div className="text-sm text-purple-700 space-y-1">
                      <p>• {processedData.filter(item => item.efficiency > 85).length} units performing above 85% efficiency</p>
                      <p>• {processedData.filter(item => item.utilizationRate < 60).length} units underutilized (&lt;60%)</p>
                      <p>• {processedData.filter(item => item.age > 5).length} units over 5 years old need attention</p>
                    </div>
                  </div>

                  {/* Operational Insights */}
                  <div className="bg-indigo-50 rounded-lg p-4 border border-indigo-200">
                    <h4 className="font-semibold text-indigo-800 mb-2">Operational Insights</h4>
                    <div className="text-sm text-indigo-700 space-y-1">
                      <p>• Peak consumption in {trendData.reduce((max, curr) => curr[activeTab] > max[activeTab] ? curr : max).month}</p>
                      <p>• {processedData.filter(item => item.projectType === 'Highway').length} highway projects show higher efficiency</p>
                      <p>• Operator rating correlates with {((processedData.filter(item => item.operatorRating >= 4).reduce((sum, item) => sum + item.efficiency, 0) / processedData.filter(item => item.operatorRating >= 4).length) - avgEfficiency).toFixed(1)}% better performance</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Executive Summary */}
            <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-xl shadow-lg border border-gray-700 p-6 text-white">
              <div className="flex items-center space-x-2 mb-4">
                <Settings className="w-5 h-5 text-yellow-400" />
                <h3 className="text-lg font-semibold">Executive Summary - {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} Fleet</h3>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-semibold text-yellow-400 mb-2">Current Status</h4>
                  <div className="text-sm space-y-1 text-gray-300">
                    <p>• Total excess fuel: {totalExcess.toLocaleString()} liters</p>
                    <p>• Monthly financial impact: ₹{(totalCostImpact/1000).toFixed(0)}K</p>
                    <p>• Average fleet efficiency: {avgEfficiency.toFixed(1)}%</p>
                    <p>• Equipment utilization: {avgUtilization.toFixed(1)}%</p>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold text-yellow-400 mb-2">Key Risks</h4>
                  <div className="text-sm space-y-1 text-gray-300">
                    <p>• {highRiskEquipment} high-risk equipment units</p>
                    <p>• {processedData.filter(item => item.efficiency < 70).length} units below 70% efficiency</p>
                    <p>• {processedData.filter(item => item.lastMaintenance > 60).length} units overdue for maintenance</p>
                    <p>• Hired fleet 30% less efficient than owned</p>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold text-yellow-400 mb-2">Strategic Actions</h4>
                  <div className="text-sm space-y-1 text-gray-300">
                    <p>• Immediate cost savings: ₹{((totalCostImpact * 0.25)/1000).toFixed(0)}K/month</p>
                    <p>• Efficiency improvement target: +15%</p>
                    <p>• ROI on monitoring systems: 8-12 months</p>
                    <p>• Fleet optimization completion: Q3 2024</p>
                  </div>
                </div>
              </div>
              
              <div className="mt-4 pt-4 border-t border-gray-700">
                <p className="text-sm text-gray-400">
                  <strong>Recommendation:</strong> Priority focus on hired fleet optimization and implementation of real-time monitoring systems. 
                  Expected ROI of 300% within 18 months through operational efficiency improvements.
                </p>
              </div>
            </div>

          </>
        )}
      </div>
    </div>
  );
};

export default ExcessFuelConsumption;