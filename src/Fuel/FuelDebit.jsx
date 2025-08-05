import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, TrendingDown, AlertTriangle, Filter, Download, 
  Calendar, Search, BarChart3, PieChart, Activity, Clock,
  Fuel, CreditCard, Users, Building2, ArrowUpRight, ArrowDownRight,
  Target, Zap, RefreshCw, ChevronDown, Eye, DollarSign
} from 'lucide-react';

const FuelDebit = () => {
  const [activeTab, setActiveTab] = useState('both');
  const [dateRange, setDateRange] = useState('30days');
  const [customDateFrom, setCustomDateFrom] = useState('');
  const [customDateTo, setCustomDateTo] = useState('');
  const [sortBy, setSortBy] = useState('debitAmount');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSite, setSelectedSite] = useState('all');

  // Enhanced sample data with more comprehensive information
  const fuelDebitData = {
    summary: {
      both: {
        totalDebit: 28475600,
        monthlyBurn: 3456700,
        pendingSettlement: 5678900,
        criticalDebits: 8,
        averageDebitPerAsset: 45600,
        fuelEfficiencyVariance: -12.4,
        costPerLiter: 92.5,
        totalLitersIssued: 308500
      },
      hired: {
        totalDebit: 18475600,
        monthlyBurn: 2156700,
        pendingSettlement: 3678900,
        criticalDebits: 5,
        averageDebitPerAsset: 52300,
        fuelEfficiencyVariance: -15.2,
        costPerLiter: 94.2,
        totalLitersIssued: 196200
      },
      own: {
        totalDebit: 10000000,
        monthlyBurn: 1300000,
        pendingSettlement: 2000000,
        criticalDebits: 3,
        averageDebitPerAsset: 38900,
        fuelEfficiencyVariance: -8.7,
        costPerLiter: 89.1,
        totalLitersIssued: 112300
      }
    },
    topDebits: [
      {
        id: "MEI-2025-001",
        assetType: "Excavator CAT-385C",
        assetId: "MEI-EX-385-001",
        site: "Hyderabad Metro Phase-III",
        contractor: "L&T Construction Equipment",
        contractorType: "hired",
        debitAmount: 456780,
        fuelIssued: 4840,
        excessFuel: 840,
        efficiency: 68.2,
        daysOverdue: 15,
        status: "critical",
        operator: "Rajesh Kumar",
        workOrder: "WO-HYD-2025-001",
        businessUnit: "Transportation",
        lastUpdated: "2025-08-04T14:30:00",
        fuelRate: 94.3,
        expectedConsumption: 4000,
        variance: 21.0
      },
      {
        id: "MEI-2025-002",
        assetType: "Crane TATA-LPK-2518",
        assetId: "MEI-CR-2518-003",
        site: "Polavaram Dam Construction",
        contractor: "Megha Engineering (Own)",
        contractorType: "own",
        debitAmount: 389560,
        fuelIssued: 4230,
        excessFuel: 230,
        efficiency: 89.4,
        daysOverdue: 5,
        status: "pending",
        operator: "Venkat Rao",
        workOrder: "WO-POL-2025-078",
        businessUnit: "Water Resources",
        lastUpdated: "2025-08-04T16:45:00",
        fuelRate: 92.1,
        expectedConsumption: 4000,
        variance: 5.8
      },
      {
        id: "MEI-2025-003",
        assetType: "Bulldozer CAT-D8T",
        assetId: "MEI-BD-D8T-007",
        site: "Kaleshwaram Lift Irrigation",
        contractor: "ACC Heavy Equipment",
        contractorType: "hired",
        debitAmount: 345670,
        fuelIssued: 3890,
        excessFuel: 390,
        efficiency: 74.5,
        daysOverdue: 0,
        status: "processing",
        operator: "Suresh Reddy",
        workOrder: "WO-KAL-2025-045",
        businessUnit: "Water Resources",
        lastUpdated: "2025-08-05T09:15:00",
        fuelRate: 88.9,
        expectedConsumption: 3500,
        variance: 11.1
      },
      {
        id: "MEI-2025-004",
        assetType: "Tipper TATA-3118",
        assetId: "MEI-TP-3118-012",
        site: "Amaravati Capital City",
        contractor: "Mahindra Logistics",
        contractorType: "hired",
        debitAmount: 289450,
        fuelIssued: 3240,
        excessFuel: 240,
        efficiency: 82.1,
        daysOverdue: 8,
        status: "pending",
        operator: "Prakash Singh",
        workOrder: "WO-AMA-2025-032",
        businessUnit: "Urban Development",
        lastUpdated: "2025-08-03T11:20:00",
        fuelRate: 89.4,
        expectedConsumption: 3000,
        variance: 8.0
      },
      {
        id: "MEI-2025-005",
        assetType: "Loader CAT-980M",
        assetId: "MEI-LD-980-004",
        site: "Vijayawada Outer Ring Road",
        contractor: "Megha Engineering (Own)",
        contractorType: "own",
        debitAmount: 234560,
        fuelIssued: 2680,
        excessFuel: 180,
        efficiency: 91.2,
        daysOverdue: 0,
        status: "settled",
        operator: "Krishna Murthy",
        workOrder: "WO-VJA-2025-067",
        businessUnit: "Transportation",
        lastUpdated: "2025-08-05T08:30:00",
        fuelRate: 87.5,
        expectedConsumption: 2500,
        variance: 7.2
      }
    ],
    sites: ["All Sites", "Hyderabad Metro Phase-III", "Polavaram Dam Construction", "Kaleshwaram Lift Irrigation", "Amaravati Capital City", "Vijayawada Outer Ring Road", "Warangal Industrial Park"],
    analytics: {
      fuelTrends: [
        { month: "Apr", hired: 1800, own: 1200, target: 2500 },
        { month: "May", hired: 2100, own: 1350, target: 2600 },
        { month: "Jun", hired: 1950, own: 1280, target: 2550 },
        { month: "Jul", hired: 2300, own: 1400, target: 2700 },
        { month: "Aug", hired: 2160, own: 1300, target: 2650 }
      ],
      efficiencyMetrics: {
        hired: { current: 72.4, target: 85.0, variance: -12.6 },
        own: { current: 89.2, target: 90.0, variance: -0.8 }
      }
    }
  };

  // Filter data based on active tab
  const filteredData = useMemo(() => {
    let filtered = fuelDebitData.topDebits;
    
    if (activeTab !== 'both') {
      filtered = filtered.filter(item => item.contractorType === activeTab);
    }
    
    if (searchTerm) {
      filtered = filtered.filter(item => 
        item.assetType.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.site.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.contractor.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.assetId.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    if (selectedSite !== 'all') {
      filtered = filtered.filter(item => item.site === selectedSite);
    }
    
    // Sort data
    filtered.sort((a, b) => {
      let aVal = a[sortBy];
      let bVal = b[sortBy];
      
      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }
      
      if (sortOrder === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });
    
    return filtered;
  }, [activeTab, searchTerm, selectedSite, sortBy, sortOrder]);

  const currentSummary = fuelDebitData.summary[activeTab];
  
  // Pagination
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const currentData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'processing': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'settled': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getVarianceColor = (variance) => {
    if (variance > 15) return 'text-red-600';
    if (variance > 10) return 'text-yellow-600';
    return 'text-green-600';
  };

  const formatCurrency = (amount) => {
    return `₹${(amount / 100000).toFixed(1)}L`;
  };

  const formatNumber = (num) => {
    return num.toLocaleString('en-IN');
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Fuel Debit Analytics</h1>
              <p className="text-gray-600 mt-1">Real-time fuel consumption and debit monitoring</p>
            </div>
            <div className="flex items-center space-x-3">
              <button className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                <RefreshCw className="w-4 h-4" />
                <span className="text-sm font-medium">Refresh</span>
              </button>
              <button className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors">
                <Download className="w-4 h-4" />
                <span className="text-sm font-medium">Export Report</span>
              </button>
            </div>
          </div>

          {/* Asset Type Tabs */}
          <div className="flex items-center space-x-1 bg-white rounded-lg p-1 border border-gray-200 w-fit">
            {[
              { key: 'both', label: 'All Assets', icon: Activity },
              { key: 'hired', label: 'Hired Assets', icon: Users },
              { key: 'own', label: 'Own Assets', icon: Building2 }
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  activeTab === key
                    ? 'bg-orange-600 text-white shadow-sm'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-white" />
              </div>
              <div className="flex items-center space-x-1 text-red-600">
                <TrendingUp className="w-4 h-4" />
                <span className="text-sm font-medium">+8.4%</span>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Debit Amount</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(currentSummary.totalDebit)}</p>
              <p className="text-xs text-gray-500 mt-1">Monthly burn: {formatCurrency(currentSummary.monthlyBurn)}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-600 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <div className="flex items-center space-x-1 text-red-600">
                <Clock className="w-4 h-4" />
                <span className="text-sm font-medium">{currentSummary.criticalDebits}</span>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Pending Settlement</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(currentSummary.pendingSettlement)}</p>
              <p className="text-xs text-red-600 mt-1">Critical: {currentSummary.criticalDebits} debits</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                <Target className="w-6 h-6 text-white" />
              </div>
              <div className={`flex items-center space-x-1 ${currentSummary.fuelEfficiencyVariance > 0 ? 'text-green-600' : 'text-red-600'}`}>
                {currentSummary.fuelEfficiencyVariance > 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                <span className="text-sm font-medium">{Math.abs(currentSummary.fuelEfficiencyVariance)}%</span>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Fuel Efficiency</p>
              <p className="text-2xl font-bold text-gray-900">
                {currentSummary.fuelEfficiencyVariance > 0 ? '+' : ''}{currentSummary.fuelEfficiencyVariance}%
              </p>
              <p className="text-xs text-gray-500 mt-1">vs. target efficiency</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                <Fuel className="w-6 h-6 text-white" />
              </div>
              <div className="flex items-center space-x-1 text-blue-600">
                <BarChart3 className="w-4 h-4" />
                <span className="text-sm font-medium">₹{currentSummary.costPerLiter}</span>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Total Fuel Issued</p>
              <p className="text-2xl font-bold text-gray-900">{formatNumber(currentSummary.totalLitersIssued)}L</p>
              <p className="text-xs text-gray-500 mt-1">Avg. rate: ₹{currentSummary.costPerLiter}/L</p>
            </div>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search assets, sites, contractors..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-64 focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <select
                value={selectedSite}
                onChange={(e) => setSelectedSite(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="all">All Sites</option>
                {fuelDebitData.sites.slice(1).map(site => (
                  <option key={site} value={site}>{site}</option>
                ))}
              </select>

              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="7days">Last 7 days</option>
                <option value="30days">Last 30 days</option>
                <option value="90days">Last 90 days</option>
                <option value="custom">Custom Range</option>
              </select>

              {dateRange === 'custom' && (
                <div className="flex items-center space-x-2">
                  <input
                    type="date"
                    value={customDateFrom}
                    onChange={(e) => setCustomDateFrom(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                  <span className="text-gray-500">to</span>
                  <input
                    type="date"
                    value={customDateTo}
                    onChange={(e) => setCustomDateTo(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              >
                <option value="debitAmount">Debit Amount</option>
                <option value="fuelIssued">Fuel Issued</option>
                <option value="variance">Variance</option>
                <option value="daysOverdue">Days Overdue</option>
                <option value="lastUpdated">Last Updated</option>
              </select>
              <button
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </button>
            </div>
          </div>
        </div>

        {/* Top Debits Table */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Top Fuel Debits</h3>
            <p className="text-sm text-gray-600">Showing {currentData.length} of {filteredData.length} debits</p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Asset Details</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Site & Contractor</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">Debit Amount</th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">Fuel Details</th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">Efficiency</th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {currentData.map((debit, index) => (
                  <tr key={debit.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-orange-100 to-red-100 rounded-lg flex items-center justify-center border border-orange-200">
                          <span className="text-xs font-bold text-orange-600">{debit.assetType.split('-')[0]}</span>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-900">{debit.assetType}</div>
                          <div className="text-xs text-gray-500">{debit.assetId}</div>
                          <div className="text-xs text-gray-500">WO: {debit.workOrder}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{debit.site}</div>
                        <div className="text-xs text-gray-500">{debit.contractor}</div>
                        <div className="text-xs text-gray-500">Op: {debit.operator}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="text-sm font-bold text-gray-900">₹{formatNumber(debit.debitAmount)}</div>
                      <div className="text-xs text-gray-500">@₹{debit.fuelRate}/L</div>
                      {debit.daysOverdue > 0 && (
                        <div className="text-xs text-red-600 font-medium">{debit.daysOverdue} days overdue</div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="text-sm font-semibold text-gray-900">{formatNumber(debit.fuelIssued)}L</div>
                      <div className="text-xs text-gray-500">Expected: {formatNumber(debit.expectedConsumption)}L</div>
                      <div className={`text-xs font-medium ${getVarianceColor(debit.variance)}`}>
                        Excess: {debit.excessFuel}L ({debit.variance}%)
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center">
                        <div className={`text-sm font-bold ${debit.efficiency > 85 ? 'text-green-600' : debit.efficiency > 70 ? 'text-yellow-600' : 'text-red-600'}`}>
                          {debit.efficiency}%
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                        <div 
                          className={`h-1.5 rounded-full ${debit.efficiency > 85 ? 'bg-green-500' : debit.efficiency > 70 ? 'bg-yellow-500' : 'bg-red-500'}`}
                          style={{ width: `${debit.efficiency}%` }}
                        ></div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${getStatusColor(debit.status)}`}>
                        {debit.status}
                      </span>
                      <div className="text-xs text-gray-500 mt-1">
                        {new Date(debit.lastUpdated).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <button className="p-1 text-gray-400 hover:text-orange-600 transition-colors">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="p-1 text-gray-400 hover:text-blue-600 transition-colors">
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
              <div className="text-sm text-gray-600">
                Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredData.length)} of {filteredData.length} results
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-600">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Fuel Consumption Trends */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Fuel Consumption Trends</h3>
                <p className="text-sm text-gray-600">Monthly fuel usage comparison</p>
              </div>
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                  <span className="text-xs text-gray-600">Hired</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-xs text-gray-600">Own</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 bg-gray-400 rounded-full"></div>
                  <span className="text-xs text-gray-600">Target</span>
                </div>
              </div>
            </div>
            
            <div className="space-y-4">
              {fuelDebitData.analytics.fuelTrends.map((trend, index) => (
                <div key={trend.month} className="flex items-center space-x-4">
                  <div className="w-8 text-xs font-medium text-gray-600">{trend.month}</div>
                  <div className="flex-1 flex items-center space-x-2">
                    <div className="flex-1 bg-gray-100 rounded-full h-2 relative">
                      <div 
                        className="absolute left-0 top-0 h-2 bg-orange-500 rounded-full"
                        style={{ width: `${(trend.hired / 3000) * 100}%` }}
                      ></div>
                      <div 
                        className="absolute left-0 top-0 h-2 bg-blue-500 rounded-full opacity-70"
                        style={{ width: `${(trend.own / 3000) * 100}%`, marginTop: '1px' }}
                      ></div>
                      <div 
                        className="absolute top-0 h-2 w-0.5 bg-gray-400"
                        style={{ left: `${(trend.target / 3000) * 100}%` }}
                      ></div>
                    </div>
                    <div className="text-xs text-gray-600 w-16 text-right">
                      {((trend.hired + trend.own) / 1000).toFixed(1)}K L
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Efficiency Metrics */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Efficiency Performance</h3>
                <p className="text-sm text-gray-600">Current vs target efficiency</p>
              </div>
              <Zap className="w-5 h-5 text-yellow-500" />
            </div>
            
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-900">Hired Assets</span>
                  <span className="text-sm text-gray-600">{fuelDebitData.analytics.efficiencyMetrics.hired.current}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 relative">
                  <div 
                    className="h-3 bg-gradient-to-r from-orange-500 to-red-500 rounded-full"
                    style={{ width: `${fuelDebitData.analytics.efficiencyMetrics.hired.current}%` }}
                  ></div>
                  <div 
                    className="absolute top-0 h-3 w-1 bg-gray-600 rounded"
                    style={{ left: `${fuelDebitData.analytics.efficiencyMetrics.hired.target}%` }}
                  ></div>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-gray-500">Current: {fuelDebitData.analytics.efficiencyMetrics.hired.current}%</span>
                  <span className="text-xs text-gray-500">Target: {fuelDebitData.analytics.efficiencyMetrics.hired.target}%</span>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-900">Own Assets</span>
                  <span className="text-sm text-gray-600">{fuelDebitData.analytics.efficiencyMetrics.own.current}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 relative">
                  <div 
                    className="h-3 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full"
                    style={{ width: `${fuelDebitData.analytics.efficiencyMetrics.own.current}%` }}
                  ></div>
                  <div 
                    className="absolute top-0 h-3 w-1 bg-gray-600 rounded"
                    style={{ left: `${fuelDebitData.analytics.efficiencyMetrics.own.target}%` }}
                  ></div>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-gray-500">Current: {fuelDebitData.analytics.efficiencyMetrics.own.current}%</span>
                  <span className="text-xs text-gray-500">Target: {fuelDebitData.analytics.efficiencyMetrics.own.target}%</span>
                </div>
              </div>

              <div className="bg-gradient-to-r from-orange-50 to-blue-50 rounded-lg p-4 border border-orange-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-900">Overall Performance</p>
                    <p className="text-xs text-gray-600">Combined efficiency score</p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900">78.2%</p>
                    <p className="text-xs text-red-600">-6.8% vs target</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Critical Alerts */}
        <div className="bg-white rounded-xl shadow-sm border border-red-200 p-6 mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Critical Alerts</h3>
                <p className="text-sm text-gray-600">Immediate attention required</p>
              </div>
            </div>
            <span className="bg-red-100 text-red-800 text-xs font-medium px-2.5 py-1 rounded-full">
              {currentSummary.criticalDebits} Active
            </span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-red-50 rounded-lg p-4 border border-red-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-red-800">High Variance</span>
                <span className="text-xs bg-red-200 text-red-800 px-2 py-1 rounded-full">3 Assets</span>
              </div>
              <p className="text-xs text-red-600">Assets consuming 20%+ excess fuel</p>
            </div>
            
            <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-yellow-800">Overdue Payments</span>
                <span className="text-xs bg-yellow-200 text-yellow-800 px-2 py-1 rounded-full">5 Vendors</span>
              </div>
              <p className="text-xs text-yellow-600">Payments pending >15 days</p>
            </div>
            
            <div className="bg-orange-50 rounded-lg p-4 border border-orange-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-orange-800">Low Efficiency</span>
                <span className="text-xs bg-orange-200 text-orange-800 px-2 py-1 rounded-full">2 Sites</span>
              </div>
              <p className="text-xs text-orange-600">Sites below 70% efficiency</p>
            </div>
          </div>
        </div>

        {/* Footer Summary */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">{filteredData.length}</p>
                <p className="text-xs text-gray-600">Active Debits</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-orange-600">{formatCurrency(filteredData.reduce((sum, item) => sum + item.debitAmount, 0))}</p>
                <p className="text-xs text-gray-600">Total Value</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{formatNumber(filteredData.reduce((sum, item) => sum + item.fuelIssued, 0))}L</p>
                <p className="text-xs text-gray-600">Fuel Issued</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-red-600">{formatNumber(filteredData.reduce((sum, item) => sum + item.excessFuel, 0))}L</p>
                <p className="text-xs text-gray-600">Excess Fuel</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 text-xs text-gray-500">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span>Live Monitoring</span>
              </div>
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4" />
                <span>Last updated: {new Date().toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FuelDebit;