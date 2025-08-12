import React, { useState } from 'react';
import { 
  Activity, TrendingUp, TrendingDown, BarChart3, RefreshCw, 
  Calendar, Filter, Eye, Download 
} from 'lucide-react';

const UtilVsAvail = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [selectedEquipment, setSelectedEquipment] = useState('all');

  // Utilization vs Availability data
  const utilizationAvailabilityData = {
    summary: {
      avgUtilization: 87.3,
      avgAvailability: 92.7,
      utilizationTarget: 85.0,
      availabilityTarget: 90.0,
      totalEquipment: 178,
      ownEquipment: 121,
      hireEquipment: 30
    },
    trends: {
      daily: [
        { period: 'Mon', ownUtilization: 89.2, hireUtilization: 85.7, ownAvailability: 93.5, hireAvailability: 91.2 },
        { period: 'Tue', ownUtilization: 87.8, hireUtilization: 84.2, ownAvailability: 92.1, hireAvailability: 90.8 },
        { period: 'Wed', ownUtilization: 91.3, hireUtilization: 88.6, ownAvailability: 94.8, hireAvailability: 92.4 },
        { period: 'Thu', ownUtilization: 88.7, hireUtilization: 86.9, ownAvailability: 93.2, hireAvailability: 91.6 },
        { period: 'Fri', ownUtilization: 90.5, hireUtilization: 87.3, ownAvailability: 94.1, hireAvailability: 92.3 },
        { period: 'Sat', ownUtilization: 85.2, hireUtilization: 82.8, ownAvailability: 91.7, hireAvailability: 89.5 },
        { period: 'Sun', ownUtilization: 78.9, hireUtilization: 75.4, ownAvailability: 88.3, hireAvailability: 86.1 }
      ]
    },
    equipmentTypes: [
      { type: 'Excavators', utilization: 92.1, availability: 94.1, count: 34, target: 90 },
      { type: 'Tippers/Dumpers', utilization: 89.5, availability: 96.2, count: 52, target: 85 },
      { type: 'Loaders', utilization: 85.7, availability: 96.4, count: 28, target: 85 },
      { type: 'Cranes', utilization: 78.3, availability: 95.5, count: 22, target: 80 }
    ]
  };

  const UtilizationChart = () => {
    const data = utilizationAvailabilityData.trends.daily;
    const maxValue = 100;

    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Utilization vs Availability Trends</h3>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-orange-500 rounded"></div>
              <span className="text-sm text-gray-600">Own Utilization</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-purple-500 rounded"></div>
              <span className="text-sm text-gray-600">Hire Utilization</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded"></div>
              <span className="text-sm text-gray-600">Availability</span>
            </div>
          </div>
        </div>

        <div className="h-80">
          <div className="flex items-end justify-between h-full space-x-2">
            {data.map((item, index) => (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div className="w-full flex justify-center space-x-1 mb-2" style={{ height: '280px' }}>
                  <div className="flex flex-col justify-end space-y-1">
                    <div
                      className="bg-orange-500 rounded-t w-6 flex items-end justify-center"
                      style={{ height: `${(item.ownUtilization / maxValue) * 260}px`, minHeight: '20px' }}
                    >
                      <span className="text-xs text-white font-medium mb-1 transform -rotate-90">
                        {item.ownUtilization.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col justify-end space-y-1">
                    <div
                      className="bg-purple-500 rounded-t w-6 flex items-end justify-center"
                      style={{ height: `${(item.hireUtilization / maxValue) * 260}px`, minHeight: '20px' }}
                    >
                      <span className="text-xs text-white font-medium mb-1 transform -rotate-90">
                        {item.hireUtilization.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col justify-end space-y-1">
                    <div
                      className="bg-green-500 rounded-t w-6 flex items-end justify-center"
                      style={{ height: `${(item.ownAvailability / maxValue) * 260}px`, minHeight: '20px' }}
                    >
                      <span className="text-xs text-white font-medium mb-1 transform -rotate-90">
                        {item.ownAvailability.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </div>
                <span className="text-xs font-medium text-gray-600">{item.period}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Utilization vs Availability</h1>
          <p className="text-gray-600">Equipment performance monitoring and comparison</p>
        </div>
        <div className="flex items-center space-x-4">
          <select 
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
          </select>
          <button className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700">
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Overall Utilization</p>
              <p className="text-2xl font-bold text-gray-900">{utilizationAvailabilityData.summary.avgUtilization}%</p>
              <p className={`text-sm ${utilizationAvailabilityData.summary.avgUtilization >= utilizationAvailabilityData.summary.utilizationTarget ? 'text-green-600' : 'text-red-600'}`}>
                Target: {utilizationAvailabilityData.summary.utilizationTarget}%
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Activity className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Overall Availability</p>
              <p className="text-2xl font-bold text-gray-900">{utilizationAvailabilityData.summary.avgAvailability}%</p>
              <p className={`text-sm ${utilizationAvailabilityData.summary.avgAvailability >= utilizationAvailabilityData.summary.availabilityTarget ? 'text-green-600' : 'text-red-600'}`}>
                Target: {utilizationAvailabilityData.summary.availabilityTarget}%
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Own Equipment</p>
              <p className="text-2xl font-bold text-gray-900">{utilizationAvailabilityData.summary.ownEquipment}</p>
              <p className="text-sm text-green-600">Active fleet units</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Hire Equipment</p>
              <p className="text-2xl font-bold text-gray-900">{utilizationAvailabilityData.summary.hireEquipment}</p>
              <p className="text-sm text-purple-600">External fleet units</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <TrendingDown className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Utilization Chart */}
      <UtilizationChart />

      {/* Equipment Type Performance */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Equipment Type Performance</h3>
        <div className="space-y-4">
          {utilizationAvailabilityData.equipmentTypes.map((equipment, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-gray-900">{equipment.type}</h4>
                  <span className="text-sm text-gray-600">{equipment.count} units</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Utilization:</span>
                      <span className={`font-medium ${equipment.utilization >= equipment.target ? 'text-green-600' : 'text-red-600'}`}>
                        {equipment.utilization}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${equipment.utilization >= equipment.target ? 'bg-green-500' : 'bg-red-500'}`}
                        style={{ width: `${equipment.utilization}%` }}
                      ></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Availability:</span>
                      <span className="font-medium text-green-600">{equipment.availability}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-500 h-2 rounded-full"
                        style={{ width: `${equipment.availability}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default UtilVsAvail;