import React, { useState, useMemo } from 'react';
import { 
  Users, 
  FileText, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  TrendingUp, 
  Filter, 
  Download,
  User,
  Building,
  DollarSign,
  Calendar
} from 'lucide-react';
import {
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const OnlineProcessForHiring = () => {
  const [dateRange, setDateRange] = useState('past30days');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [viewTab, setViewTab] = useState('overview');

  // Dummy data for MEIL hiring process
  const processStages = [
    { stage: 'Vendor Registration', count: 45, completed: 38, pending: 7, avgDays: 2.5 },
    { stage: 'Offer Collection', count: 38, completed: 32, pending: 6, avgDays: 3.2 },
    { stage: 'Work Order Prep', count: 32, completed: 28, pending: 4, avgDays: 1.8 },
    { stage: 'Billing Preparation', count: 28, completed: 25, pending: 3, avgDays: 2.1 },
    { stage: 'Authentication', count: 25, completed: 22, pending: 3, avgDays: 1.5 }
  ];

  const vendorData = [
    { 
      id: 'V001', 
      name: 'ABC Construction Equipment', 
      registrationDate: '2024-08-15',
      status: 'Active',
      equipmentTypes: ['Excavator', 'Tipper'],
      activeContracts: 3,
      totalValue: 2500000,
      stage: 'Billing Preparation'
    },
    {
      id: 'V002',
      name: 'Prime Heavy Machinery',
      registrationDate: '2024-08-10',
      status: 'Active',
      equipmentTypes: ['Crane', 'Loader'],
      activeContracts: 2,
      totalValue: 1800000,
      stage: 'Work Order Prep'
    },
    {
      id: 'V003',
      name: 'Metro Equipment Solutions',
      registrationDate: '2024-08-20',
      status: 'Pending',
      equipmentTypes: ['Mixer', 'Pump'],
      activeContracts: 1,
      totalValue: 750000,
      stage: 'Offer Collection'
    },
    {
      id: 'V004',
      name: 'Elite Plant Hire',
      registrationDate: '2024-08-05',
      status: 'Active',
      equipmentTypes: ['Bulldozer', 'Grader'],
      activeContracts: 4,
      totalValue: 3200000,
      stage: 'Authentication'
    },
    {
      id: 'V005',
      name: 'Reliable Equipment Co',
      registrationDate: '2024-08-25',
      status: 'Pending',
      equipmentTypes: ['Excavator', 'Tipper'],
      activeContracts: 0,
      totalValue: 0,
      stage: 'Vendor Registration'
    }
  ];

  const workOrders = [
    {
      id: 'WO2024001',
      vendor: 'ABC Construction Equipment',
      equipment: 'CAT 320D Excavator',
      project: 'Amas Dharbhanga',
      startDate: '2024-09-01',
      duration: '6 months',
      value: 850000,
      status: 'Active'
    },
    {
      id: 'WO2024002',
      vendor: 'Prime Heavy Machinery',
      equipment: 'Liebherr 550 Crane',
      project: 'Mumbai Metro Phase 3',
      startDate: '2024-08-28',
      duration: '8 months',
      value: 1200000,
      status: 'Active'
    },
    {
      id: 'WO2024003',
      vendor: 'Elite Plant Hire',
      equipment: 'Komatsu D65 Bulldozer',
      project: 'Delhi Expressway',
      startDate: '2024-09-05',
      duration: '4 months',
      value: 650000,
      status: 'Pending Authentication'
    }
  ];

  const summaryStats = useMemo(() => {
    const totalVendors = vendorData.length;
    const activeVendors = vendorData.filter(v => v.status === 'Active').length;
    const totalContracts = vendorData.reduce((sum, v) => sum + v.activeContracts, 0);
    const totalValue = vendorData.reduce((sum, v) => sum + v.totalValue, 0);
    
    return { totalVendors, activeVendors, totalContracts, totalValue };
  }, [vendorData]);

  const stageColors = ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444'];

  const statusDistribution = [
    { name: 'Active', value: 3, color: '#10b981' },
    { name: 'Pending', value: 2, color: '#f59e0b' }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Pending Authentication': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Online Process for Hiring</h2>
            <p className="text-sm text-gray-500">Vendor registration, offer collection, work orders & billing for MEIL</p>
          </div>
        </div>

        {/* Range selector */}
        <div className="flex items-center space-x-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="past7days">Past 7 days</option>
            <option value="past30days">Past 30 days</option>
            <option value="past90days">Past 90 days</option>
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Vendors */}
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-4 sm:p-6 border border-purple-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-purple-600 mb-2">Total Vendors</p>
              <p className="text-2xl sm:text-3xl font-bold text-purple-900">{summaryStats.totalVendors}</p>
              <p className="text-xs text-purple-600 mt-2 flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" />+12% from last month
              </p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <Users className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>

        {/* Active Vendors */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 sm:p-6 border border-green-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-green-600 mb-2">Active Vendors</p>
              <p className="text-2xl sm:text-3xl font-bold text-green-900">{summaryStats.activeVendors}</p>
              <p className="text-xs text-green-600 mt-2">
                {((summaryStats.activeVendors / summaryStats.totalVendors) * 100).toFixed(1)}% of total
              </p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
              <CheckCircle className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>

        {/* Active Contracts */}
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 sm:p-6 border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-blue-600 mb-2">Active Contracts</p>
              <p className="text-2xl sm:text-3xl font-bold text-blue-900">{summaryStats.totalContracts}</p>
              <p className="text-xs text-blue-600 mt-2">Across all vendors</p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <FileText className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>

        {/* Total Contract Value */}
        <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-4 sm:p-6 border border-orange-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-orange-600 mb-2">Contract Value</p>
              <p className="text-2xl sm:text-3xl font-bold text-orange-900">₹{(summaryStats.totalValue / 10000000).toFixed(1)}Cr</p>
              <p className="text-xs text-orange-600 mt-2">Total active contracts</p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
              <DollarSign className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Process Flow Chart */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <Building className="w-5 h-5 mr-2 text-purple-600" />
            Hiring Process Flow - Current Month
          </h3>
        </div>

        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={processStages} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="stage" 
              fontSize={12} 
              angle={-45} 
              textAnchor="end" 
              height={100}
            />
            <YAxis fontSize={12} />
            <Tooltip 
              content={({ active, payload, label }) => {
                if (!active || !payload || payload.length === 0) return null;
                const data = payload[0].payload;
                return (
                  <div className="bg-white p-3 border border-gray-300 rounded-lg shadow-lg">
                    <p className="text-sm font-semibold text-gray-900">{label}</p>
                    <p className="text-sm text-green-600">Completed: {data.completed}</p>
                    <p className="text-sm text-yellow-600">Pending: {data.pending}</p>
                    <p className="text-sm text-gray-600">Avg Processing: {data.avgDays} days</p>
                  </div>
                );
              }}
            />
            <Legend />
            <Bar dataKey="completed" fill="#10b981" name="Completed" />
            <Bar dataKey="pending" fill="#f59e0b" name="Pending" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setViewTab('overview')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              viewTab === 'overview' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setViewTab('vendors')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              viewTab === 'vendors' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Vendors
          </button>
          <button
            onClick={() => setViewTab('workorders')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              viewTab === 'workorders' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Work Orders
          </button>
        </div>
        
        <button className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors">
          <Download className="w-4 h-4" />
          <span className="text-sm font-medium">Export</span>
        </button>
      </div>

      {/* Overview Tab */}
      {viewTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Vendor Status Distribution */}
          <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Vendor Status Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  dataKey="value"
                  nameKey="name"
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Process Efficiency Metrics */}
          <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Process Efficiency</h3>
            <div className="space-y-4">
              {processStages.map((stage, index) => {
                const completionRate = (stage.completed / stage.count) * 100;
                return (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-700">{stage.stage}</span>
                      <span className="text-sm text-gray-500">{completionRate.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${completionRate}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-gray-500">
                      Avg. {stage.avgDays} days processing time
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Vendors Tab */}
      {viewTab === 'vendors' && (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Vendor Details
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Equipment Types
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Active Contracts
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Total Value
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Current Stage
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {vendorData.map((vendor, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-lg flex items-center justify-center">
                          <User className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-900">{vendor.name}</div>
                          <div className="text-xs text-gray-500">ID: {vendor.id}</div>
                          <div className="text-xs text-gray-500">Registered: {vendor.registrationDate}</div>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(vendor.status)}`}>
                        {vendor.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-center">
                      <div className="flex flex-wrap justify-center gap-1">
                        {vendor.equipmentTypes.map((type, i) => (
                          <span key={i} className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 text-gray-800">
                            {type}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-center">
                      <span className="text-sm font-semibold text-gray-900">{vendor.activeContracts}</span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="text-sm font-semibold text-gray-900">
                        ₹{(vendor.totalValue / 100000).toLocaleString()}L
                      </div>
                    </td>

                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        {vendor.stage}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Work Orders Tab */}
      {viewTab === 'workorders' && (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Work Order Details
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Vendor & Equipment
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Project
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Duration
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Value
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {workOrders.map((wo, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-semibold text-gray-900">{wo.id}</div>
                        <div className="text-xs text-gray-500">Start: {wo.startDate}</div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{wo.vendor}</div>
                        <div className="text-xs text-gray-500">{wo.equipment}</div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                        {wo.project}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-center">
                      <span className="text-sm text-gray-900">{wo.duration}</span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="text-sm font-semibold text-gray-900">
                        ₹{(wo.value / 100000).toLocaleString()}L
                      </div>
                    </td>

                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(wo.status)}`}>
                        {wo.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default OnlineProcessForHiring;
