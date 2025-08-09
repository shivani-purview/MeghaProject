import React, { useState } from 'react';
import { Fuel, AlertTriangle, CheckCircle, Clock, Search, Download, Eye, Activity, Truck, Building2 } from 'lucide-react';

const FuelLevelInTank = () => {
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [ownershipFilter, setOwnershipFilter] = useState('both');
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const fuelLevelData = {
    totalEquipment: 156,
    criticalLevel: 23,
    lowLevel: 34,
    normalLevel: 99,
    equipmentData: [
      {
        id: "EQ001",
        name: "Excavator CAT-320",
        currentLevel: 45,
        maxCapacity: 180,
        location: "Site A - Block 3",
        lastUpdated: "2 mins ago",
        status: "low",
        operator: "Ravi Kumar",
        ownership: "own",
        vehicleType: "Heavy Machinery"
      },
      {
        id: "EQ045",
        name: "Loader JCB-3DX",
        currentLevel: 25,
        maxCapacity: 120,
        location: "Site B - Block 1",
        lastUpdated: "5 mins ago",
        status: "critical",
        operator: "Suresh Babu",
        ownership: "hire",
        vehicleType: "Loader"
      },
      {
        id: "EQ023",
        name: "Tipper TATA-1618",
        currentLevel: 95,
        maxCapacity: 150,
        location: "Site C - Main Gate",
        lastUpdated: "1 min ago",
        status: "normal",
        operator: "Prakash Reddy",
        ownership: "own",
        vehicleType: "Transport"
      },
      {
        id: "EQ067",
        name: "Crane TATA-407",
        currentLevel: 80,
        maxCapacity: 100,
        location: "Site A - Block 5",
        lastUpdated: "3 mins ago",
        status: "normal",
        operator: "Mahesh Kumar",
        ownership: "hire",
        vehicleType: "Crane"
      },
      {
        id: "EQ089",
        name: "Bulldozer D6T",
        currentLevel: 15,
        maxCapacity: 200,
        location: "Site D - Zone 2",
        lastUpdated: "4 mins ago",
        status: "critical",
        operator: "Venkat Rao",
        ownership: "own",
        vehicleType: "Heavy Machinery"
      },
      {
        id: "EQ102",
        name: "Grader 140M",
        currentLevel: 110,
        maxCapacity: 160,
        location: "Site B - Block 3",
        lastUpdated: "6 mins ago",
        status: "normal",
        operator: "Krishna Kumar",
        ownership: "hire",
        vehicleType: "Grader"
      }
    ]
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'low': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'normal': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'critical': return <AlertTriangle className="w-4 h-4" />;
      case 'low': return <AlertTriangle className="w-4 h-4" />;
      case 'normal': return <CheckCircle className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getFuelPercentage = (current, max) => {
    return Math.round((current / max) * 100);
  };

  const getProgressBarColor = (percentage) => {
    if (percentage <= 20) return 'bg-red-500';
    if (percentage <= 40) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getOwnershipIcon = (ownership) => {
    return ownership === 'own' ? <Building2 className="w-3 h-3" /> : <Truck className="w-3 h-3" />;
  };

  const getOwnershipColor = (ownership) => {
    return ownership === 'own' ? 'text-blue-600 bg-blue-100' : 'text-purple-600 bg-purple-100';
  };

  // Get unique vehicle types for filter
  const vehicleTypes = [...new Set(fuelLevelData.equipmentData.map(eq => eq.vehicleType))];

  const filteredData = fuelLevelData.equipmentData.filter(equipment => {
    const matchesFilter = selectedFilter === 'all' || equipment.status === selectedFilter;
    const matchesOwnership = ownershipFilter === 'both' || equipment.ownership === ownershipFilter;
    const matchesVehicleType = vehicleTypeFilter === 'all' || equipment.vehicleType === vehicleTypeFilter;
    const matchesSearch = equipment.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         equipment.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesOwnership && matchesVehicleType && matchesSearch;
  });

  // Calculate filtered stats
  const filteredStats = {
    total: filteredData.length,
    critical: filteredData.filter(eq => eq.status === 'critical').length,
    low: filteredData.filter(eq => eq.status === 'low').length,
    normal: filteredData.filter(eq => eq.status === 'normal').length
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Fuel Level Management</h2>
            <p className="text-sm text-gray-500">Real-time fuel level monitoring & scheduling</p>
          </div>
        </div>
      </div>

      {/* Ownership Filter Tabs */}
      <div
        className="inline-flex items-center gap-1 mb-6
                  bg-gray-100 rounded-lg p-1 w-fit"
      >
        {[
          { key: 'both', label: 'Both' },
          { key: 'own',  label: 'Own' },
          { key: 'hire', label: 'Hire' }
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setOwnershipFilter(key)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md
                        text-sm font-medium transition-all ${
              ownershipFilter === key
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600 mb-2">Total Equipment</p>
              <p className="text-3xl font-bold text-blue-900">{filteredStats.total}</p>
              <p className="text-xs text-blue-600 mt-2">Active monitoring</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <Activity className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-6 border border-red-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-600 mb-2">Critical Level</p>
              <p className="text-3xl font-bold text-red-900">{filteredStats.critical}</p>
              <p className="text-xs text-red-600 mt-2">≤20% fuel remaining</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
              <AlertTriangle className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-600 mb-2">Low Level</p>
              <p className="text-3xl font-bold text-yellow-900">{filteredStats.low}</p>
              <p className="text-xs text-yellow-600 mt-2">21-40% fuel remaining</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl flex items-center justify-center shadow-lg">
              <AlertTriangle className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600 mb-2">Normal Level</p>
              <p className="text-3xl font-bold text-green-900">{filteredStats.normal}</p>
              <p className="text-xs text-green-600 mt-2">≥40% fuel remaining</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
              <CheckCircle className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex items-center justify-between mb-6">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search equipment..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        
        <div className="flex items-center space-x-4">
          <select 
            value={selectedFilter}
            onChange={(e) => setSelectedFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="critical">Critical</option>
            <option value="low">Low</option>
            <option value="normal">Normal</option>
          </select>

          <select 
            value={vehicleTypeFilter}
            onChange={(e) => setVehicleTypeFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Vehicle Types</option>
            {vehicleTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>

          <button className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
            <Download className="w-4 h-4" />
            <span className="text-sm font-medium">Export Report</span>
          </button>
        </div>
      </div>

      {/* Equipment Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredData.map((equipment, index) => {
          const percentage = getFuelPercentage(equipment.currentLevel, equipment.maxCapacity);
          return (
            <div key={index} className={`border-2 rounded-lg p-6 transition-all duration-200 hover:shadow-md ${getStatusColor(equipment.status)}`}>
              {/* Equipment Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center border-2">
                    <span className="text-xs font-bold text-gray-700">{equipment.id}</span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm">{equipment.name}</h3>
                    <p className="text-xs text-gray-600">{equipment.location}</p>
                  </div>
                </div>
                <div className="flex flex-col space-y-1">
                  <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(equipment.status)}`}>
                    {getStatusIcon(equipment.status)}
                    <span className="capitalize">{equipment.status}</span>
                  </div>
                  <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getOwnershipColor(equipment.ownership)}`}>
                    {getOwnershipIcon(equipment.ownership)}
                    <span className="capitalize">{equipment.ownership}</span>
                  </div>
                </div>
              </div>

              {/* Fuel Level Display */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Fuel Level</span>
                  <span className="text-sm font-bold text-gray-900">{percentage}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div 
                    className={`h-3 rounded-full transition-all duration-300 ${getProgressBarColor(percentage)}`}
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
                <div className="flex items-center justify-between mt-1 text-xs text-gray-600">
                  <span>{equipment.currentLevel}L</span>
                  <span>{equipment.maxCapacity}L</span>
                </div>
              </div>

              {/* Additional Info */}
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Operator:</span>
                  <span className="font-medium text-gray-900">{equipment.operator}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Last Updated:</span>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3 h-3 text-gray-400" />
                    <span className="font-medium text-gray-900">{equipment.lastUpdated}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FuelLevelInTank;