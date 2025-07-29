import React, { useState } from 'react';
import { Shield, AlertTriangle, MapPin, User, Clock, TrendingUp, Download, Eye, Bell, Filter } from 'lucide-react';

const Theft = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('7days');
  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [showAlerts, setShowAlerts] = useState(true);

  // Dummy data for fuel theft
  const theftData = {
    totalIncidents: 47,
    totalLossLiters: 2847,
    totalLossValue: 256230, // in INR
    criticalIncidents: 12,
    resolved: 23,
    pending: 24,
    incidents: [
      {
        id: "TH001",
        equipmentId: "EQ045",
        equipmentName: "Loader JCB-3DX",
        lossAmount: 150,
        severity: "high",
        time: "02:30",
        date: "29-07-2025",
        location: "Site B - Block 1",
        operator: "Suresh Babu",
        detectedBy: "GPS Alert System",
        status: "investigating",
        estimatedValue: 13500,
        alertTriggered: "Fuel level drop without engine activity"
      },
      {
        id: "TH002",
        equipmentId: "EQ023",
        equipmentName: "Tipper TATA-1618",
        lossAmount: 80,
        severity: "medium",
        time: "23:45",
        date: "28-07-2025",
        location: "Site C - Main Gate",
        operator: "Prakash Reddy",
        detectedBy: "Fuel Sensor",
        status: "resolved",
        estimatedValue: 7200,
        alertTriggered: "Rapid fuel consumption anomaly"
      },
      {
        id: "TH003",
        equipmentId: "EQ067",
        equipmentName: "Crane TATA-407",
        lossAmount: 200,
        severity: "critical",
        time: "01:15",
        date: "28-07-2025",
        location: "Site A - Block 5",
        operator: "Mahesh Kumar",
        detectedBy: "Manual Inspection",
        status: "pending",
        estimatedValue: 18000,
        alertTriggered: "Unauthorized access during non-working hours"
      },
      {
        id: "TH004",
        equipmentId: "EQ089",
        equipmentName: "Bulldozer D6T",
        lossAmount: 120,
        severity: "high",
        time: "03:20",
        date: "27-07-2025",
        location: "Site D - Zone 2",
        operator: "Venkat Rao",
        detectedBy: "Security Camera",
        status: "resolved",
        estimatedValue: 10800,
        alertTriggered: "Suspicious activity near fuel tank"
      },
      {
        id: "TH005",
        equipmentId: "EQ102",
        equipmentName: "Grader 140M",
        lossAmount: 95,
        severity: "medium",
        time: "22:10",
        date: "27-07-2025",
        location: "Site B - Block 3",
        operator: "Krishna Kumar",
        detectedBy: "Fuel Monitoring System",
        status: "investigating",
        estimatedValue: 8550,
        alertTriggered: "Fuel level inconsistency detected"
      }
    ]
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'resolved': return 'text-green-600 bg-green-50';
      case 'investigating': return 'text-blue-600 bg-blue-50';
      case 'pending': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'high': return <AlertTriangle className="w-4 h-4 text-orange-500" />;
      default: return <Shield className="w-4 h-4 text-yellow-500" />;
    }
  };

  const filteredIncidents = theftData.incidents.filter(incident => {
    return selectedSeverity === 'all' || incident.severity === selectedSeverity;
  });

  const severityStats = [
    { name: 'Critical', count: 12, color: 'bg-red-500' },
    { name: 'High', count: 18, color: 'bg-orange-500' },
    { name: 'Medium', count: 13, color: 'bg-yellow-500' },
    { name: 'Low', count: 4, color: 'bg-blue-500' }
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Fuel Theft Detection</h2>
            <p className="text-sm text-gray-500">Monitor and track fuel theft incidents with immediate alerts</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <button 
            onClick={() => setShowAlerts(!showAlerts)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${showAlerts ? 'bg-red-500 text-white' : 'bg-gray-100 hover:bg-gray-200'}`}
          >
            <Bell className="w-4 h-4" />
            <span className="text-sm font-medium">Live Alerts</span>
          </button>
          <select 
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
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

      {/* Alert Banner */}
      {showAlerts && (
        <div className="bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-xl p-6 mb-8 shadow-lg">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center animate-pulse shadow-lg">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-red-800 mb-1">Active Security Alert</h3>
              <p className="text-sm text-red-700">2 critical incidents require immediate attention • Last alert: 5 mins ago</p>
            </div>
            <button className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
              View Details
            </button>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-6 border border-red-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-600 mb-2">Total Incidents</p>
              <p className="text-3xl font-bold text-red-900">{theftData.totalIncidents}</p>
              <p className="text-xs text-red-600 mt-2 flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" />
                +8% from last week
              </p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
              <Shield className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-6 border border-orange-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-600 mb-2">Fuel Lost</p>
              <p className="text-3xl font-bold text-orange-900">{theftData.totalLossLiters.toLocaleString()}L</p>
              <p className="text-xs text-orange-600 mt-2">₹{theftData.totalLossValue.toLocaleString()}</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
              <TrendingUp className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600 mb-2">Resolved</p>
              <p className="text-3xl font-bold text-blue-900">{theftData.resolved}</p>
              <p className="text-xs text-blue-600 mt-2">49% resolution rate</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <Shield className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-600 mb-2">Pending Action</p>
              <p className="text-3xl font-bold text-yellow-900">{theftData.pending}</p>
              <p className="text-xs text-yellow-600 mt-2">Requires investigation</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl flex items-center justify-center shadow-lg">
              <AlertTriangle className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Severity Distribution */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Incidents by Severity</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {severityStats.map((stat, index) => (
            <div key={index} className="flex items-center space-x-4 p-6 bg-white rounded-xl border border-gray-200 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className={`w-4 h-4 rounded-full ${stat.color} shadow-md`}></div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-gray-900 mb-1">{stat.name}</p>
                <p className="text-2xl font-bold text-gray-800">{stat.count}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Filter by Severity:</span>
          </div>
          <select 
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <button className="flex items-center space-x-1 px-3 py-2 text-red-600 hover:text-red-800 text-sm">
          <Eye className="w-4 h-4" />
          <span>View All Incidents</span>
        </button>
      </div>

      {/* Incidents Table */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Incident</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Equipment</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Loss Details</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Location & Time</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Detection</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {filteredIncidents.map((incident, index) => (
                <tr key={index} className="hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-25 transition-all duration-200">
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="flex items-center space-x-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 shadow-md ${getSeverityColor(incident.severity)}`}>
                        {getSeverityIcon(incident.severity)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">{incident.id}</p>
                        <p className={`text-xs font-semibold capitalize ${getSeverityColor(incident.severity).split(' ')[0]}`}>
                          {incident.severity}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{incident.equipmentName}</p>
                      <p className="text-xs text-gray-600 font-medium">{incident.equipmentId}</p>
                      <p className="text-xs text-gray-500">Op: {incident.operator}</p>
                    </div>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="bg-red-50 rounded-lg p-3 border border-red-100">
                      <p className="text-sm font-bold text-red-700">{incident.lossAmount}L</p>
                      <p className="text-xs text-red-600 font-medium">₹{incident.estimatedValue.toLocaleString()}</p>
                    </div>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 text-sm text-gray-900">
                        <MapPin className="w-4 h-4 text-gray-500" />
                        <span className="truncate max-w-32 font-medium">{incident.location}</span>
                      </div>
                      <div className="flex items-center space-x-2 text-xs text-gray-600">
                        <Clock className="w-3 h-3 text-gray-400" />
                        <span className="font-medium">{incident.time} • {incident.date}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="bg-blue-50 rounded-lg p-3 border border-blue-100">
                      <p className="text-sm font-semibold text-blue-900">{incident.detectedBy}</p>
                      <p className="text-xs text-blue-700 max-w-40 truncate">{incident.alertTriggered}</p>
                    </div>
                  </td>
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="space-y-2">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold capitalize shadow-sm ${getStatusColor(incident.status)}`}>
                        {incident.status}
                      </span>
                      {incident.status === 'pending' && (
                        <button className="block text-xs text-red-600 hover:text-red-800 font-bold bg-red-50 hover:bg-red-100 px-2 py-1 rounded-md transition-colors">
                          Investigate
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-200 flex items-center justify-between">
        <p className="text-xs text-gray-500">
          Showing {filteredIncidents.length} of {theftData.incidents.length} incidents • Last updated: {new Date().toLocaleString()}
        </p>
        <div className="flex items-center space-x-2 text-xs text-gray-500">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Real-time monitoring active</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Theft;