import React, { useState, useMemo } from 'react';
import { 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  DollarSign, 
  Wrench, 
  Fuel, 
  Clock, 
  BarChart3, 
  Download, 
  Filter,
  ArrowUpDown,
  XCircle,
  CheckCircle,
  FileText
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
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Area,
  AreaChart
} from 'recharts';

const HirePMDebit = () => {
  const [dateRange, setDateRange] = useState('past30days');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [viewTab, setViewTab] = useState('overview');
  const [equipmentFilter, setEquipmentFilter] = useState('all');
  const [debitTypeFilter, setDebitTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('totalDebit');
  const [sortOrder, setSortOrder] = useState('desc');

  // Dummy data for MEIL hire P&M debit tracking
  const debitData = [
    {
      id: 'DEB001',
      equipmentId: 'EXC001',
      equipmentName: 'CAT 320D Excavator',
      equipmentType: 'Excavator',
      vendor: 'ABC Construction Equipment',
      project: 'Amas Dharbhanga',
      bu: 'Infrastructure',
      vertical: 'Construction',
      debitType: 'Excess Fuel',
      debitAmount: 45000,
      excessQuantity: 120,
      unit: 'Liters',
      date: '2024-08-25',
      reason: 'Fuel consumption exceeded norms by 20%',
      status: 'Pending',
      approvedBy: null,
      monthlyHireCharges: 450000
    },
    {
      id: 'DEB002',
      equipmentId: 'TIP002',
      equipmentName: 'TATA 2518 Tipper',
      equipmentType: 'Tipper',
      vendor: 'Prime Heavy Machinery',
      project: 'Mumbai Metro Phase 3',
      bu: 'Infrastructure',
      vertical: 'Transportation',
      debitType: 'Breakdown',
      debitAmount: 75000,
      excessQuantity: 0,
      unit: 'Hours',
      date: '2024-08-20',
      reason: 'Engine failure - 18 hours downtime',
      status: 'Approved',
      approvedBy: 'Site Engineer',
      monthlyHireCharges: 320000
    },
    {
      id: 'DEB003',
      equipmentId: 'CRN003',
      equipmentName: 'Liebherr 550 Crane',
      equipmentType: 'Crane',
      vendor: 'Elite Plant Hire',
      project: 'Delhi Expressway',
      bu: 'Infrastructure',
      vertical: 'Construction',
      debitType: 'Late Delivery',
      debitAmount: 25000,
      excessQuantity: 2,
      unit: 'Days',
      date: '2024-08-18',
      reason: 'Equipment delivered 2 days late',
      status: 'Approved',
      approvedBy: 'Project Manager',
      monthlyHireCharges: 680000
    },
    {
      id: 'DEB004',
      equipmentId: 'BLD004',
      equipmentName: 'Komatsu D65 Bulldozer',
      equipmentType: 'Bulldozer',
      vendor: 'Metro Equipment Solutions',
      project: 'Bangalore IT Park',
      bu: 'Commercial',
      vertical: 'Development',
      debitType: 'Excess Fuel',
      debitAmount: 32000,
      excessQuantity: 85,
      unit: 'Liters',
      date: '2024-08-28',
      reason: 'Fuel consumption above standard norms',
      status: 'Under Review',
      approvedBy: null,
      monthlyHireCharges: 390000
    },
    {
      id: 'DEB005',
      equipmentId: 'GRD005',
      equipmentName: 'CAT 140M Grader',
      equipmentType: 'Grader',
      vendor: 'Reliable Equipment Co',
      project: 'Chennai Port Road',
      bu: 'Infrastructure',
      vertical: 'Transportation',
      debitType: 'Poor Performance',
      debitAmount: 18000,
      excessQuantity: 15,
      unit: 'Percentage',
      date: '2024-08-22',
      reason: 'Performance below contractual standards',
      status: 'Disputed',
      approvedBy: null,
      monthlyHireCharges: 280000
    },
    {
      id: 'DEB006',
      equipmentId: 'MIX006',
      equipmentName: 'Schwing 28M Pump',
      equipmentType: 'Concrete Pump',
      vendor: 'ABC Construction Equipment',
      project: 'Hyderabad Metro',
      bu: 'Infrastructure',
      vertical: 'Transportation',
      debitType: 'Breakdown',
      debitAmount: 55000,
      excessQuantity: 0,
      unit: 'Hours',
      date: '2024-08-26',
      reason: 'Hydraulic system failure - 14 hours downtime',
      status: 'Pending',
      approvedBy: null,
      monthlyHireCharges: 520000
    }
  ];

  // Aggregate data by different dimensions
  const summaryStats = useMemo(() => {
    const totalDebit = debitData.reduce((sum, item) => sum + item.debitAmount, 0);
    const totalHireCharges = debitData.reduce((sum, item) => sum + item.monthlyHireCharges, 0);
    const debitPercentage = (totalDebit / totalHireCharges) * 100;
    
    const statusCounts = debitData.reduce((acc, item) => {
      acc[item.status] = (acc[item.status] || 0) + 1;
      return acc;
    }, {});

    const typeWiseDebits = debitData.reduce((acc, item) => {
      acc[item.debitType] = (acc[item.debitType] || 0) + item.debitAmount;
      return acc;
    }, {});

    return {
      totalDebit,
      totalHireCharges,
      debitPercentage,
      totalItems: debitData.length,
      statusCounts,
      typeWiseDebits
    };
  }, []);

  const debitTypeData = useMemo(() => {
    const typeMap = new Map();
    debitData.forEach(item => {
      const type = item.debitType;
      if (!typeMap.has(type)) {
        typeMap.set(type, {
          type,
          totalAmount: 0,
          count: 0,
          avgAmount: 0
        });
      }
      const t = typeMap.get(type);
      t.totalAmount += item.debitAmount;
      t.count += 1;
      typeMap.set(type, t);
    });

    return Array.from(typeMap.values()).map(t => ({
      ...t,
      avgAmount: t.totalAmount / t.count
    })).sort((a, b) => b.totalAmount - a.totalAmount);
  }, []);

  const projectWiseData = useMemo(() => {
    const projectMap = new Map();
    debitData.forEach(item => {
      const project = item.project;
      if (!projectMap.has(project)) {
        projectMap.set(project, {
          project,
          totalDebit: 0,
          totalHireCharges: 0,
          equipmentCount: 0,
          debitItems: 0
        });
      }
      const p = projectMap.get(project);
      p.totalDebit += item.debitAmount;
      p.totalHireCharges += item.monthlyHireCharges;
      p.equipmentCount += 1;
      p.debitItems += 1;
      projectMap.set(project, p);
    });

    return Array.from(projectMap.values()).map(p => ({
      ...p,
      debitPercentage: (p.totalDebit / p.totalHireCharges) * 100
    }));
  }, []);

  const vendorWiseData = useMemo(() => {
    const vendorMap = new Map();
    debitData.forEach(item => {
      const vendor = item.vendor;
      if (!vendorMap.has(vendor)) {
        vendorMap.set(vendor, {
          vendor,
          totalDebit: 0,
          equipmentCount: 0,
          debitItems: 0
        });
      }
      const v = vendorMap.get(vendor);
      v.totalDebit += item.debitAmount;
      v.equipmentCount += 1;
      v.debitItems += 1;
      vendorMap.set(vendor, v);
    });

    return Array.from(vendorMap.values()).sort((a, b) => b.totalDebit - a.totalDebit);
  }, []);

  // Filter data based on selected filters
  const filteredData = useMemo(() => {
    let data = debitData;
    
    if (equipmentFilter !== 'all') {
      data = data.filter(item => item.equipmentType === equipmentFilter);
    }
    
    if (debitTypeFilter !== 'all') {
      data = data.filter(item => item.debitType === debitTypeFilter);
    }
    
    return data.sort((a, b) => {
      if (sortBy === 'totalDebit') {
        return sortOrder === 'asc' ? a.debitAmount - b.debitAmount : b.debitAmount - a.debitAmount;
      }
      return sortOrder === 'asc' ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date);
    });
  }, [equipmentFilter, debitTypeFilter, sortBy, sortOrder]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Approved': return 'bg-green-100 text-green-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Under Review': return 'bg-blue-100 text-blue-800';
      case 'Disputed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Approved': return <CheckCircle className="w-4 h-4" />;
      case 'Pending': return <Clock className="w-4 h-4" />;
      case 'Under Review': return <FileText className="w-4 h-4" />;
      case 'Disputed': return <XCircle className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getDebitTypeIcon = (type) => {
    switch (type) {
      case 'Excess Fuel': return <Fuel className="w-4 h-4" />;
      case 'Breakdown': return <Wrench className="w-4 h-4" />;
      case 'Late Delivery': return <Clock className="w-4 h-4" />;
      case 'Poor Performance': return <AlertTriangle className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const equipmentTypes = [...new Set(debitData.map(item => item.equipmentType))];
  const debitTypes = [...new Set(debitData.map(item => item.debitType))];

  const pieChartData = debitTypeData.map((item, index) => ({
    ...item,
    color: ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4'][index % 5]
  }));

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Hire P&M Debit</h2>
            <p className="text-sm text-gray-500">Track debit charges for excess fuel, breakdowns, and other issues for MEIL</p>
          </div>
        </div>

        {/* Date Range Selector */}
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
        {/* Total Debit Amount */}
        <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl p-4 sm:p-6 border border-red-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-red-600 mb-2">Total Debit Amount</p>
              <p className="text-2xl sm:text-3xl font-bold text-red-900">₹{(summaryStats.totalDebit / 100000).toFixed(1)}L</p>
              <p className="text-xs text-red-600 mt-2 flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" />+15.3% from last month
              </p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
              <DollarSign className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>

        {/* Debit Percentage */}
        <div className="bg-gradient-to-br from-orange-50 to-yellow-50 rounded-xl p-4 sm:p-6 border border-orange-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-orange-600 mb-2">Debit % of Hire Charges</p>
              <p className="text-2xl sm:text-3xl font-bold text-orange-900">{summaryStats.debitPercentage.toFixed(1)}%</p>
              <p className="text-xs text-orange-600 mt-2">Of total hire charges</p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
              <BarChart3 className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>

        {/* Total Debit Items */}
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 sm:p-6 border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-blue-600 mb-2">Total Debit Items</p>
              <p className="text-2xl sm:text-3xl font-bold text-blue-900">{summaryStats.totalItems}</p>
              <p className="text-xs text-blue-600 mt-2">Across all equipment</p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <FileText className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>

        {/* Pending Approvals */}
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-4 sm:p-6 border border-purple-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-purple-600 mb-2">Pending Approvals</p>
              <p className="text-2xl sm:text-3xl font-bold text-purple-900">{summaryStats.statusCounts['Pending'] || 0}</p>
              <p className="text-xs text-purple-600 mt-2">Requires attention</p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <Clock className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Debit by Type */}
        <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
            Debit Amount by Type
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <RechartsPieChart>
              <Pie
                data={pieChartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={120}
                dataKey="totalAmount"
                nameKey="type"
                label={({ name, value }) => `${name}: ₹${(value/1000).toFixed(0)}K`}
              >
                {pieChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value) => [`₹${(value/100000).toFixed(1)}L`, 'Amount']}
              />
            </RechartsPieChart>
          </ResponsiveContainer>
        </div>

        {/* Project-wise Debit Analysis */}
        <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <BarChart3 className="w-5 h-5 mr-2 text-blue-600" />
            Project-wise Debit Analysis
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={projectWiseData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="project" 
                fontSize={12} 
                angle={-45} 
                textAnchor="end" 
                height={80}
              />
              <YAxis 
                yAxisId="left"
                tickFormatter={(value) => `₹${(value/1000).toFixed(0)}K`}
                fontSize={12}
              />
              <YAxis 
                yAxisId="right"
                orientation="right"
                tickFormatter={(value) => `${value.toFixed(1)}%`}
                fontSize={12}
              />
              <Tooltip 
                formatter={(value, name) => {
                  if (name === 'totalDebit') return [`₹${(value/100000).toFixed(1)}L`, 'Total Debit'];
                  if (name === 'debitPercentage') return [`${value.toFixed(1)}%`, 'Debit %'];
                  return [value, name];
                }}
              />
              <Legend />
              <Bar yAxisId="left" dataKey="totalDebit" fill="#ef4444" name="Total Debit" />
              <Bar yAxisId="right" dataKey="debitPercentage" fill="#06b6d4" name="Debit %" />
            </BarChart>
          </ResponsiveContainer>
        </div>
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
            onClick={() => setViewTab('equipment')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              viewTab === 'equipment' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Equipment Wise
          </button>
          <button
            onClick={() => setViewTab('vendor')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              viewTab === 'vendor' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Vendor Wise
          </button>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={debitTypeFilter}
            onChange={(e) => setDebitTypeFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="all">All Debit Types</option>
            {debitTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          
          <button className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors">
            <Download className="w-4 h-4" />
            <span className="text-sm font-medium">Export</span>
          </button>
        </div>
      </div>

      {/* Content based on selected tab */}
      {viewTab === 'overview' && (
        <div className="grid grid-cols-1 gap-6">
          {/* Debit Type Analysis Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {debitTypeData.map((type, index) => (
              <div key={index} className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 hover:shadow-xl transition-all duration-300">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    {getDebitTypeIcon(type.type)}
                    <h3 className="font-semibold text-gray-900 text-sm">{type.type}</h3>
                  </div>
                  <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">{type.count} items</span>
                </div>
                <div className="space-y-2">
                  <div>
                    <p className="text-xs text-gray-600">Total Amount</p>
                    <p className="text-lg font-bold text-gray-900">₹{(type.totalAmount / 1000).toFixed(0)}K</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Average per Item</p>
                    <p className="text-sm font-semibold text-gray-700">₹{(type.avgAmount / 1000).toFixed(0)}K</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {viewTab === 'equipment' && (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Equipment Details
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Debit Type
                  </th>
                  <th 
                    className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => {
                      if (sortBy === 'totalDebit') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                      else { setSortBy('totalDebit'); setSortOrder('desc'); }
                    }}
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>Debit Amount</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </div>
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Reason
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredData.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-red-100 to-orange-100 rounded-lg flex items-center justify-center">
                          {getDebitTypeIcon(item.debitType)}
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-900">{item.equipmentName}</div>
                          <div className="text-xs text-gray-500">{item.equipmentType} • {item.vendor}</div>
                          <div className="text-xs text-gray-500">{item.project}</div>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                        {item.debitType}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="text-sm font-semibold text-gray-900">₹{(item.debitAmount / 1000).toLocaleString()}K</div>
                      <div className="text-xs text-gray-500">
                        {item.excessQuantity > 0 && `${item.excessQuantity} ${item.unit}`}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="text-xs text-gray-900 max-w-xs truncate" title={item.reason}>
                        {item.reason}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                        {getStatusIcon(item.status)}
                        <span className="ml-1">{item.status}</span>
                      </span>
                    </td>

                    <td className="px-6 py-4 text-center">
                      <div className="text-sm text-gray-900">{new Date(item.date).toLocaleDateString()}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {viewTab === 'vendor' && (
        <div className="grid grid-cols-1 gap-6">
          {vendorWiseData.map((vendor, index) => (
            <div key={index} className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                    <span className="text-lg text-white">🏢</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{vendor.vendor}</h3>
                    <p className="text-sm text-gray-600">{vendor.equipmentCount} equipment, {vendor.debitItems} debit items</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-red-50 rounded-lg p-4 border border-red-100">
                  <p className="text-xs font-medium text-red-600 mb-2">Total Debit Amount</p>
                  <p className="text-2xl font-bold text-red-900">₹{(vendor.totalDebit / 100000).toFixed(1)}L</p>
                </div>

                <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                  <p className="text-xs font-medium text-blue-600 mb-2">Average per Equipment</p>
                  <p className="text-2xl font-bold text-blue-900">₹{(vendor.totalDebit / vendor.equipmentCount / 1000).toFixed(0)}K</p>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 border border-gray-100">
                  <p className="text-xs font-medium text-gray-600 mb-2">Debit Items</p>
                  <p className="text-2xl font-bold text-gray-900">{vendor.debitItems}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100">
                <button className="text-sm text-purple-600 hover:text-purple-800 font-medium">View Details</button>
                <button className="text-sm text-gray-600 hover:text-gray-800 font-medium">Generate Report</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HirePMDebit;
