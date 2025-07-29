import React, { useState } from 'react';
import { Fuel, AlertTriangle, CheckCircle, Clock, Search, Download, Eye, Activity } from 'lucide-react';

const FuelLevelInTank = () => {
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Dummy data for fuel levels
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
        operator: "Ravi Kumar"
      },
      {
        id: "EQ045",
        name: "Loader JCB-3DX",
        currentLevel: 25,
        maxCapacity: 120,
        location: "Site B - Block 1",
        lastUpdated: "5 mins ago",
        status: "critical",
        operator: "Suresh Babu"
      },
      {
        id: "EQ023",
        name: "Tipper TATA-1618",
        currentLevel: 95,
        maxCapacity: 150,
        location: "Site C - Main Gate",
        lastUpdated: "1 min ago",
        status: "normal",
        operator: "Prakash Reddy"
      },
      {
        id: "EQ067",
        name: "Crane TATA-407",
        currentLevel: 80,
        maxCapacity: 100,
        location: "Site A - Block 5",
        lastUpdated: "3 mins ago",
        status: "normal",
        operator: "Mahesh Kumar"
      },
      {
        id: "EQ089",
        name: "Bulldozer D6T",
        currentLevel: 15,
        maxCapacity: 200,
        location: "Site D - Zone 2",
        lastUpdated: "4 mins ago",
        status: "critical",
        operator: "Venkat Rao"
      },
      {
        id: "EQ102",
        name: "Grader 140M",
        currentLevel: 110,
        maxCapacity: 160,
        location: "Site B - Block 3",
        lastUpdated: "6 mins ago",
        status: "normal",
        operator: "Krishna Kumar"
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

  const filteredData = fuelLevelData.equipmentData.filter(equipment => {
    const matchesFilter = selectedFilter === 'all' || equipment.status === selectedFilter;
    const matchesSearch = equipment.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         equipment.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
            <Fuel className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Fuel Level in Tank</h2>
            <p className="text-sm text-gray-500">Real-time fuel level monitoring</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <button className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
            <Download className="w-4 h-4" />
            <span className="text-sm font-medium">Export Report</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600 mb-1">Total Equipment</p>
              <p className="text-3xl font-bold text-blue-900">{fuelLevelData.totalEquipment}</p>
              <p className="text-xs text-blue-600 mt-1">Active monitoring</p>
            </div>
            <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
              <Activity className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-red-50 to-pink-50 rounded-lg p-6 border border-red-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-600 mb-1">Critical Level</p>
              <p className="text-3xl font-bold text-red-900">{fuelLevelData.criticalLevel}</p>
              <p className="text-xs text-red-600 mt-1">≤20% fuel remaining</p>
            </div>
            <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg p-6 border border-yellow-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-600 mb-1">Low Level</p>
              <p className="text-3xl font-bold text-yellow-900">{fuelLevelData.lowLevel}</p>
              <p className="text-xs text-yellow-600 mt-1">21-40% fuel remaining</p>
            </div>
            <div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6 border border-green-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600 mb-1">Normal Level</p>
              <p className="text-3xl font-bold text-green-900">{fuelLevelData.normalLevel}</p>
              <p className="text-xs text-green-600 mt-1">≥40% fuel remaining</p>
            </div>
            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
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
        </div>

        <button className="flex items-center space-x-1 px-3 py-2 text-blue-600 hover:text-blue-800 text-sm">
          <Eye className="w-4 h-4" />
          <span>Live View</span>
        </button>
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
                <div className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(equipment.status)}`}>
                  {getStatusIcon(equipment.status)}
                  <span className="capitalize">{equipment.status}</span>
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

              {/* Action Button */}
              {equipment.status === 'critical' && (
                <div className="mt-4 pt-3 border-t border-gray-200">
                  <button className="w-full bg-red-500 hover:bg-red-600 text-white text-xs font-medium py-2 px-3 rounded-lg transition-colors">
                    Schedule Refuel
                  </button>
                </div>
              )}
              {equipment.status === 'low' && (
                <div className="mt-4 pt-3 border-t border-gray-200">
                  <button className="w-full bg-yellow-500 hover:bg-yellow-600 text-white text-xs font-medium py-2 px-3 rounded-lg transition-colors">
                    Monitor Closely
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-200 text-center">
        <p className="text-xs text-gray-500">
          Last system update: {new Date().toLocaleString()} • Showing {filteredData.length} of {fuelLevelData.totalEquipment} equipment
        </p>
      </div>
    </div>
  );
};

export default FuelLevelInTank;