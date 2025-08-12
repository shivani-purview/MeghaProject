import React, { useState } from 'react';
import { 
  Clock, Calendar, Download, Filter, Search, Eye, Edit,
  MapPin, Phone, User, AlertTriangle, CheckCircle, Activity
} from 'lucide-react';

const DailyLogs = () => {
  const [selectedDate, setSelectedDate] = useState('2025-07-29');
  const [selectedShift, setSelectedShift] = useState('all');
  const [selectedEquipmentType, setSelectedEquipmentType] = useState('all');

  const dailyLogsData = [
    {
      equipmentId: "EXC-001",
      equipmentNumber: "AP29CK9876",
      equipmentType: "Excavator",
      category: "Hire",
      operator: "Suresh Reddy",
      operatorPhone: "+91-9876543211",
      vendor: "L&T Construction Equipment",
      project: "Kaleshwaram Irrigation",
      shift: "Day Shift (06:00-18:00)",
      workingHours: 9.2,
      idleHours: 2.3,
      breakdownHours: 0.5,
      kmRun: 0,
      operatingHours: 9.2,
      productionData: "150 cubic meters excavated",
      fuelConsumed: 115.2,
      location: "Dam Site - Section A",
      workDescription: "Foundation excavation for dam structure",
      issues: [],
      operatorRemarks: "Normal operation, completed target excavation",
      utilizationToday: 96.3,
      efficiency: 12.5
    },
    {
      equipmentId: "TIP-001",
      equipmentNumber: "TS09FA1234",
      equipmentType: "Tipper",
      category: "Own",
      operator: "Rajesh Kumar",
      operatorPhone: "+91-9876543210",
      project: "Hyderabad Metro Phase-III",
      shift: "Day Shift (06:00-18:00)",
      workingHours: 8.5,
      idleHours: 3.0,
      breakdownHours: 0.5,
      kmRun: 187,
      trips: 12,
      productionData: "240 tons material transported",
      fuelConsumed: 95.5,
      location: "Site A to Dumping Yard",
      workDescription: "Material transportation from excavation site",
      issues: ["Minor hydraulic leak - repaired"],
      operatorRemarks: "Completed all assigned trips, minor maintenance required",
      utilizationToday: 88.5,
      efficiency: 4.2
    },
    {
      equipmentId: "LDR-003",
      equipmentNumber: "TG12AB5678",
      equipmentType: "Loader",
      category: "Own",
      operator: "Venkat Rao",
      operatorPhone: "+91-9876543212",
      project: "Polavaram Dam",
      shift: "Day Shift (06:00-18:00)",
      workingHours: 7.8,
      idleHours: 3.7,
      breakdownHours: 0.5,
      kmRun: 45,
      trips: 8,
      productionData: "180 tons material loaded",
      fuelConsumed: 75.0,
      location: "Material Loading Area",
      workDescription: "Loading material for transportation",
      issues: [],
      operatorRemarks: "Smooth operation, all targets met",
      utilizationToday: 78.5,
      efficiency: 5.8
    }
  ];

  const getStatusColor = (issues) => {
    return issues.length > 0 ? 'text-red-600 bg-red-100 border-red-200' : 'text-green-600 bg-green-100 border-green-200';
  };

  const getCategoryColor = (category) => {
    return category === 'Own' ? 'text-green-600 bg-green-100 border-green-200' : 'text-purple-600 bg-purple-100 border-purple-200';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Daily Equipment Logs</h1>
          <p className="text-gray-600">Comprehensive daily operation logs for Own & Hire Equipment</p>
        </div>
        <div className="flex items-center space-x-4">
          <button className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700">
            <Download className="w-4 h-4" />
            <span>Export Logs</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Shift</label>
            <select
              value={selectedShift}
              onChange={(e) => setSelectedShift(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="all">All Shifts</option>
              <option value="day">Day Shift</option>
              <option value="night">Night Shift</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Equipment Type</label>
            <select
              value={selectedEquipmentType}
              onChange={(e) => setSelectedEquipmentType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="all">All Types</option>
              <option value="excavator">Excavators</option>
              <option value="tipper">Tippers</option>
              <option value="loader">Loaders</option>
              <option value="crane">Cranes</option>
            </select>
          </div>
          <div className="flex items-end">
            <button className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">
              <Filter className="w-4 h-4" />
              <span>Apply Filters</span>
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Working Hours</p>
              <p className="text-2xl font-bold text-gray-900">
                {dailyLogsData.reduce((sum, log) => sum + log.workingHours, 0).toFixed(1)}hrs
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Idle Hours</p>
              <p className="text-2xl font-bold text-gray-900">
                {dailyLogsData.reduce((sum, log) => sum + log.idleHours, 0).toFixed(1)}hrs
              </p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Breakdown Hours</p>
              <p className="text-2xl font-bold text-gray-900">
                {dailyLogsData.reduce((sum, log) => sum + log.breakdownHours, 0).toFixed(1)}hrs
              </p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Utilization</p>
              <p className="text-2xl font-bold text-gray-900">
                {(dailyLogsData.reduce((sum, log) => sum + log.utilizationToday, 0) / dailyLogsData.length).toFixed(1)}%
              </p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Activity className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Daily Logs Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Equipment Daily Logs - {selectedDate}</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Equipment</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Operator & Shift</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hours Breakdown</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Distance/Production</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fuel & Efficiency</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status & Issues</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {dailyLogsData.map((log) => (
                <tr key={log.equipmentId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{log.equipmentNumber}</div>
                      <div className="text-sm text-gray-500">{log.equipmentType} - ID: {log.equipmentId}</div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getCategoryColor(log.category)}`}>
                        {log.category}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{log.operator}</div>
                      <div className="text-sm text-gray-500">{log.operatorPhone}</div>
                      <div className="text-xs text-gray-400">{log.shift}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm">
                      <div className="text-green-600">Working: {log.workingHours}hrs</div>
                      <div className="text-yellow-600">Idle: {log.idleHours}hrs</div>
                      <div className="text-red-600">Breakdown: {log.breakdownHours}hrs</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm">
                      {log.kmRun > 0 && <div className="text-gray-900">Distance: {log.kmRun}km</div>}
                      {log.trips && <div className="text-gray-600">Trips: {log.trips}</div>}
                      <div className="text-blue-600 text-xs">{log.productionData}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm">
                      <div className="font-medium text-gray-900">{log.fuelConsumed}L</div>
                      <div className="text-gray-600">Eff: {log.efficiency}L/Hr</div>
                      <div className="text-orange-600">{log.utilizationToday.toFixed(1)}% util</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm">
                      {log.issues.length > 0 ? (
                        <div>
                          <div className="flex items-center text-red-600 mb-1">
                            <AlertTriangle className="w-4 h-4 mr-1" />
                            {log.issues.length} issue(s)
                          </div>
                          <div className="text-xs text-red-600">{log.issues[0]}</div>
                        </div>
                      ) : (
                        <div className="flex items-center text-green-600">
                          <CheckCircle className="w-4 h-4 mr-1" />
                          No Issues
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button className="text-orange-600 hover:text-orange-900 mr-3">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="text-green-600 hover:text-green-900 mr-3">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button className="text-blue-600 hover:text-blue-900">
                      <Download className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DailyLogs;