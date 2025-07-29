import React, { useState } from 'react';
import { CreditCard, AlertTriangle, TrendingUp, TrendingDown, BarChart3, Download, Eye, Users, Building, Layers, FileText, Calendar } from 'lucide-react';

const FuelDebit = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('30days');
  const [selectedView, setSelectedView] = useState('equipment');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const debitData = {
    totalDebit: 1847560,
    pendingAmount: 456890,
    totalVendors: 28,
    totalSubcontractors: 15,
    averageDebit: 18475,
    equipmentWise: [
      {
        id: "MEI-EX-001",
        name: "Excavator CAT-320DL",
        type: "Excavator",
        vendor: "L&T Construction Equipment",
        contractorType: "Hire Vendor",
        workOrder: "WO-MEI-2025-001",
        debitAmount: 89750,
        fuelIssued: 5985,
        excessFuel: 897,
        status: "pending",
        dueDate: "2025-08-15",
        project: "Hyderabad Metro Phase-III",
        businessUnit: "Transportation",
        vertical: "Metro Projects",
        operator: "Rajesh Kumar",
        lastUpdated: "2025-07-28"
      },
      {
        id: "MEI-LD-012",
        name: "Loader JCB-3DX SuperEco",
        type: "Loader",
        vendor: "Ashok Leyland Construction",
        contractorType: "Subcontractor",
        workOrder: "WO-MEI-2025-045",
        debitAmount: 45600,
        fuelIssued: 3040,
        excessFuel: 456,
        status: "settled",
        dueDate: "2025-07-30",
        project: "Kaleshwaram Irrigation",
        businessUnit: "Water Resources",
        vertical: "Irrigation Projects",
        operator: "Suresh Reddy",
        lastUpdated: "2025-07-29"
      },
      {
        id: "MEI-TP-025",
        name: "Tipper TATA-3118",
        type: "Tipper",
        vendor: "Mahindra Logistics",
        contractorType: "Hire Vendor",
        workOrder: "WO-MEI-2025-078",
        debitAmount: 67890,
        fuelIssued: 4526,
        excessFuel: 679,
        status: "overdue",
        dueDate: "2025-07-25",
        project: "Polavaram Dam",
        businessUnit: "Water Resources",
        vertical: "Dam Projects",
        operator: "Venkat Rao",
        lastUpdated: "2025-07-26"
      },
      {
        id: "MEI-CR-008",
        name: "Crane TATA-LPK-2518",
        type: "Crane",
        vendor: "ACC Heavy Equipment",
        contractorType: "Subcontractor",
        workOrder: "WO-MEI-2025-032",
        debitAmount: 125400,
        fuelIssued: 8360,
        excessFuel: 1254,
        status: "processing",
        dueDate: "2025-08-05",
        project: "Amaravati Capital City",
        businessUnit: "Urban Development",
        vertical: "Smart City Projects",
        operator: "Prakash Singh",
        lastUpdated: "2025-07-29"
      },
      {
        id: "MEI-BD-003",
        name: "Bulldozer CAT-D6T",
        type: "Bulldozer",
        vendor: "Bharath Earth Movers",
        contractorType: "Hire Vendor",
        workOrder: "WO-MEI-2025-015",
        debitAmount: 98750,
        fuelIssued: 6583,
        excessFuel: 988,
        status: "pending",
        dueDate: "2025-08-10",
        project: "Vijayawada Outer Ring Road",
        businessUnit: "Transportation",
        vertical: "Highway Projects",
        operator: "Ramesh Babu",
        lastUpdated: "2025-07-28"
      },
      {
        id: "MEI-GR-019",
        name: "Grader CAT-140M3",
        type: "Grader",
        vendor: "Telangana Construction Co",
        contractorType: "Subcontractor",
        workOrder: "WO-MEI-2025-067",
        debitAmount: 56890,
        fuelIssued: 3793,
        excessFuel: 569,
        status: "settled",
        dueDate: "2025-07-28",
        project: "Warangal Industrial Park",
        businessUnit: "Industrial",
        vertical: "Industrial Projects",
        operator: "Krishna Murthy",
        lastUpdated: "2025-07-29"
      }
    ],
    equipmentGroupWise: [
      { 
        group: "Excavators", 
        totalDebit: 456780, 
        equipmentCount: 18, 
        avgDebit: 25377, 
        pendingAmount: 178900,
        vendors: 8,
        subcontractors: 4,
        trend: "up",
        trendValue: 15.4
      },
      { 
        group: "Loaders", 
        totalDebit: 289450, 
        equipmentCount: 12, 
        avgDebit: 24121, 
        pendingAmount: 98600,
        vendors: 6,
        subcontractors: 3,
        trend: "down",
        trendValue: -8.7
      },
      { 
        group: "Tippers", 
        totalDebit: 567890, 
        equipmentCount: 25, 
        avgDebit: 22716, 
        pendingAmount: 156900,
        vendors: 12,
        subcontractors: 6,
        trend: "up",
        trendValue: 12.3
      },
      { 
        group: "Cranes", 
        totalDebit: 334560, 
        equipmentCount: 8, 
        avgDebit: 41820, 
        pendingAmount: 124500,
        vendors: 4,
        subcontractors: 2,
        trend: "stable",
        trendValue: 2.1
      },
      { 
        group: "Bulldozers", 
        totalDebit: 198880, 
        equipmentCount: 6, 
        avgDebit: 33147, 
        pendingAmount: 67890,
        vendors: 3,
        subcontractors: 2,
        trend: "down",
        trendValue: -18.5
      }
    ],
    businessUnitWise: [
      { 
        bu: "Water Resources", 
        totalDebit: 756890, 
        equipmentCount: 32, 
        vendors: 15, 
        subcontractors: 8,
        pendingAmount: 245600,
        settledAmount: 511290,
        projects: 8,
        vertical: "Irrigation & Dam Projects"
      },
      { 
        bu: "Transportation", 
        totalDebit: 634570, 
        equipmentCount: 24, 
        vendors: 11, 
        subcontractors: 5,
        pendingAmount: 189700,
        settledAmount: 444870,
        projects: 6,
        vertical: "Metro & Highway Projects"
      },
      { 
        bu: "Urban Development", 
        totalDebit: 456100, 
        equipmentCount: 18, 
        vendors: 8, 
        subcontractors: 4,
        pendingAmount: 142590,
        settledAmount: 313510,
        projects: 4,
        vertical: "Smart City Projects"
      },
      { 
        bu: "Industrial", 
        totalDebit: 287650, 
        equipmentCount: 12, 
        vendors: 6, 
        subcontractors: 3,
        pendingAmount: 89200,
        settledAmount: 198450,
        projects: 3,
        vertical: "Industrial Projects"
      }
    ],
    vendorWise: [
      {
        vendor: "L&T Construction Equipment",
        type: "Hire Vendor",
        totalDebit: 567890,
        equipmentCount: 15,
        workOrders: 23,
        pendingAmount: 189500,
        rating: 4.5,
        paymentCycle: "30 days",
        lastPayment: "2025-07-20",
        businessUnits: ["Water Resources", "Transportation"]
      },
      {
        vendor: "Ashok Leyland Construction",
        type: "Subcontractor",
        totalDebit: 345670,
        equipmentCount: 12,
        workOrders: 18,
        pendingAmount: 123400,
        rating: 4.2,
        paymentCycle: "15 days",
        lastPayment: "2025-07-25",
        businessUnits: ["Water Resources", "Industrial"]
      },
      {
        vendor: "Mahindra Logistics",
        type: "Hire Vendor",
        totalDebit: 234560,
        equipmentCount: 8,
        workOrders: 14,
        pendingAmount: 78900,
        rating: 4.0,
        paymentCycle: "45 days",
        lastPayment: "2025-07-15",
        businessUnits: ["Transportation", "Urban Development"]
      },
      {
        vendor: "ACC Heavy Equipment",
        type: "Subcontractor",
        totalDebit: 198750,
        equipmentCount: 6,
        workOrders: 11,
        pendingAmount: 65200,
        rating: 4.7,
        paymentCycle: "30 days",
        lastPayment: "2025-07-28",
        businessUnits: ["Urban Development", "Industrial"]
      }
    ]
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'settled': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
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
      default: return <BarChart3 className="w-4 h-4" />;
    }
  };

  const getContractorTypeColor = (type) => {
    return type === 'Hire Vendor' ? 'bg-purple-100 text-purple-800' : 'bg-indigo-100 text-indigo-800';
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Fuel Debit Management</h2>
            <p className="text-sm text-gray-500">Track fuel debits for hire vendors and subcontractors</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <select 
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
          >
            <option value="all">All Categories</option>
            <option value="hire">Hire Vendors</option>
            <option value="subcontractor">Subcontractors</option>
          </select>
          <select 
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-transparent"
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
        <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-6 border border-orange-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-600 mb-2">Total Debit Amount</p>
              <p className="text-3xl font-bold text-orange-900">₹{(debitData.totalDebit / 100000).toFixed(1)}L</p>
              <p className="text-xs text-orange-600 mt-2 flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" />
                +8.4% from last month
              </p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
              <CreditCard className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-6 border border-red-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-600 mb-2">Pending Amount</p>
              <p className="text-3xl font-bold text-red-900">₹{(debitData.pendingAmount / 100000).toFixed(1)}L</p>
              <p className="text-xs text-red-600 mt-2">Requires immediate attention</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
              <AlertTriangle className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 border border-purple-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600 mb-2">Hire Vendors</p>
              <p className="text-3xl font-bold text-purple-900">{debitData.totalVendors}</p>
              <p className="text-xs text-purple-600 mt-2">Active vendors</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <Users className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl p-6 border border-indigo-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-indigo-600 mb-2">Subcontractors</p>
              <p className="text-3xl font-bold text-indigo-900">{debitData.totalSubcontractors}</p>
              <p className="text-xs text-indigo-600 mt-2">Active subcontractors</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
              <Building className="w-7 h-7 text-white" />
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
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Equipment Wise
          </button>
          <button
            onClick={() => setSelectedView('group')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedView === 'group'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Group Wise
          </button>
          <button
            onClick={() => setSelectedView('bu')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedView === 'bu'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Business Unit Wise
          </button>
          <button
            onClick={() => setSelectedView('vendor')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedView === 'vendor'
                ? 'bg-white text-orange-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Vendor Wise
          </button>
        </div>

        <button className="flex items-center space-x-1 px-3 py-2 text-orange-600 hover:text-orange-800 text-sm">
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
                    Vendor/Contractor
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Debit Amount
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Fuel Issued
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Due Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Project/BU
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {debitData.equipmentWise.map((equipment, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center border">
                          <span className="text-xs font-medium text-gray-600">{equipment.id.slice(-3)}</span>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-900">{equipment.name}</div>
                          <div className="text-xs text-gray-500">{equipment.type} • {equipment.workOrder}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{equipment.vendor}</div>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getContractorTypeColor(equipment.contractorType)}`}>
                          {equipment.contractorType}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="text-sm font-bold text-gray-900">₹{equipment.debitAmount.toLocaleString()}</div>
                      <div className="text-xs text-gray-500">Excess: {equipment.excessFuel}L</div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="text-sm font-semibold text-gray-900">{equipment.fuelIssued}L</div>
                      <div className="text-xs text-gray-500">Total issued</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(equipment.status)}`}>
                        {equipment.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="text-sm font-medium text-gray-900">{new Date(equipment.dueDate).toLocaleDateString()}</div>
                      <div className="text-xs text-gray-500">Due date</div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{equipment.project}</div>
                        <div className="text-xs text-gray-500">{equipment.businessUnit} • {equipment.vertical}</div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Equipment Group Wise View */}
      {selectedView === 'group' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {debitData.equipmentGroupWise.map((group, index) => (
            <div key={index} className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-100 to-red-100 rounded-xl flex items-center justify-center border border-orange-200">
                    <span className="text-lg">🚜</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{group.group}</h3>
                    <p className="text-sm text-gray-600">{group.equipmentCount} units</p>
                  </div>
                </div>
                <div className={`flex items-center space-x-1 ${getTrendColor(group.trend)}`}>
                  {getTrendIcon(group.trend)}
                  <span className="text-sm font-medium">{group.trendValue > 0 ? '+' : ''}{group.trendValue}%</span>
                </div>
              </div>
              
              <div className="space-y-3">
                <div className="bg-orange-50 rounded-lg p-4 border border-orange-100">
                  <p className="text-xs font-medium text-orange-600 mb-1">Total Debit</p>
                  <p className="text-2xl font-bold text-orange-900">₹{(group.totalDebit / 100000).toFixed(1)}L</p>
                </div>
                
                <div className="grid grid-cols-2 gap-2">
                  <div className="bg-red-50 rounded-lg p-3 border border-red-100">
                    <p className="text-xs font-medium text-red-600 mb-1">Pending</p>
                    <p className="text-lg font-bold text-red-900">₹{(group.pendingAmount / 100000).toFixed(1)}L</p>
                  </div>
                  <div className="bg-purple-50 rounded-lg p-3 border border-purple-100">
                    <p className="text-xs font-medium text-purple-600 mb-1">Vendors</p>
                    <p className="text-lg font-bold text-purple-900">{group.vendors + group.subcontractors}</p>
                  </div>
                </div>
                
                <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                  <p className="text-xs font-medium text-gray-600 mb-1">Average Debit per Equipment</p>
                  <p className="text-lg font-bold text-gray-900">₹{group.avgDebit.toLocaleString()}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Business Unit Wise View */}
      {selectedView === 'bu' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {debitData.businessUnitWise.map((bu, index) => (
            <div key={index} className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                    <Building className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{bu.bu}</h3>
                    <p className="text-sm text-gray-600">{bu.vertical}</p>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="bg-orange-50 rounded-lg p-4 border border-orange-100">
                  <p className="text-xs font-medium text-orange-600 mb-1">Total Debit</p>
                  <p className="text-xl font-bold text-orange-900">₹{(bu.totalDebit / 100000).toFixed(1)}L</p>
                </div>
                
                <div className="bg-red-50 rounded-lg p-4 border border-red-100">
                  <p className="text-xs font-medium text-red-600 mb-1">Pending</p>
                  <p className="text-xl font-bold text-red-900">₹{(bu.pendingAmount / 100000).toFixed(1)}L</p>
                </div>
                
                <div className="bg-green-50 rounded-lg p-4 border border-green-100">
                  <p className="text-xs font-medium text-green-600 mb-1">Settled</p>
                  <p className="text-xl font-bold text-green-900">₹{(bu.settledAmount / 100000).toFixed(1)}L</p>
                </div>
                
                <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
                  <p className="text-xs font-medium text-purple-600 mb-1">Contractors</p>
                  <p className="text-xl font-bold text-purple-900">{bu.vendors + bu.subcontractors}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                  <p className="text-xs font-medium text-gray-600 mb-1">Equipment</p>
                  <p className="text-lg font-bold text-gray-900">{bu.equipmentCount}</p>
                </div>
                <div className="bg-blue-50 rounded-lg p-3 border border-blue-100">
                  <p className="text-xs font-medium text-blue-600 mb-1">Projects</p>
                  <p className="text-lg font-bold text-blue-900">{bu.projects}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Vendor Wise View */}
      {selectedView === 'vendor' && (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Vendor Details
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Total Debit
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Pending Amount
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Equipment Count
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Work Orders
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Rating
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Payment Cycle
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Business Units
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {debitData.vendorWise.map((vendor, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-orange-100 to-red-100 rounded-lg flex items-center justify-center border border-orange-200">
                          <Users className="w-5 h-5 text-orange-600" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-900">{vendor.vendor}</div>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getContractorTypeColor(vendor.type)}`}>
                            {vendor.type}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="text-sm font-bold text-gray-900">₹{(vendor.totalDebit / 100000).toFixed(1)}L</div>
                      <div className="text-xs text-gray-500">Total debit</div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="text-sm font-bold text-red-600">₹{(vendor.pendingAmount / 100000).toFixed(1)}L</div>
                      <div className="text-xs text-gray-500">Outstanding</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="text-sm font-semibold text-gray-900">{vendor.equipmentCount}</div>
                      <div className="text-xs text-gray-500">Units</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="text-sm font-semibold text-gray-900">{vendor.workOrders}</div>
                      <div className="text-xs text-gray-500">Active WOs</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center space-x-1">
                        <span className="text-sm font-semibold text-gray-900">{vendor.rating}</span>
                        <span className="text-yellow-400">★</span>
                      </div>
                      <div className="text-xs text-gray-500">Rating</div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="text-sm font-semibold text-gray-900">{vendor.paymentCycle}</div>
                      <div className="text-xs text-gray-500">Last: {new Date(vendor.lastPayment).toLocaleDateString()}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {vendor.businessUnits.map((bu, buIndex) => (
                          <span key={buIndex} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            {bu}
                          </span>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-8 pt-4 border-t border-gray-200 flex items-center justify-between">
        <p className="text-xs text-gray-500">
          Last updated: {new Date().toLocaleString()} • Showing fuel debit data for hire vendors and subcontractors
        </p>
        <div className="flex items-center space-x-4 text-xs text-gray-500">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-red-500 rounded-full"></div>
            <span>Overdue: 3 debits</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
            <span>Pending: 12 debits</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Live monitoring active</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FuelDebit;