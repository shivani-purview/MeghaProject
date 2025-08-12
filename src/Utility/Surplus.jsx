import React, { useState } from 'react';
import { 
  Truck, Clock, MapPin, Eye, Search, Filter, AlertTriangle,
  CheckCircle, RefreshCw, Download, Phone, User, Calendar,
  Plus, DollarSign, Edit, Trash2, Send
} from 'lucide-react';

const Surplus = () => {
  const [selectedBU, setSelectedBU] = useState('all');
  const [selectedEquipmentType, setSelectedEquipmentType] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showRequestModal, setShowRequestModal] = useState(false);

  const surplusData = {
    summary: {
      totalSurplus: 15,
      ownEquipment: 8,
      hireEquipment: 7,
      avgIdleDays: 12.3,
      potentialSavings: 1250000
    },
    equipmentList: [
      {
        equipmentId: "EXC-019",
        equipmentNumber: "KA08MN4567",
        type: "Excavator",
        category: "Own",
        location: "Base Camp - Hyderabad",
        bu: "Infrastructure",
        project: "Completed - Metro Phase II",
        idleDays: 15,
        idleSince: "2025-07-14",
        reason: "Project Completion",
        condition: "Good",
        lastService: "2025-07-10",
        operator: "Available",
        operatorName: "Ravi Kumar",
        operatorPhone: "+91-9876543220",
        monthlyCost: 85000,
        utilizationHistory: [
          { month: 'Apr', utilization: 92 },
          { month: 'May', utilization: 88 },
          { month: 'Jun', utilization: 0 },
          { month: 'Jul', utilization: 0 }
        ],
        requestedBy: [],
        availableFor: ["Amaravati Capital City", "Polavaram Dam"],
        priority: "High"
      },
      {
        equipmentId: "TIP-045",
        equipmentNumber: "AP29EF8901",
        type: "Tipper",
        category: "Own",
        location: "Equipment Yard - Vijayawada",
        bu: "Transportation",
        project: "Standby",
        idleDays: 8,
        idleSince: "2025-07-21",
        reason: "Excess Capacity",
        condition: "Excellent",
        lastService: "2025-07-18",
        operator: "Available",
        operatorName: "Suresh Reddy",
        operatorPhone: "+91-9876543221",
        monthlyCost: 42000,
        utilizationHistory: [
          { month: 'Apr', utilization: 85 },
          { month: 'May', utilization: 78 },
          { month: 'Jun', utilization: 45 },
          { month: 'Jul', utilization: 0 }
        ],
        requestedBy: ["Kaleshwaram Irrigation"],
        availableFor: ["Hyderabad Metro Phase-III", "Vijayawada Ring Road"],
        priority: "Medium"
      },
      {
        equipmentId: "LDR-025",
        equipmentNumber: "TG11CD6789",
        type: "Loader",
        category: "Own",
        location: "Workshop - Warangal",
        bu: "Construction",
        project: "Under Maintenance",
        idleDays: 12,
        idleSince: "2025-07-17",
        reason: "Maintenance Complete, Awaiting Deployment",
        condition: "Good",
        lastService: "2025-07-16",
        operator: "Not Assigned",
        operatorName: "-",
        operatorPhone: "-",
        monthlyCost: 58000,
        utilizationHistory: [
          { month: 'Apr', utilization: 91 },
          { month: 'May', utilization: 88 },
          { month: 'Jun', utilization: 92 },
          { month: 'Jul', utilization: 0 }
        ],
        requestedBy: ["Polavaram Dam", "Amaravati Capital City"],
        availableFor: ["All Active Projects"],
        priority: "High"
      },
      {
        equipmentId: "CRN-018",
        equipmentNumber: "KA12AB3456",
        type: "Crane",
        category: "Hire",
        location: "Site Storage - Amaravati",
        bu: "Heavy Lifting",
        project: "Phased Out",
        idleDays: 20,
        idleSince: "2025-07-09",
        reason: "Contract Completion",
        condition: "Fair",
        lastService: "2025-07-05",
        operator: "Not Available",
        operatorName: "-",
        operatorPhone: "-",
        monthlyCost: 125000,
        utilizationHistory: [
          { month: 'Apr', utilization: 76 },
          { month: 'May', utilization: 82 },
          { month: 'Jun', utilization: 68 },
          { month: 'Jul', utilization: 0 }
        ],
        requestedBy: [],
        availableFor: ["Heavy Lifting Operations"],
        priority: "Low",
        vendor: "ACE Crane Services",
        contractEnd: "2025-07-31"
      }
    ],
    deploymentRequests: [
      {
        id: 1,
        projectName: "Polavaram Dam",
        equipmentRequested: "Loader",
        quantity: 2,
        duration: "3 months",
        urgency: "High",
        requestDate: "2025-07-28",
        requestedBy: "Site Manager - Polavaram",
        status: "Pending",
        expectedStartDate: "2025-08-01"
      },
      {
        id: 2,
        projectName: "Kaleshwaram Irrigation",
        equipmentRequested: "Tipper",
        quantity: 1,
        duration: "2 months",
        urgency: "Medium",
        requestDate: "2025-07-27",
        requestedBy: "Project Engineer - Phase II",
        status: "Under Review",
        expectedStartDate: "2025-08-05"
      },
      {
        id: 3,
        projectName: "Hyderabad Metro Phase-III",
        equipmentRequested: "Excavator",
        quantity: 1,
        duration: "4 months",
        urgency: "High",
        requestDate: "2025-07-26",
        requestedBy: "Construction Manager",
        status: "Approved",
        expectedStartDate: "2025-07-30"
      }
    ]
  };

  const getConditionColor = (condition) => {
    switch (condition.toLowerCase()) {
      case 'excellent': return 'text-green-600 bg-green-100 border-green-200';
      case 'good': return 'text-blue-600 bg-blue-100 border-blue-200';
      case 'fair': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'poor': return 'text-red-600 bg-red-100 border-red-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority.toLowerCase()) {
      case 'high': return 'text-red-600 bg-red-100 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-100 border-green-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getUrgencyColor = (urgency) => {
    switch (urgency.toLowerCase()) {
      case 'high': return 'text-red-600 bg-red-100 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-100 border-green-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'approved': return 'text-green-600 bg-green-100 border-green-200';
      case 'pending': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'under review': return 'text-blue-600 bg-blue-100 border-blue-200';
      case 'rejected': return 'text-red-600 bg-red-100 border-red-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getCategoryColor = (category) => {
    return category === 'Own' ? 'text-green-600 bg-green-100 border-green-200' : 'text-purple-600 bg-purple-100 border-purple-200';
  };

  const filteredEquipment = surplusData.equipmentList.filter(equipment => {
    const matchesSearch = equipment.equipmentNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         equipment.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         equipment.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBU = selectedBU === 'all' || equipment.bu.toLowerCase().includes(selectedBU.toLowerCase());
    const matchesType = selectedEquipmentType === 'all' || equipment.type.toLowerCase() === selectedEquipmentType.toLowerCase();
    
    return matchesSearch && matchesBU && matchesType;
  });

  const RequestModal = () => {
    const [requestForm, setRequestForm] = useState({
      projectName: '',
      equipmentType: '',
      quantity: 1,
      duration: '',
      urgency: 'Medium',
      startDate: '',
      justification: '',
      requestedBy: ''
    });

    const handleSubmit = (e) => {
      e.preventDefault();
      // Handle form submission
      console.log('Request submitted:', requestForm);
      setShowRequestModal(false);
      setRequestForm({
        projectName: '',
        equipmentType: '',
        quantity: 1,
        duration: '',
        urgency: 'Medium',
        startDate: '',
        justification: '',
        requestedBy: ''
      });
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-screen overflow-y-auto">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Request Equipment Deployment</h3>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Project Name</label>
                <input
                  type="text"
                  value={requestForm.projectName}
                  onChange={(e) => setRequestForm({...requestForm, projectName: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Equipment Type</label>
                <select
                  value={requestForm.equipmentType}
                  onChange={(e) => setRequestForm({...requestForm, equipmentType: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  required
                >
                  <option value="">Select Equipment Type</option>
                  <option value="Excavator">Excavator</option>
                  <option value="Tipper">Tipper</option>
                  <option value="Loader">Loader</option>
                  <option value="Crane">Crane</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
                <input
                  type="number"
                  min="1"
                  value={requestForm.quantity}
                  onChange={(e) => setRequestForm({...requestForm, quantity: parseInt(e.target.value)})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
                <input
                  type="text"
                  placeholder="e.g., 3 months"
                  value={requestForm.duration}
                  onChange={(e) => setRequestForm({...requestForm, duration: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Urgency</label>
                <select
                  value={requestForm.urgency}
                  onChange={(e) => setRequestForm({...requestForm, urgency: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Expected Start Date</label>
                <input
                  type="date"
                  value={requestForm.startDate}
                  onChange={(e) => setRequestForm({...requestForm, startDate: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Requested By</label>
                <input
                  type="text"
                  value={requestForm.requestedBy}
                  onChange={(e) => setRequestForm({...requestForm, requestedBy: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Justification</label>
              <textarea
                rows="3"
                value={requestForm.justification}
                onChange={(e) => setRequestForm({...requestForm, justification: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                placeholder="Please provide justification for equipment request..."
                required
              />
            </div>

            <div className="flex justify-end space-x-4 pt-4">
              <button
                type="button"
                onClick={() => setShowRequestModal(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
              >
                Submit Request
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Surplus Equipment Management</h1>
          <p className="text-gray-600">Monitor and manage idle equipment for optimal deployment</p>
        </div>
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => setShowRequestModal(true)}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
          >
            <Plus className="w-4 h-4" />
            <span>Request Equipment</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700">
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Surplus</p>
              <p className="text-2xl font-bold text-gray-900">{surplusData.summary.totalSurplus}</p>
              <p className="text-sm text-orange-600">Equipment units</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Truck className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Own Equipment</p>
              <p className="text-2xl font-bold text-green-600">{surplusData.summary.ownEquipment}</p>
              <p className="text-sm text-green-600">Available for deployment</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Hire Equipment</p>
              <p className="text-2xl font-bold text-purple-600">{surplusData.summary.hireEquipment}</p>
              <p className="text-sm text-purple-600">Contract review needed</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Idle Days</p>
              <p className="text-2xl font-bold text-gray-900">{surplusData.summary.avgIdleDays}</p>
              <p className="text-sm text-red-600">Days without work</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Potential Savings</p>
              <p className="text-2xl font-bold text-gray-900">₹{(surplusData.summary.potentialSavings / 100000).toFixed(1)}L</p>
              <p className="text-sm text-blue-600">Monthly if deployed</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search equipment, location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
          </div>
          
          <select
            value={selectedBU}
            onChange={(e) => setSelectedBU(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          >
            <option value="all">All Business Units</option>
            <option value="infrastructure">Infrastructure</option>
            <option value="transportation">Transportation</option>
            <option value="construction">Construction</option>
            <option value="heavy lifting">Heavy Lifting</option>
          </select>

          <select
            value={selectedEquipmentType}
            onChange={(e) => setSelectedEquipmentType(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          >
            <option value="all">All Equipment Types</option>
            <option value="excavator">Excavators</option>
            <option value="tipper">Tippers</option>
            <option value="loader">Loaders</option>
            <option value="crane">Cranes</option>
          </select>

          <button className="flex items-center justify-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Equipment List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Surplus Equipment Details</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Equipment</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location & BU</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Idle Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Condition & Operator</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Monthly Cost</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Requests & Priority</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredEquipment.map((equipment) => (
                <tr key={equipment.equipmentId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{equipment.equipmentNumber}</div>
                      <div className="text-sm text-gray-500">{equipment.type} - ID: {equipment.equipmentId}</div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getCategoryColor(equipment.category)}`}>
                        {equipment.category}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{equipment.location}</div>
                      <div className="text-sm text-gray-500">{equipment.bu}</div>
                      {equipment.vendor && (
                        <div className="text-xs text-gray-400">{equipment.vendor}</div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-red-600">{equipment.idleDays} days idle</div>
                      <div className="text-sm text-gray-500">Since: {equipment.idleSince}</div>
                      <div className="text-xs text-gray-400">{equipment.reason}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getConditionColor(equipment.condition)}`}>
                        {equipment.condition}
                      </span>
                      <div className="text-sm text-gray-900 mt-1">
                        {equipment.operatorName !== '-' ? equipment.operatorName : 'No Operator'}
                      </div>
                      {equipment.operatorPhone !== '-' && (
                        <div className="text-xs text-gray-500">{equipment.operatorPhone}</div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">₹{equipment.monthlyCost.toLocaleString()}</div>
                      <div className="text-xs text-gray-500">per month</div>
                      {equipment.contractEnd && (
                        <div className="text-xs text-red-500">Contract ends: {equipment.contractEnd}</div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getPriorityColor(equipment.priority)}`}>
                        {equipment.priority} Priority
                      </span>
                      <div className="text-sm text-gray-900 mt-1">
                        {equipment.requestedBy.length > 0 ? (
                          <div>
                            <div className="font-medium text-green-600">{equipment.requestedBy.length} request(s)</div>
                            <div className="text-xs text-gray-500">{equipment.requestedBy[0]}</div>
                          </div>
                        ) : (
                          <div className="text-gray-500">No requests</div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button className="text-orange-600 hover:text-orange-900 mr-3">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="text-green-600 hover:text-green-900 mr-3">
                      <MapPin className="w-4 h-4" />
                    </button>
                    {equipment.operatorPhone !== '-' && (
                      <button className="text-blue-600 hover:text-blue-900">
                        <Phone className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Deployment Requests */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Pending Deployment Requests</h3>
          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            {surplusData.deploymentRequests.length} Active Requests
          </span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {surplusData.deploymentRequests.map((request) => (
            <div key={request.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">{request.projectName}</h4>
                <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getUrgencyColor(request.urgency)}`}>
                  {request.urgency}
                </span>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Equipment:</span>
                  <span className="font-medium">{request.equipmentRequested}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Quantity:</span>
                  <span className="font-medium">{request.quantity}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Duration:</span>
                  <span className="font-medium">{request.duration}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Start Date:</span>
                  <span className="font-medium">{request.expectedStartDate}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(request.status)}`}>
                    {request.status}
                  </span>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-200">
                <p className="text-xs text-gray-500">{request.requestedBy}</p>
                <p className="text-xs text-gray-400">Requested: {request.requestDate}</p>
              </div>
              <div className="flex space-x-2 mt-3">
                <button className="flex-1 px-3 py-2 bg-green-50 text-green-600 rounded hover:bg-green-100 text-sm font-medium">
                  Approve
                </button>
                <button className="flex-1 px-3 py-2 bg-red-50 text-red-600 rounded hover:bg-red-100 text-sm font-medium">
                  Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Request Modal */}
      {showRequestModal && <RequestModal />}
    </div>
  );
};

export default Surplus;