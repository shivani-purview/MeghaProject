import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line, PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { AlertTriangle, TrendingUp, TrendingDown, Activity, Fuel, Truck, Calendar } from 'lucide-react';

const NormsVsConsumption = () => {
  const [selectedFilter, setSelectedFilter] = useState('both');
  const [timeRange, setTimeRange] = useState('monthly');

  // Sample data with realistic fuel consumption metrics
  const fuelData = {
    monthly: [
      { 
        month: 'Jan 2024', 
        ownActual: 8.2, ownNorm: 7.5, ownVehicles: 25,
        hiredActual: 9.1, hiredNorm: 8.0, hiredVehicles: 15,
        totalDistance: 45000, totalFuelCost: 380000
      },
      { 
        month: 'Feb 2024', 
        ownActual: 7.8, ownNorm: 7.5, ownVehicles: 25,
        hiredActual: 8.8, hiredNorm: 8.0, hiredVehicles: 18,
        totalDistance: 48000, totalFuelCost: 395000
      },
      { 
        month: 'Mar 2024', 
        ownActual: 8.5, ownNorm: 7.5, ownVehicles: 27,
        hiredActual: 9.3, hiredNorm: 8.0, hiredVehicles: 20,
        totalDistance: 52000, totalFuelCost: 425000
      },
      { 
        month: 'Apr 2024', 
        ownActual: 7.6, ownNorm: 7.5, ownVehicles: 28,
        hiredActual: 8.5, hiredNorm: 8.0, hiredVehicles: 22,
        totalDistance: 55000, totalFuelCost: 445000
      },
      { 
        month: 'May 2024', 
        ownActual: 8.9, ownNorm: 7.5, ownVehicles: 30,
        hiredActual: 9.8, hiredNorm: 8.0, hiredVehicles: 25,
        totalDistance: 58000, totalFuelCost: 485000
      }
    ]
  };

  // Alert configurations
  const alertThresholds = {
    critical: 1.5, // >1.5 L/km above norm
    warning: 1.0,  // >1.0 L/km above norm
    acceptable: 0.5 // Within 0.5 L/km of norm
  };

  // Calculate metrics based on selected filter
  const processedData = useMemo(() => {
    return fuelData[timeRange].map(item => {
      const data = { ...item };
      
      // Calculate variances
      data.ownVariance = item.ownActual - item.ownNorm;
      data.hiredVariance = item.hiredActual - item.hiredNorm;
      data.ownVariancePercent = ((item.ownActual - item.ownNorm) / item.ownNorm * 100);
      data.hiredVariancePercent = ((item.hiredActual - item.hiredNorm) / item.hiredNorm * 100);
      
      // Status classification
      data.ownStatus = Math.abs(data.ownVariance) <= alertThresholds.acceptable ? 'OK' : 
                      Math.abs(data.ownVariance) <= alertThresholds.warning ? 'Warning' : 'Critical';
      data.hiredStatus = Math.abs(data.hiredVariance) <= alertThresholds.acceptable ? 'OK' : 
                        Math.abs(data.hiredVariance) <= alertThresholds.warning ? 'Warning' : 'Critical';
      
      return data;
    });
  }, [timeRange]);

  // Latest month data for KPIs
  const latestData = processedData[processedData.length - 1];
  
  // Fleet composition data
  const fleetData = [
    { name: 'Own Fleet', value: latestData.ownVehicles, color: '#8B5CF6' },
    { name: 'Hired Fleet', value: latestData.hiredVehicles, color: '#06B6D4' }
  ];

  // Efficiency metrics
  const efficiencyMetrics = useMemo(() => {
    const totalOwnVariance = processedData.reduce((sum, item) => sum + item.ownVariance, 0);
    const totalHiredVariance = processedData.reduce((sum, item) => sum + item.hiredVariance, 0);
    const avgOwnEfficiency = processedData.reduce((sum, item) => sum + item.ownActual, 0) / processedData.length;
    const avgHiredEfficiency = processedData.reduce((sum, item) => sum + item.hiredActual, 0) / processedData.length;
    
    return {
      ownTrend: totalOwnVariance > 0 ? 'increasing' : 'decreasing',
      hiredTrend: totalHiredVariance > 0 ? 'increasing' : 'decreasing',
      avgOwnEfficiency: avgOwnEfficiency.toFixed(1),
      avgHiredEfficiency: avgHiredEfficiency.toFixed(1),
      costImpact: (totalOwnVariance + totalHiredVariance) * 50000 // Estimated cost impact
    };
  }, [processedData]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'OK': return 'text-green-600 bg-green-50';
      case 'Warning': return 'text-yellow-600 bg-yellow-50';
      case 'Critical': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getFilteredChartData = () => {
    if (selectedFilter === 'both') return processedData;
    return processedData.map(item => ({
      ...item,
      ...(selectedFilter === 'own' ? {
        hiredActual: null,
        hiredNorm: null
      } : {
        ownActual: null,
        ownNorm: null
      })
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Norms Vs Consumption</h1>
            <p className="text-gray-600 mt-1">Fleet Operations</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <Calendar className="w-4 h-4" />
              <span>Last Updated: {new Date().toLocaleDateString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Global Filter Tabs */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setSelectedFilter('both')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedFilter === 'both'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Both Fleets
          </button>
          <button
            onClick={() => setSelectedFilter('own')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedFilter === 'own'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Own Fleet
          </button>
          <button
            onClick={() => setSelectedFilter('hired')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedFilter === 'hired'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Hired Fleet
          </button>
        </div>
        
        <div className="flex items-center space-x-2">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="monthly">Monthly View</option>
            <option value="quarterly">Quarterly View</option>
          </select>
        </div>
      </div>

      {/* Executive KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Fleet Efficiency</p>
              <p className="text-2xl font-bold text-gray-900">
                {selectedFilter === 'both' 
                  ? ((parseFloat(efficiencyMetrics.avgOwnEfficiency) + parseFloat(efficiencyMetrics.avgHiredEfficiency)) / 2).toFixed(1)
                  : selectedFilter === 'own' 
                    ? efficiencyMetrics.avgOwnEfficiency
                    : efficiencyMetrics.avgHiredEfficiency
                } L/km
              </p>
              <p className="text-xs text-gray-500">Average consumption</p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <Fuel className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Fleet Size</p>
              <p className="text-2xl font-bold text-gray-900">
                {selectedFilter === 'both' 
                  ? latestData.ownVehicles + latestData.hiredVehicles
                  : selectedFilter === 'own' 
                    ? latestData.ownVehicles
                    : latestData.hiredVehicles
                } Units
              </p>
              <p className="text-xs text-gray-500">Active vehicles</p>
            </div>
            <div className="p-3 bg-cyan-100 rounded-full">
              <Truck className="w-6 h-6 text-cyan-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Monthly Distance</p>
              <p className="text-2xl font-bold text-gray-900">
                {(latestData.totalDistance / 1000).toFixed(0)}K km
              </p>
              <p className="text-xs text-gray-500">Current month</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Activity className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Fuel Cost Impact</p>
              <p className="text-2xl font-bold text-gray-900">
                ₹{Math.abs(efficiencyMetrics.costImpact / 1000).toFixed(0)}K
              </p>
              <p className={`text-xs flex items-center ${efficiencyMetrics.costImpact > 0 ? 'text-red-500' : 'text-green-500'}`}>
                {efficiencyMetrics.costImpact > 0 ? 'Over budget' : 'Under budget'}
              </p>
            </div>
            <div className={`p-3 rounded-full ${efficiencyMetrics.costImpact > 0 ? 'bg-red-100' : 'bg-green-100'}`}>
              {efficiencyMetrics.costImpact > 0 ? 
                <TrendingUp className={`w-6 h-6 ${efficiencyMetrics.costImpact > 0 ? 'text-red-600' : 'text-green-600'}`} /> :
                <TrendingDown className="w-6 h-6 text-green-600" />
              }
            </div>
          </div>
        </div>
      </div>

      {/* Alert Summary */}
      <div className="bg-white rounded-lg shadow mb-8 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <AlertTriangle className="w-5 h-5 mr-2 text-orange-500" />
          Performance Alerts & Status Summary
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(selectedFilter === 'both' || selectedFilter === 'own') && (
            <div className="border rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3">Own Fleet Status</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Current Efficiency:</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(latestData.ownStatus)}`}>
                    {latestData.ownActual} L/km ({latestData.ownStatus})
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Variance from Norm:</span>
                  <span className={`text-sm font-medium ${latestData.ownVariance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {latestData.ownVariance > 0 ? '+' : ''}{latestData.ownVariance.toFixed(1)} L/km 
                    ({latestData.ownVariancePercent.toFixed(1)}%)
                  </span>
                </div>
              </div>
            </div>
          )}
          
          {(selectedFilter === 'both' || selectedFilter === 'hired') && (
            <div className="border rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3">Hired Fleet Status</h4>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Current Efficiency:</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(latestData.hiredStatus)}`}>
                    {latestData.hiredActual} L/km ({latestData.hiredStatus})
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Variance from Norm:</span>
                  <span className={`text-sm font-medium ${latestData.hiredVariance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                    {latestData.hiredVariance > 0 ? '+' : ''}{latestData.hiredVariance.toFixed(1)} L/km 
                    ({latestData.hiredVariancePercent.toFixed(1)}%)
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Fuel Consumption Trend */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Fuel Consumption Trend (L/km)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={getFilteredChartData()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip 
                formatter={(value, name) => [
                  typeof value === 'number' ? value.toFixed(1) : 'N/A',
                  name.includes('Actual') ? name.replace('Actual', 'Actual Consumption') : 
                  name.includes('Norm') ? name.replace('Norm', 'Standard Norm') : name
                ]}
              />
              <Legend />
              {(selectedFilter === 'both' || selectedFilter === 'own') && (
                <>
                  <Line type="monotone" dataKey="ownActual" stroke="#8B5CF6" strokeWidth={3} name="Own Fleet Actual" />
                  <Line type="monotone" dataKey="ownNorm" stroke="#8B5CF6" strokeDasharray="5 5" name="Own Fleet Norm" />
                </>
              )}
              {(selectedFilter === 'both' || selectedFilter === 'hired') && (
                <>
                  <Line type="monotone" dataKey="hiredActual" stroke="#06B6D4" strokeWidth={3} name="Hired Fleet Actual" />
                  <Line type="monotone" dataKey="hiredNorm" stroke="#06B6D4" strokeDasharray="5 5" name="Hired Fleet Norm" />
                </>
              )}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Fleet Composition */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Fleet Composition</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={fleetData}
                cx="50%"
                cy="50%"
                outerRadius={80}
                dataKey="value"
                label={({ name, value, percent }) => `${name}: ${value} (${(percent * 100).toFixed(0)}%)`}
              >
                {fleetData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Performance Variance Analysis */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Variance Analysis</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={getFilteredChartData()}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip 
              formatter={(value, name) => [
                typeof value === 'number' ? `${value.toFixed(1)} L/km` : 'N/A',
                name.includes('own') ? 'Own Fleet Variance' : 'Hired Fleet Variance'
              ]}
            />
            <Legend />
            {(selectedFilter === 'both' || selectedFilter === 'own') && (
              <Bar dataKey="ownVariance" fill="#8B5CF6" name="Own Fleet Variance" />
            )}
            {(selectedFilter === 'both' || selectedFilter === 'hired') && (
              <Bar dataKey="hiredVariance" fill="#06B6D4" name="Hired Fleet Variance" />
            )}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Actionable Insights */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Executive Insights & Recommendations</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900">Key Findings:</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• Hired fleet shows {((latestData.hiredActual - latestData.ownActual) / latestData.ownActual * 100).toFixed(1)}% higher fuel consumption than own fleet</li>
              <li>• Current month variance: Own fleet {latestData.ownVariancePercent.toFixed(1)}%, Hired fleet {latestData.hiredVariancePercent.toFixed(1)}%</li>
              <li>• Total potential monthly savings: ₹{Math.abs(efficiencyMetrics.costImpact / 1000).toFixed(0)}K through optimization</li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="font-medium text-gray-900">Recommended Actions:</h4>
            <ul className="space-y-2 text-sm text-gray-600">
              <li>• Implement driver training program for high-variance vehicles</li>
              <li>• Review and renegotiate hired fleet contracts with performance clauses</li>
              <li>• Consider expanding own fleet to reduce dependency on hired vehicles</li>
              <li>• Install fuel monitoring systems for real-time tracking</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NormsVsConsumption;