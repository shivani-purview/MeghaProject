import React, { useState, useEffect, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { AlertTriangle, TrendingUp, TrendingDown, Settings, Search, Filter, ArrowUpDown, Calendar, Fuel, Download, Eye } from 'lucide-react';

const NormsVsConsumption = () => {
  const [selectedUnit, setSelectedUnit] = useState('lithr');
  const [selectedPeriod, setSelectedPeriod] = useState('7days');
  const [selectedVehicleCategory, setSelectedVehicleCategory] = useState('all');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('all'); // New filter for status
  const [thresholdValue, setThresholdValue] = useState(5);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState('');
  const [sortDirection, setSortDirection] = useState('asc');
  const [showAllVehicles, setShowAllVehicles] = useState(false);

  // Generate realistic dummy data based on vehicle type and unit
  const generateDummyData = () => {
    const vehicleCategories = [
      { name: 'Loader', unit: 'lithr', baseNorm: 12, movingVehicle: false },
      { name: 'Tipper', unit: 'litkm', baseNorm: 8, movingVehicle: true },
      { name: 'Crane', unit: 'lithr', baseNorm: 15, movingVehicle: false },
      { name: 'Bulldozer', unit: 'lithr', baseNorm: 18, movingVehicle: false },
      { name: 'Grader', unit: 'litkm', baseNorm: 10, movingVehicle: true },
      { name: 'Excavator', unit: 'lithr', baseNorm: 16, movingVehicle: false }
    ];

    const vehicleData = [];
    let serialNumber = 1;

    // Generate vehicle data for each category
    vehicleCategories.forEach(category => {
      const vehicleCount = Math.floor(Math.random() * 20) + 15; // 15-35 vehicles per category
      
      for (let i = 1; i <= vehicleCount; i++) {
        const normConsumption = category.baseNorm + (Math.random() - 0.5) * 4; // ±2 variation in norm
        const actualConsumption = normConsumption + (Math.random() - 0.5) * (thresholdValue * 2.5); // Realistic variance
        const variance = actualConsumption - normConsumption;
        const status = Math.abs(variance) <= thresholdValue ? 'OK' : 
                      variance > thresholdValue ? 'Above' : 'Below';
        
        vehicleData.push({
          id: serialNumber,
          vehicleNumber: `KA-${String(Math.floor(Math.random() * 20) + 1).padStart(2, '0')}-${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}-${Math.floor(Math.random() * 9000) + 1000}`,
          category: category.name,
          unit: category.unit,
          normConsumption: parseFloat(normConsumption.toFixed(1)),
          actualConsumption: parseFloat(actualConsumption.toFixed(1)),
          variance: parseFloat(variance.toFixed(1)),
          variancePercent: parseFloat(((variance / normConsumption) * 100).toFixed(1)),
          status: status,
          totalFuelUsed: parseFloat((actualConsumption * (Math.floor(Math.random() * 200) + 100)).toFixed(1)),
          lastUpdated: new Date(Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)).toISOString()
        });
        serialNumber++;
      }
    });

    // Calculate accurate category-wise analytics
    const categoryAnalytics = vehicleCategories.map(category => {
      const categoryVehicles = vehicleData.filter(v => v.category === category.name);
      const totalVariance = categoryVehicles.reduce((sum, v) => sum + Math.abs(v.variance), 0);
      const avgVariance = totalVariance / categoryVehicles.length;
      const aboveThreshold = categoryVehicles.filter(v => v.status === 'Above').length;
      const belowThreshold = categoryVehicles.filter(v => v.status === 'Below').length;
      const okCount = categoryVehicles.filter(v => v.status === 'OK').length;

      return {
        category: category.name,
        unit: category.unit,
        totalVehicles: categoryVehicles.length,
        avgVariance: parseFloat(avgVariance.toFixed(1)),
        aboveThreshold,
        belowThreshold,
        okCount,
        totalFuelWaste: parseFloat((totalVariance * 100).toFixed(1))
      };
    }).sort((a, b) => b.avgVariance - a.avgVariance);

    // Calculate accurate summary statistics
    const summary = {
      totalVehicles: vehicleData.length,
      okCount: vehicleData.filter(v => v.status === 'OK').length,
      aboveCount: vehicleData.filter(v => v.status === 'Above').length,
      belowCount: vehicleData.filter(v => v.status === 'Below').length,
      totalFuelWaste: categoryAnalytics.reduce((sum, cat) => sum + cat.totalFuelWaste, 0)
    };

    return {
      vehicles: vehicleData,
      analytics: categoryAnalytics,
      summary: summary
    };
  };

  const [data, setData] = useState(generateDummyData());

  // Recalculate data when threshold changes
  useEffect(() => {
    setData(generateDummyData());
  }, [thresholdValue]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'OK': return 'text-green-600 bg-green-50';
      case 'Above': return 'text-red-600 bg-red-50';
      case 'Below': return 'text-blue-600 bg-blue-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getVarianceColor = (variance) => {
    if (Math.abs(variance) <= thresholdValue) return 'text-green-600';
    return variance > 0 ? 'text-red-600' : 'text-blue-600';
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleCardClick = (cardType) => {
    setSelectedStatusFilter(cardType);
    setSelectedVehicleCategory('all');
    setShowAllVehicles(false);
    
    setTimeout(() => {
      const chartElement = document.getElementById('analytics-chart');
      if (chartElement) {
        chartElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const handleBarClick = (clickedData) => {
    setSelectedVehicleCategory(clickedData.category);
    setShowAllVehicles(false);
    
    setTimeout(() => {
      const tableElement = document.getElementById('vehicles-table');
      if (tableElement) {
        tableElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const filteredAndSortedVehicles = useMemo(() => {
    let vehicles = data.vehicles;
    
    // Filter by unit type
    vehicles = vehicles.filter(v => v.unit === selectedUnit);
    
    // Filter by status
    if (selectedStatusFilter !== 'all') {
      vehicles = vehicles.filter(v => v.status === selectedStatusFilter);
    }
    
    // Filter by category
    if (selectedVehicleCategory !== 'all') {
      vehicles = vehicles.filter(v => v.category === selectedVehicleCategory);
    }
    
    // Filter by search query
    if (searchQuery && !showAllVehicles) {
      vehicles = vehicles.filter(v => 
        v.vehicleNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.category.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    // Sort
    if (sortField) {
      vehicles.sort((a, b) => {
        let aVal = a[sortField];
        let bVal = b[sortField];
        
        if (typeof aVal === 'string') {
          aVal = aVal.toLowerCase();
          bVal = bVal.toLowerCase();
        }
        
        if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }
    
    return vehicles;
  }, [data.vehicles, selectedUnit, selectedStatusFilter, selectedVehicleCategory, searchQuery, sortField, sortDirection, showAllVehicles]);

  const filteredAnalytics = useMemo(() => {
    let analytics = data.analytics.filter(cat => cat.unit === selectedUnit);
    
    if (selectedStatusFilter !== 'all') {
      // Filter analytics based on status filter
      analytics = analytics.map(cat => {
        const categoryVehicles = data.vehicles.filter(v => 
          v.category === cat.category && 
          v.unit === selectedUnit &&
          v.status === selectedStatusFilter
        );
        
        if (categoryVehicles.length === 0) {
          return { ...cat, totalVehicles: 0, avgVariance: 0 };
        }
        
        const totalVariance = categoryVehicles.reduce((sum, v) => sum + Math.abs(v.variance), 0);
        return {
          ...cat,
          totalVehicles: categoryVehicles.length,
          avgVariance: parseFloat((totalVariance / categoryVehicles.length).toFixed(1))
        };
      }).filter(cat => cat.totalVehicles > 0)
        .sort((a, b) => b.avgVariance - a.avgVariance);
    }
    
    return analytics;
  }, [data.analytics, data.vehicles, selectedUnit, selectedStatusFilter]);

  const filteredSummary = useMemo(() => {
    const unitVehicles = data.vehicles.filter(v => v.unit === selectedUnit);
    
    return {
      totalVehicles: unitVehicles.length,
      okCount: unitVehicles.filter(v => v.status === 'OK').length,
      aboveCount: unitVehicles.filter(v => v.status === 'Above').length,
      belowCount: unitVehicles.filter(v => v.status === 'Below').length,
      totalFuelWaste: unitVehicles.reduce((sum, v) => sum + Math.abs(v.variance) * 100, 0)
    };
  }, [data.vehicles, selectedUnit]);

  const handleViewAll = () => {
    setShowAllVehicles(true);
    setSelectedVehicleCategory('all');
    setSelectedStatusFilter('all');
    setSearchQuery('');
  };

  const handleClearAllFilters = () => {
    setSelectedVehicleCategory('all');
    setSelectedStatusFilter('all');
    setSearchQuery('');
    setShowAllVehicles(false);
  };

  const getChartTitle = () => {
    let title = 'Fuel Variance by Vehicle Category';
    if (selectedStatusFilter !== 'all') {
      const statusNames = {
        'OK': 'Within Threshold',
        'Above': 'Above Threshold', 
        'Below': 'Below Threshold'
      };
      title = `${statusNames[selectedStatusFilter]} Vehicles - ${title}`;
    }
    return title;
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-xl">
          <p className="font-semibold text-gray-900 mb-2">{`Category: ${label}`}</p>
          <p className="text-sm text-gray-600">{`Vehicles: ${data.totalVehicles}`}</p>
          <p className="text-sm text-gray-600">{`Unit: ${selectedUnit === 'lithr' ? 'L/hr' : 'Km/L'}`}</p>
          <div className="mt-2 pt-2 border-t">
            <p className="text-xs text-blue-600 font-medium">Click to filter table by this category</p>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 space-y-4 lg:space-y-0">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Norms Vs Consumption</h2>
            <p className="text-sm text-gray-500">
              Fleet fuel efficiency monitoring system
              <span className="ml-2 inline-flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-1"></div>
                Live
              </span>
            </p>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">Unit:</label>
            <select 
              value={selectedUnit}
              onChange={(e) => setSelectedUnit(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="lithr">Liters/Hour (L/hr)</option>
              <option value="litkm">Kilometer/Liter (Km/L)</option>
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <select 
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="7days">Past 7 days</option>
              <option value="30days">Past 30 days</option>
              <option value="90days">Past 90 days</option>
            </select>
          </div>
        </div>
      </div>

      {/* Threshold Settings */}
      {/* <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Settings className="w-5 h-5 text-blue-600" />
            <div>
              <h3 className="text-sm font-medium text-blue-900">Threshold Configuration</h3>
              <p className="text-xs text-blue-700">Set acceptable variance range for fuel consumption</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <label className="text-sm font-medium text-blue-900">Threshold (±{selectedUnit === 'lithr' ? 'L/hr' : 'Km/L'}):</label>
            <input
              type="number"
              min="1"
              max="20"
              value={thresholdValue}
              onChange={(e) => setThresholdValue(Number(e.target.value))}
              className="w-20 px-3 py-2 border border-blue-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div> */}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div 
          onClick={() => handleCardClick('OK')}
          className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200 shadow-lg cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600 mb-2">Within Threshold</p>
              <p className="text-3xl font-bold text-green-900">{filteredSummary.okCount}</p>
              <p className="text-xs text-green-600 mt-2">{Math.round((filteredSummary.okCount / filteredSummary.totalVehicles) * 100)}% of fleet</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
              <TrendingUp className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        <div 
          onClick={() => handleCardClick('Above')}
          className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-6 border border-red-200 shadow-lg cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-600 mb-2">Above Threshold</p>
              <p className="text-3xl font-bold text-red-900">{filteredSummary.aboveCount}</p>
              <p className="text-xs text-red-600 mt-2">High consumption</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
              <AlertTriangle className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        <div 
          onClick={() => handleCardClick('Below')}
          className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200 shadow-lg cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600 mb-2">Below Threshold</p>
              <p className="text-3xl font-bold text-blue-900">{filteredSummary.belowCount}</p>
              <p className="text-xs text-blue-600 mt-2">Low consumption</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <TrendingDown className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        <div 
          onClick={() => handleCardClick('all')}
          className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200 shadow-lg cursor-pointer hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600 mb-2">Total Fleet</p>
              <p className="text-3xl font-bold text-purple-900">{filteredSummary.totalVehicles}</p>
              <p className="text-xs text-purple-600 mt-2">Active vehicles</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <Fuel className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Chart */}
      <div id="analytics-chart" className="mb-8">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-lg">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 lg:mb-0">
              {getChartTitle()} ({selectedUnit === 'lithr' ? 'L/hr' : 'Km/L'})
            </h3>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Status Filter:</span>
                <select 
                  value={selectedStatusFilter}
                  onChange={(e) => setSelectedStatusFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Status</option>
                  <option value="OK">Within Threshold</option>
                  <option value="Above">Above Threshold</option>
                  <option value="Below">Below Threshold</option>
                </select>
              </div>
              {(selectedStatusFilter !== 'all' || selectedVehicleCategory !== 'all') && (
                <button 
                  onClick={handleClearAllFilters}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={filteredAnalytics}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="category" 
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <YAxis tick={{ fontSize: 12 }} label={{ value: `Avg Variance (${selectedUnit === 'lithr' ? 'L/hr' : 'Km/L'})`, angle: -90, position: 'insideLeft', dy: 50 }} />
                <Tooltip content={<CustomTooltip />} />
                <Bar 
                  dataKey="avgVariance" 
                  fill="#3b82f6" 
                  radius={[4, 4, 0, 0]}
                  cursor="pointer"
                  onClick={handleBarClick}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600 bg-blue-50 border border-blue-200 rounded-lg p-3">
              💡 <strong>Pro Tip:</strong> Chart shows vehicles for {selectedUnit === 'lithr' ? 'stationary equipment (L/hr)' : 'moving vehicles (Km/L)'}. Click on any bar to filter the table below.
            </p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 space-y-4 lg:space-y-0">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search vehicles..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full lg:w-64"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Vehicle Category:</span>
            <select 
              value={selectedVehicleCategory}
              onChange={(e) => setSelectedVehicleCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Categories</option>
              {filteredAnalytics.map(cat => (
                <option key={cat.category} value={cat.category}>{cat.category}</option>
              ))}
            </select>
          </div>
          
          {(selectedVehicleCategory !== 'all' || selectedStatusFilter !== 'all') && (
            <div className="flex items-center space-x-2">
              {selectedStatusFilter !== 'all' && (
                <div className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                  Status: {selectedStatusFilter === 'OK' ? 'Within Threshold' : selectedStatusFilter === 'Above' ? 'Above Threshold' : 'Below Threshold'}
                </div>
              )}
              {selectedVehicleCategory !== 'all' && (
                <div className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                  Category: {selectedVehicleCategory}
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-3">
          <button 
            onClick={handleViewAll}
            className="flex items-center space-x-1 px-4 py-2 text-blue-600 hover:text-blue-800 text-sm font-medium bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span>View All ({data.vehicles.filter(v => v.unit === selectedUnit).length})</span>
          </button>
        </div>
      </div>

      {/* Vehicles Table */}
      <div id="vehicles-table" className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        {filteredAndSortedVehicles.length === 0 ? (
          <div className="p-12 text-center">
            <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Found</h3>
            <p className="text-sm text-gray-500">No vehicles match your current filter criteria.</p>
            <button 
              onClick={handleViewAll}
              className="mt-4 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-full">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('id')}
                      className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                    >
                      <span>S.No</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('vehicleNumber')}
                      className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                    >
                      <span>Vehicle Number</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('category')}
                      className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                    >
                      <span>Category</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('normConsumption')}
                      className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                    >
                      <span>Norm ({selectedUnit === 'lithr' ? 'L/hr' : 'Km/L'})</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('actualConsumption')}
                      className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                    >
                      <span>Actual ({selectedUnit === 'lithr' ? 'L/hr' : 'Km/L'})</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('variance')}
                      className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                    >
                      <span>Variance</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('status')}
                      className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                    >
                      <span>Status</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {filteredAndSortedVehicles.map((vehicle, index) => (
                  <tr key={vehicle.id} className="hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-25 transition-all duration-200">
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span className="text-sm font-bold text-gray-900">{index + 1}</span>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span className="text-sm font-semibold text-gray-900">{vehicle.vehicleNumber}</span>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span className="text-sm font-semibold text-gray-900">{vehicle.category}</span>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span className="text-sm font-medium text-gray-900">{vehicle.normConsumption}</span>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span className="text-sm font-medium text-gray-900">{vehicle.actualConsumption}</span>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className={`text-sm font-bold ${getVarianceColor(vehicle.variance)}`}>
                          {vehicle.variance > 0 ? '+' : ''}{vehicle.variance}
                        </span>
                        <span className={`text-xs ${getVarianceColor(vehicle.variance)}`}>
                          ({vehicle.variancePercent > 0 ? '+' : ''}{vehicle.variancePercent}%)
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(vehicle.status)}`}>
                        {vehicle.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-200 flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-2 lg:space-y-0">
        <p className="text-xs text-gray-500">
          Showing <span className="font-semibold">{filteredAndSortedVehicles.length}</span> of <span className="font-semibold">{data.vehicles.filter(v => v.unit === selectedUnit).length}</span> vehicles
          • Unit: {selectedUnit === 'lithr' ? 'L/hr' : 'Km/L'}
          • Threshold: ±{thresholdValue} {selectedUnit === 'lithr' ? 'L/hr' : 'Km/L'}
          • Last updated: {new Date().toLocaleString()}
        </p>
        <div className="flex items-center space-x-4 text-xs text-gray-500">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Real-time monitoring active</span>
          </div>
          <span>•</span>
          <span>Fleet Management System</span>
        </div>
      </div>
    </div>
  );
};

export default NormsVsConsumption;