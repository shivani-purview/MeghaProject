import React, { useState } from 'react';
import { Fuel, TrendingUp, TrendingDown, BarChart3, Activity, Download, Eye, Filter, Calendar } from 'lucide-react';

const Consumption = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('7days');
  const [selectedView, setSelectedView] = useState('equipment');
  const [selectedMetric, setSelectedMetric] = useState('lit_hr');
  
  const consumptionData = {
    totalConsumption: 8456,
    averageConsumption: 12.4,
    totalVehicles: 156,
    efficiency: 85.6,
    equipmentWise: [
      {
        id: "EQ001",
        name: "Excavator CAT-320",
        type: "Excavator",
        consumption: 145.8,
        unit: "L/Hr",
        efficiency: 88.2,
        trend: "up",
        trendValue: 5.2,
        workingHours: 8.5,
        project: "Site A"
      },
      {
        id: "EQ045",
        name: "Loader JCB-3DX",
        type: "Loader",
        consumption: 95.4,
        unit: "L/Hr",
        efficiency: 92.1,
        trend: "down",
        trendValue: 3.1,
        workingHours: 7.2,
        project: "Site B"
      },
      {
        id: "EQ023",
        name: "Tipper TATA-1618",
        type: "Tipper",
        consumption: 18.5,
        unit: "KM/L",
        efficiency: 76.3,
        trend: "up",
        trendValue: 2.8,
        workingHours: 9.1,
        project: "Site C"
      },
      {
        id: "EQ067",
        name: "Crane TATA-407",
        type: "Crane",
        consumption: 78.2,
        unit: "L/Hr",
        efficiency: 90.5,
        trend: "stable",
        trendValue: 0.2,
        workingHours: 6.8,
        project: "Site A"
      },
      {
        id: "EQ089",
        name: "Bulldozer D6T",
        type: "Bulldozer",
        consumption: 165.3,
        unit: "L/Hr",
        efficiency: 82.7,
        trend: "down",
        trendValue: 4.5,
        workingHours: 8.9,
        project: "Site D"
      },
      {
        id: "EQ102",
        name: "Grader 140M",
        type: "Grader",
        consumption: 135.7,
        unit: "L/Hr",
        efficiency: 87.4,
        trend: "up",
        trendValue: 3.3,
        workingHours: 7.5,
        project: "Site B"
      }
    ],
    groupWise: [
      { group: "Excavators", consumption: 2456, efficiency: 87.2, count: 23, trend: "up" },
      { group: "Loaders", consumption: 1876, efficiency: 91.5, count: 18, trend: "down" },
      { group: "Tippers", consumption: 2134, efficiency: 78.8, count: 45, trend: "up" },
      { group: "Cranes", consumption: 1245, efficiency: 89.3, count: 15, trend: "stable" },
      { group: "Bulldozers", consumption: 745, efficiency: 84.1, count: 8, trend: "down" }
    ],
    projectWise: [
      { project: "Site A", consumption: 2567, efficiency: 86.4, equipment: 34, budget: 89.2 },
      { project: "Site B", consumption: 1987, efficiency: 90.1, equipment: 28, budget: 92.5 },
      { project: "Site C", consumption: 2145, efficiency: 82.3, equipment: 41, budget: 87.8 },
      { project: "Site D", consumption: 1757, efficiency: 88.7, equipment: 22, budget: 91.3 }
    ]
  };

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

  const getEfficiencyColor = (efficiency) => {
    if (efficiency >= 90) return 'text-green-700';
    if (efficiency >= 80) return 'text-yellow-700';
    return 'text-red-700';
  };

  const getEfficiencyBadge = (efficiency) => {
    if (efficiency >= 90) return 'bg-green-100 text-green-800';
    if (efficiency >= 80) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Fuel Consumption</h2>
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
          <button className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
            <Download className="w-4 h-4" />
            <span className="text-sm font-medium">Export Report</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 border border-purple-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600 mb-2">Total Consumption</p>
              <p className="text-3xl font-bold text-purple-900">{consumptionData.totalConsumption.toLocaleString()}L</p>
              <p className="text-xs text-purple-600 mt-2 flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" />
                +6.2% from last week
              </p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <Fuel className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600 mb-2">Average Consumption</p>
              <p className="text-3xl font-bold text-blue-900">{consumptionData.averageConsumption}L/Hr</p>
              <p className="text-xs text-blue-600 mt-2">Per equipment per hour</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <BarChart3 className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600 mb-2">Fleet Efficiency</p>
              <p className="text-3xl font-bold text-green-900">{consumptionData.efficiency}%</p>
              <p className="text-xs text-green-600 mt-2">Overall performance</p>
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
              <p className="text-3xl font-bold text-orange-900">{consumptionData.totalVehicles}</p>
              <p className="text-xs text-orange-600 mt-2">Currently monitored</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
              <Activity className="w-7 h-7 text-white" />
            </div>
          </div>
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
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Consumption
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Efficiency
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Working Hours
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
                {consumptionData.equipmentWise.map((equipment, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center border">
                          <span className="text-xs font-medium text-gray-600">{equipment.id.slice(-3)}</span>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-900">{equipment.name}</div>
                          <div className="text-xs text-gray-500">{equipment.type}</div>
                        </div>
                      </div>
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
          {consumptionData.groupWise.map((group, index) => (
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
                <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
                  <p className="text-xs font-medium text-purple-600 mb-1">Total Consumption</p>
                  <p className="text-2xl font-bold text-purple-900">{group.consumption.toLocaleString()}L</p>
                </div>
                
                <div className={`rounded-lg p-4 border ${getEfficiencyBadge(group.efficiency).includes('green') ? 'bg-green-50 border-green-100' : getEfficiencyBadge(group.efficiency).includes('yellow') ? 'bg-yellow-50 border-yellow-100' : 'bg-red-50 border-red-100'}`}>
                  <p className="text-xs font-medium mb-1">Group Efficiency</p>
                  <div className="flex items-center space-x-2">
                    <span className="text-xl font-bold">{group.efficiency}%</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Project Wise View */}
      {selectedView === 'project' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {consumptionData.projectWise.map((project, index) => (
            <div key={index} className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                    <span className="text-lg text-white">🏗️</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{project.project}</h3>
                    <p className="text-sm text-gray-600">{project.equipment} equipment units</p>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
                  <p className="text-xs font-medium text-purple-600 mb-1">Consumption</p>
                  <p className="text-xl font-bold text-purple-900">{project.consumption.toLocaleString()}L</p>
                </div>
                
                <div className={`rounded-lg p-4 border ${getEfficiencyBadge(project.efficiency).includes('green') ? 'bg-green-50 border-green-100' : getEfficiencyBadge(project.efficiency).includes('yellow') ? 'bg-yellow-50 border-yellow-100' : 'bg-red-50 border-red-100'}`}>
                  <p className="text-xs font-medium mb-1">Efficiency</p>
                  <div className="flex items-center space-x-1">
                    <span className="text-xl font-bold">{project.efficiency}%</span>
                  </div>
                </div>
                
                <div className="bg-green-50 rounded-lg p-4 border border-green-100 col-span-2">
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
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="mt-8 pt-4 border-t border-gray-200 flex items-center justify-between">
        <p className="text-xs text-gray-500">
          Last updated: {new Date().toLocaleString()} • Showing consumption data for active equipment
        </p>
        <div className="flex items-center space-x-2 text-xs text-gray-500">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
            <span>Live monitoring active</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Consumption;