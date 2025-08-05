import React, { useState, useMemo } from 'react';
import { Fuel, TrendingUp, TrendingDown, BarChart3, Activity, Download, Eye, Filter, Calendar, ArrowUpDown, PieChart } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart as RechartsPieChart, Cell, LineChart, Line, Area, AreaChart, Pie } from 'recharts';

const Consumption = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('7days');
  const [selectedView, setSelectedView] = useState('equipment');
  const [selectedFilter, setSelectedFilter] = useState('both'); // both, hired, own
  const [selectedMetric, setSelectedMetric] = useState('lit_hr');
  const [sortBy, setSortBy] = useState('consumption');
  const [sortOrder, setSortOrder] = useState('desc');
  const [recordsPerPage, setRecordsPerPage] = useState(10);
  
  const consumptionData = {
    totalConsumption: 8456,
    totalVehicles: 156,
    ownConsumption: 5200,
    hiredConsumption: 3256,
    ownVehicles: 98,
    hiredVehicles: 58,
    ownEfficiency: 87.2,
    hiredEfficiency: 83.8,
    overallEfficiency: 85.6,
    equipmentWise: [
      {
        id: "EQ001",
        assetId: "CAT-320-001",
        name: "Excavator CAT-320",
        type: "Excavator",
        consumption: 145.8,
        unit: "L/Hr",
        efficiency: 88.2,
        trend: "up",
        trendValue: 5.2,
        workingHours: 8.5,
        project: "Highway Construction",
        ownership: "own",
        category: "Heavy Equipment"
      },
      {
        id: "EQ045",
        assetId: "JCB-3DX-045", 
        name: "Loader JCB-3DX",
        type: "Loader",
        consumption: 95.4,
        unit: "L/Hr",
        efficiency: 92.1,
        trend: "down",
        trendValue: 3.1,
        workingHours: 7.2,
        project: "Building Complex",
        ownership: "hired",
        category: "Construction Equipment"
      },
      {
        id: "EQ023",
        assetId: "TATA-1618-023",
        name: "Tipper TATA-1618",
        type: "Tipper",
        consumption: 18.5,
        unit: "KM/L",
        efficiency: 76.3,
        trend: "up",
        trendValue: 2.8,
        workingHours: 9.1,
        project: "Material Transport",
        ownership: "own",
        category: "Transport Vehicle"
      },
      {
        id: "EQ067",
        assetId: "TATA-407-067",
        name: "Crane TATA-407",
        type: "Crane",
        consumption: 78.2,
        unit: "L/Hr",
        efficiency: 90.5,
        trend: "stable",
        trendValue: 0.2,
        workingHours: 6.8,
        project: "Tower Construction",
        ownership: "hired",
        category: "Heavy Equipment"
      },
      {
        id: "EQ089",
        assetId: "D6T-089",
        name: "Bulldozer D6T",
        type: "Bulldozer",
        consumption: 165.3,
        unit: "L/Hr",
        efficiency: 82.7,
        trend: "down",
        trendValue: 4.5,
        workingHours: 8.9,
        project: "Land Clearing",
        ownership: "own",
        category: "Heavy Equipment"
      },
      {
        id: "EQ102",
        assetId: "140M-102",
        name: "Grader 140M",
        type: "Grader",
        consumption: 135.7,
        unit: "L/Hr",
        efficiency: 87.4,
        trend: "up",
        trendValue: 3.3,
        workingHours: 7.5,
        project: "Road Development",
        ownership: "hired",
        category: "Construction Equipment"
      },
      {
        id: "EQ112",
        assetId: "PC200-112",
        name: "Excavator PC200",
        type: "Excavator",
        consumption: 128.9,
        unit: "L/Hr",
        efficiency: 89.1,
        trend: "up",
        trendValue: 2.1,
        workingHours: 8.2,
        project: "Foundation Work",
        ownership: "own",
        category: "Heavy Equipment"
      },
      {
        id: "EQ125",
        assetId: "JCB-4CX-125",
        name: "Backhoe JCB-4CX",
        type: "Backhoe",
        consumption: 89.3,
        unit: "L/Hr",
        efficiency: 91.8,
        trend: "down",
        trendValue: 1.8,
        workingHours: 7.8,
        project: "Utility Installation",
        ownership: "hired",
        category: "Construction Equipment"
      }
    ],
    groupWise: [
      { 
        group: "Excavators", 
        totalConsumption: 2456, 
        ownConsumption: 1580, 
        hiredConsumption: 876,
        count: 23, 
        ownCount: 15, 
        hiredCount: 8, 
        trend: "up"
      },
      { 
        group: "Loaders", 
        totalConsumption: 1876, 
        ownConsumption: 1250, 
        hiredConsumption: 626,
        count: 18, 
        ownCount: 12, 
        hiredCount: 6, 
        trend: "down"
      },
      { 
        group: "Tippers", 
        totalConsumption: 2134, 
        ownConsumption: 1420, 
        hiredConsumption: 714,
        count: 45, 
        ownCount: 30, 
        hiredCount: 15, 
        trend: "up"
      },
      { 
        group: "Cranes", 
        totalConsumption: 1245, 
        ownConsumption: 620, 
        hiredConsumption: 625,
        count: 15, 
        ownCount: 8, 
        hiredCount: 7, 
        trend: "stable"
      },
      { 
        group: "Bulldozers", 
        totalConsumption: 745, 
        ownConsumption: 465, 
        hiredConsumption: 280,
        count: 8, 
        ownCount: 5, 
        hiredCount: 3, 
        trend: "down"
      }
    ],
    projectWise: [
      { 
        project: "Highway Construction", 
        totalConsumption: 2567, 
        ownConsumption: 1654, 
        hiredConsumption: 913,
        equipment: 34, 
        ownEquipment: 22, 
        hiredEquipment: 12, 
        budget: 89.2
      },
      { 
        project: "Building Complex", 
        totalConsumption: 1987, 
        ownConsumption: 1273, 
        hiredConsumption: 714,
        equipment: 28, 
        ownEquipment: 18, 
        hiredEquipment: 10, 
        budget: 92.5
      },
      { 
        project: "Material Transport", 
        totalConsumption: 2145, 
        ownConsumption: 1315, 
        hiredConsumption: 830,
        equipment: 41, 
        ownEquipment: 25, 
        hiredEquipment: 16, 
        budget: 87.8
      },
      { 
        project: "Tower Construction", 
        totalConsumption: 1757, 
        ownConsumption: 1196, 
        hiredConsumption: 561,
        equipment: 22, 
        ownEquipment: 15, 
        hiredEquipment: 7, 
        budget: 91.3
      }
    ]
  };

  // Filter data based on ownership for all calculations
  const getFilteredData = (data, filterType = selectedFilter) => {
    if (filterType === 'own') {
      return data.filter(item => item.ownership === 'own');
    } else if (filterType === 'hired') {
      return data.filter(item => item.ownership === 'hired');
    }
    return data; // both
  };

  // Calculate filtered summary data
  const filteredSummaryData = useMemo(() => {
    let totalConsumption, totalVehicles, efficiency;
    
    if (selectedFilter === 'own') {
      totalConsumption = consumptionData.ownConsumption;
      totalVehicles = consumptionData.ownVehicles;
      efficiency = consumptionData.ownEfficiency;
    } else if (selectedFilter === 'hired') {
      totalConsumption = consumptionData.hiredConsumption;
      totalVehicles = consumptionData.hiredVehicles;
      efficiency = consumptionData.hiredEfficiency;
    } else {
      totalConsumption = consumptionData.totalConsumption;
      totalVehicles = consumptionData.totalVehicles;
      efficiency = consumptionData.overallEfficiency;
    }
    
    return {
      totalConsumption,
      totalVehicles,
      efficiency,
      ownConsumption: consumptionData.ownConsumption,
      hiredConsumption: consumptionData.hiredConsumption,
      ownVehicles: consumptionData.ownVehicles,
      hiredVehicles: consumptionData.hiredVehicles,
      ownEfficiency: consumptionData.ownEfficiency,
      hiredEfficiency: consumptionData.hiredEfficiency
    };
  }, [selectedFilter]);

  // Filter equipment data
  const filteredEquipmentData = useMemo(() => {
    let filtered = getFilteredData(consumptionData.equipmentWise);
    
    // Sort data
    filtered.sort((a, b) => {
      let aValue = a[sortBy];
      let bValue = b[sortBy];
      
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
    
    return filtered.slice(0, recordsPerPage);
  }, [selectedFilter, sortBy, sortOrder, recordsPerPage]);

  // Top 5 vehicle types with consumption
  const top5VehicleTypes = useMemo(() => {
    const typeData = {};
    const filteredEquipment = getFilteredData(consumptionData.equipmentWise);
    
    filteredEquipment.forEach(item => {
      if (!typeData[item.type]) {
        typeData[item.type] = { total: 0, own: 0, hired: 0, count: 0 };
      }
      typeData[item.type].total += item.consumption;
      typeData[item.type].count += 1;
      if (item.ownership === 'own') {
        typeData[item.type].own += item.consumption;
      } else {
        typeData[item.type].hired += item.consumption;
      }
    });
    
    return Object.entries(typeData)
      .map(([type, data]) => ({
        type,
        total: Math.round(data.total),
        own: Math.round(data.own),
        hired: Math.round(data.hired),
        count: data.count
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);
  }, [selectedFilter]);

  // Consumption distribution pie chart data
  const consumptionDistributionData = useMemo(() => {
    if (selectedFilter === 'both') {
      const ownPercentage = (consumptionData.ownConsumption / consumptionData.totalConsumption) * 100;
      const hiredPercentage = (consumptionData.hiredConsumption / consumptionData.totalConsumption) * 100;
      return [
        { name: 'Own Equipment', value: ownPercentage, consumption: consumptionData.ownConsumption, color: '#8b5cf6' },
        { name: 'Hired Equipment', value: hiredPercentage, consumption: consumptionData.hiredConsumption, color: '#06b6d4' }
      ];
    } else {
      const consumption = selectedFilter === 'own' ? consumptionData.ownConsumption : consumptionData.hiredConsumption;
      return [
        { 
          name: selectedFilter === 'own' ? 'Own Equipment' : 'Hired Equipment', 
          value: 100, 
          consumption: consumption,
          color: selectedFilter === 'own' ? '#8b5cf6' : '#06b6d4'
        }
      ];
    }
  }, [selectedFilter]);

  // Filter group data
  const filteredGroupData = useMemo(() => {
    return consumptionData.groupWise.map(group => {
      if (selectedFilter === 'own') {
        return {
          ...group,
          consumption: group.ownConsumption,
          count: group.ownCount
        };
      } else if (selectedFilter === 'hired') {
        return {
          ...group,
          consumption: group.hiredConsumption,
          count: group.hiredCount
        };
      }
      return {
        ...group,
        consumption: group.totalConsumption
      };
    });
  }, [selectedFilter]);

  // Filter project data
  const filteredProjectData = useMemo(() => {
    return consumptionData.projectWise.map(project => {
      if (selectedFilter === 'own') {
        return {
          ...project,
          consumption: project.ownConsumption,
          equipment: project.ownEquipment
        };
      } else if (selectedFilter === 'hired') {
        return {
          ...project,
          consumption: project.hiredConsumption,
          equipment: project.hiredEquipment
        };
      }
      return {
        ...project,
        consumption: project.totalConsumption
      };
    });
  }, [selectedFilter]);

  const getTrendColor = (trend) => {
    switch (trend) {
      case 'up': return 'text-red-600';
      case 'down': return 'text-green-600';
      case 'stable': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4" />;
      case 'down': return <TrendingDown className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getEfficiencyBadge = (efficiency) => {
    if (efficiency >= 90) return 'bg-green-100 text-green-800';
    if (efficiency >= 80) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('desc');
    }
  };

  const exportReport = () => {
    alert('Report exported successfully!');
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Consumption</h2>
            <p className="text-sm text-gray-500">Monitor fuel usage across equipment, groups, and projects</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <select 
            value={selectedMetric}
            onChange={(e) => setSelectedMetric(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="lit_hr">Lit/Hr</option>
            <option value="km_lit">KM/Lit</option>
          </select>
          <select 
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="7days">Past 7 days</option>
            <option value="30days">Past 30 days</option>
            <option value="90days">Past 90 days</option>
          </select>
          <select 
            value={recordsPerPage}
            onChange={(e) => setRecordsPerPage(Number(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value={10}>10 Records</option>
            <option value={25}>25 Records</option>
            <option value={50}>50 Records</option>
            <option value={100}>100 Records</option>
          </select>
          <button 
            onClick={exportReport}
            className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" />
            <span className="text-sm font-medium">Export Report</span>
          </button>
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
            Both
          </button>
          <button
            onClick={() => setSelectedFilter('own')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedFilter === 'own'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Own
          </button>
          <button
            onClick={() => setSelectedFilter('hired')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedFilter === 'hired'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Hired
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 border border-purple-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600 mb-2">Total Consumption</p>
              {selectedFilter === 'both' ? (
                <>
                  <p className="text-3xl font-bold text-purple-900">{filteredSummaryData.totalConsumption.toLocaleString()}L</p>
                  <div className="text-xs text-purple-600 mt-2 space-y-1">
                    <div className="flex items-center justify-between">
                      <span>Own: {filteredSummaryData.ownConsumption.toLocaleString()}L</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Hired: {filteredSummaryData.hiredConsumption.toLocaleString()}L</span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-3xl font-bold text-purple-900">{filteredSummaryData.totalConsumption.toLocaleString()}L</p>
                  <p className="text-xs text-purple-600 mt-2 flex items-center">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    +6.2% from last week
                  </p>
                </>
              )}
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <Fuel className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600 mb-2">Fleet Efficiency</p>
              {selectedFilter === 'both' ? (
                <>
                  <p className="text-3xl font-bold text-green-900">{filteredSummaryData.efficiency}%</p>
                  <div className="text-xs text-green-600 mt-2 space-y-1">
                    <div className="flex items-center justify-between">
                      <span>Own: {filteredSummaryData.ownEfficiency}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Hired: {filteredSummaryData.hiredEfficiency}%</span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-3xl font-bold text-green-900">{filteredSummaryData.efficiency}%</p>
                  <p className="text-xs text-green-600 mt-2">Overall performance</p>
                </>
              )}
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
              <Activity className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-6 border border-orange-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-600 mb-2">Active Vehicles</p>
              {selectedFilter === 'both' ? (
                <>
                  <p className="text-3xl font-bold text-orange-900">{filteredSummaryData.totalVehicles}</p>
                  <div className="text-xs text-orange-600 mt-2 space-y-1">
                    <div className="flex items-center justify-between">
                      <span>Own: {filteredSummaryData.ownVehicles}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Hired: {filteredSummaryData.hiredVehicles}</span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-3xl font-bold text-orange-900">{filteredSummaryData.totalVehicles}</p>
                  <p className="text-xs text-orange-600 mt-2">Currently monitored</p>
                </>
              )}
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
              <Activity className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Top 5 Vehicle Types Chart */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />
            Top 5 Vehicle Types by Consumption
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={top5VehicleTypes}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="type" />
              <YAxis label={{ value: 'Consumption (L)', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={(value) => [`${value}L`, 'Consumption']} />
              <Legend />
              {selectedFilter === 'both' && (
                <>
                  <Bar dataKey="own" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Own Equipment" />
                  <Bar dataKey="hired" fill="#06b6d4" radius={[4, 4, 0, 0]} name="Hired Equipment" />
                </>
              )}
              {selectedFilter !== 'both' && (
                <Bar 
                  dataKey="total" 
                  fill={selectedFilter === 'own' ? '#8b5cf6' : '#06b6d4'} 
                  radius={[4, 4, 0, 0]} 
                  name={`${selectedFilter.charAt(0).toUpperCase() + selectedFilter.slice(1)} Equipment`}
                />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Consumption Distribution Pie Chart */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <PieChart className="w-5 h-5 mr-2 text-purple-600" />
            Consumption Distribution
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <RechartsPieChart>
              <Pie
                data={consumptionDistributionData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value, consumption }) => 
                  selectedFilter === 'both' 
                    ? `${name} ${value.toFixed(1)}%`
                    : `${consumption.toLocaleString()}L`
                }
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {consumptionDistributionData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value, name, props) => [
                `${value.toFixed(1)}%`,
                `${props.payload.consumption.toLocaleString()}L`
              ]} />
            </RechartsPieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* View Selector */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setSelectedView('equipment')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedView === 'equipment'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Equipment Wise
          </button>
          <button
            onClick={() => setSelectedView('group')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedView === 'group'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Group Wise
          </button>
          <button
            onClick={() => setSelectedView('project')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedView === 'project'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Project Wise
          </button>
        </div>

        <button className="flex items-center space-x-1 px-3 py-2 text-purple-600 hover:text-purple-800 text-sm">
          <Eye className="w-4 h-4" />
          <span>View All Details</span>
        </button>
      </div>

      {/* Equipment Wise View */}
      {selectedView === 'equipment' && (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Equipment Details
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Asset ID
                  </th>
                  <th 
                    className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort('consumption')}
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>Consumption</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Mileage
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Working Hours
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Ownership
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Trend
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Project
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredEquipmentData.map((equipment, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-lg flex items-center justify-center">
                          <span className="text-sm">🚜</span>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-900">{equipment.name}</div>
                          <div className="text-xs text-gray-500">{equipment.type}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-gray-900">{equipment.assetId}</div>
                      <div className="text-xs text-gray-500">{equipment.category}</div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="text-sm font-semibold text-gray-900">{equipment.consumption}</div>
                      <div className="text-xs text-gray-500">{equipment.unit}</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getEfficiencyBadge(equipment.efficiency)}`}>
                        {equipment.efficiency}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="text-sm font-semibold text-gray-900">{equipment.workingHours}h</div>
                      <div className="text-xs text-gray-500">Today</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                        equipment.ownership === 'own' ? 'bg-purple-100 text-purple-800' : 'bg-cyan-100 text-cyan-800'
                      }`}>
                        {equipment.ownership === 'own' ? 'Own' : 'Hired'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className={`inline-flex items-center space-x-1 ${getTrendColor(equipment.trend)}`}>
                        {getTrendIcon(equipment.trend)}
                        <span className="text-sm font-medium">{equipment.trendValue > 0 ? '+' : ''}{equipment.trendValue}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {equipment.project}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Group Wise View */}
      {selectedView === 'group' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGroupData.map((group, index) => (
            <div key={index} className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-xl flex items-center justify-center border border-purple-200">
                    <span className="text-lg">🚜</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{group.group}</h3>
                    <p className="text-sm text-gray-600">{group.count} units</p>
                  </div>
                </div>
                <div className={`flex items-center space-x-1 ${getTrendColor(group.trend)}`}>
                  {getTrendIcon(group.trend)}
                </div>
              </div>
              
              <div className="space-y-3">
                {selectedFilter === 'both' ? (
                  <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
                    <p className="text-xs font-medium text-purple-600 mb-2">Total Consumption</p>
                    <p className="text-2xl font-bold text-purple-900">{group.totalConsumption.toLocaleString()}L</p>
                    <div className="mt-2 space-y-1 text-xs text-purple-700">
                      <div className="flex justify-between">
                        <span>Own:</span>
                        <span className="font-semibold">{group.ownConsumption.toLocaleString()}L</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Hired:</span>
                        <span className="font-semibold">{group.hiredConsumption.toLocaleString()}L</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
                    <p className="text-xs font-medium text-purple-600 mb-1">
                      {selectedFilter.charAt(0).toUpperCase() + selectedFilter.slice(1)} Consumption
                    </p>
                    <p className="text-2xl font-bold text-purple-900">{group.consumption.toLocaleString()}L</p>
                  </div>
                )}

                {/* Ownership Breakdown - Only show for 'both' filter */}
                {selectedFilter === 'both' && (
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                    <p className="text-xs font-medium text-gray-600 mb-2">Ownership Breakdown</p>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                        <span className="text-gray-700">Own: {group.ownCount}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-cyan-500 rounded-full"></div>
                        <span className="text-gray-700">Hired: {group.hiredCount}</span>
                      </div>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="mt-3">
                      <div className="flex w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div 
                          className="bg-purple-500 h-2 transition-all duration-300"
                          style={{ width: `${(group.ownCount / (group.ownCount + group.hiredCount)) * 100}%` }}
                        ></div>
                        <div 
                          className="bg-cyan-500 h-2 transition-all duration-300"
                          style={{ width: `${(group.hiredCount / (group.ownCount + group.hiredCount)) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Performance Indicator */}
                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center space-x-2">
                    <div className={`w-2 h-2 rounded-full ${group.trend === 'up' ? 'bg-red-500' : group.trend === 'down' ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                    <span className="text-xs text-gray-600">
                      {group.trend === 'up' ? 'Consumption Rising' : group.trend === 'down' ? 'Consumption Falling' : 'Stable Consumption'}
                    </span>
                  </div>
                  <button className="text-xs text-purple-600 hover:text-purple-800 font-medium">
                    View Details
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Project Wise View */}
      {selectedView === 'project' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProjectData.map((project, index) => (
            <div key={index} className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                    <span className="text-lg text-white">🏗️</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{project.project}</h3>
                    <p className="text-sm text-gray-600">
                      {project.equipment} equipment units
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 gap-4">
                {selectedFilter === 'both' ? (
                  <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
                    <p className="text-xs font-medium text-purple-600 mb-2">Total Consumption</p>
                    <p className="text-2xl font-bold text-purple-900">{project.totalConsumption.toLocaleString()}L</p>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <div className="text-center">
                        <p className="text-sm font-semibold text-purple-900">{project.ownConsumption?.toLocaleString() || 0}L</p>
                        <p className="text-xs text-gray-600">Own Equipment</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-semibold text-cyan-900">{project.hiredConsumption?.toLocaleString() || 0}L</p>
                        <p className="text-xs text-gray-600">Hired Equipment</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
                    <p className="text-xs font-medium text-purple-600 mb-1">
                      {selectedFilter.charAt(0).toUpperCase() + selectedFilter.slice(1)} Consumption
                    </p>
                    <p className="text-2xl font-bold text-purple-900">{project.consumption.toLocaleString()}L</p>
                  </div>
                )}
                
                <div className="bg-green-50 rounded-lg p-4 border border-green-100">
                  <p className="text-xs font-medium text-green-600 mb-1">Budget Utilization</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold text-green-900">{project.budget}%</span>
                    <div className="flex-1 mx-3">
                      <div className="w-full bg-green-200 rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${project.budget}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Equipment Breakdown - Only show for 'both' filter */}
                {selectedFilter === 'both' && (
                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                    <p className="text-xs font-medium text-gray-600 mb-2">Equipment Breakdown</p>
                    <div className="flex items-center justify-between text-sm mb-2">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                        <span className="text-gray-700">Own: {project.ownEquipment}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-cyan-500 rounded-full"></div>
                        <span className="text-gray-700">Hired: {project.hiredEquipment}</span>
                      </div>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="flex w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-purple-500 h-2 transition-all duration-300"
                        style={{ width: `${(project.ownEquipment / (project.ownEquipment + project.hiredEquipment)) * 100}%` }}
                      ></div>
                      <div 
                        className="bg-cyan-500 h-2 transition-all duration-300"
                        style={{ width: `${(project.hiredEquipment / (project.ownEquipment + project.hiredEquipment)) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                )}
              </div>

              {/* Project Actions */}
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100">
                <button className="text-xs text-purple-600 hover:text-purple-800 font-medium">
                  View Equipment List
                </button>
                <button className="text-xs text-gray-600 hover:text-gray-800 font-medium">
                  Export Project Report
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Consumption;