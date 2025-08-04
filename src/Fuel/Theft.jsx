import React, { useState } from 'react';
import { Shield, AlertTriangle, MapPin, User, Clock, TrendingUp, Download, Eye, Bell, Filter, BarChart3, PieChart, Users, Car, FileText, CheckCircle, XCircle, AlertCircle, Search, Calendar, Navigation, X, Building2, UserCheck } from 'lucide-react';

const Theft = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedPeriod, setSelectedPeriod] = useState('7days');
  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [showAlerts, setShowAlerts] = useState(true);
  const [selectedDriver, setSelectedDriver] = useState('all');
  const [selectedVehicle, setSelectedVehicle] = useState('all');
  
  // New state for hire/own filter
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState('both'); // 'hire', 'own', 'both'
  
  // State for view details modal
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  // Enhanced data structure with hire/own classification
  const theftData = {
    // Total data
    totalIncidents: 47,
    totalLossLiters: 2847,
    totalLossValue: 256230,
    criticalIncidents: 12,
    resolved: 23,
    pending: 24,
    actualThefts: 15,
    falseAlerts: 32,
    underInvestigation: 8,
    
    // Hire vehicle data
    hireData: {
      totalIncidents: 28,
      totalLossLiters: 1680,
      totalLossValue: 151200,
      criticalIncidents: 7,
      resolved: 14,
      pending: 14,
      actualThefts: 9,
      falseAlerts: 19,
      underInvestigation: 5
    },
    
    // Own vehicle data
    ownData: {
      totalIncidents: 19,
      totalLossLiters: 1167,
      totalLossValue: 105030,
      criticalIncidents: 5,
      resolved: 9,
      pending: 10,
      actualThefts: 6,
      falseAlerts: 13,
      underInvestigation: 3
    },
    
    // Driver analytics with vehicle type
    driverIncidents: [
      { name: 'Suresh Babu', incidents: 8, actualThefts: 3, falseAlerts: 5, riskLevel: 'high', vehicleType: 'hire', site: 'Site A' },
      { name: 'Prakash Reddy', incidents: 6, actualThefts: 1, falseAlerts: 5, riskLevel: 'low', vehicleType: 'own', site: 'Site B' },
      { name: 'Mahesh Kumar', incidents: 9, actualThefts: 4, falseAlerts: 5, riskLevel: 'high', vehicleType: 'hire', site: 'Site A' },
      { name: 'Venkat Rao', incidents: 4, actualThefts: 2, falseAlerts: 2, riskLevel: 'medium', vehicleType: 'own', site: 'Site C' },
      { name: 'Krishna Kumar', incidents: 7, actualThefts: 2, falseAlerts: 5, riskLevel: 'medium', vehicleType: 'hire', site: 'Site B' },
      { name: 'Raj Singh', incidents: 5, actualThefts: 1, falseAlerts: 4, riskLevel: 'low', vehicleType: 'own', site: 'Site A' },
      { name: 'Amit Sharma', incidents: 8, actualThefts: 2, falseAlerts: 6, riskLevel: 'medium', vehicleType: 'hire', site: 'Site C' }
    ],

    // Site-based investigators
    investigators: [
      { id: 'INV001', name: 'Inspector Ravi Kumar', site: 'Site A', activeCases: 3, location: 'North Zone' },
      { id: 'INV002', name: 'Officer Priya Singh', site: 'Site A', activeCases: 2, location: 'North Zone' },
      { id: 'INV003', name: 'Detective Amit Patel', site: 'Site B', activeCases: 1, location: 'East Zone' },
      { id: 'INV004', name: 'Inspector Sunita Rao', site: 'Site B', activeCases: 4, location: 'East Zone' },
      { id: 'INV005', name: 'Officer Meera Sharma', site: 'Site C', activeCases: 2, location: 'West Zone' },
      { id: 'INV006', name: 'Detective Rajesh Gupta', site: 'Site C', activeCases: 3, location: 'West Zone' }
    ],

    // Location analytics with vehicle types
    locationData: [
      { location: 'Site A - Block 5', incidents: 12, fuelLost: 780, lat: 28.6139, lng: 77.2090, hireIncidents: 7, ownIncidents: 5 },
      { location: 'Site B - Block 1', incidents: 8, fuelLost: 520, lat: 28.6129, lng: 77.2080, hireIncidents: 5, ownIncidents: 3 },
      { location: 'Site C - Main Gate', incidents: 15, fuelLost: 890, lat: 28.6149, lng: 77.2100, hireIncidents: 9, ownIncidents: 6 },
      { location: 'Site D - Zone 2', incidents: 6, fuelLost: 340, lat: 28.6159, lng: 77.2110, hireIncidents: 4, ownIncidents: 2 },
      { location: 'Site B - Block 3', incidents: 6, fuelLost: 317, lat: 28.6169, lng: 77.2120, hireIncidents: 3, ownIncidents: 3 }
    ],

    // Monthly trend data with hire/own breakdown
    monthlyTrend: [
      { month: 'Jan', incidents: 23, actualThefts: 8, falseAlerts: 15, hireIncidents: 14, ownIncidents: 9 },
      { month: 'Feb', incidents: 31, actualThefts: 12, falseAlerts: 19, hireIncidents: 18, ownIncidents: 13 },
      { month: 'Mar', incidents: 28, actualThefts: 9, falseAlerts: 19, hireIncidents: 16, ownIncidents: 12 },
      { month: 'Apr', incidents: 35, actualThefts: 15, falseAlerts: 20, hireIncidents: 21, ownIncidents: 14 },
      { month: 'May', incidents: 42, actualThefts: 18, falseAlerts: 24, hireIncidents: 25, ownIncidents: 17 },
      { month: 'Jun', incidents: 38, actualThefts: 14, falseAlerts: 24, hireIncidents: 22, ownIncidents: 16 },
      { month: 'Jul', incidents: 47, actualThefts: 15, falseAlerts: 32, hireIncidents: 28, ownIncidents: 19 }
    ],

    // Investigation assignments
    investigations: [
      {
        id: "INV001",
        incidentId: "TH001",
        investigator: "Inspector Ravi Kumar",
        assignedDate: "29-07-2025",
        status: "investigating",
        priority: "high",
        justification: "",
        findings: "Suspicious activity confirmed through CCTV analysis",
        conclusion: "",
        vehicleType: "hire",
        site: "Site A"
      },
      {
        id: "INV002",
        incidentId: "TH002",
        investigator: "Officer Priya Singh",
        assignedDate: "28-07-2025",
        status: "resolved",
        priority: "medium",
        justification: "False alert - System calibration issue during maintenance",
        findings: "Fuel sensor malfunction identified",
        conclusion: "false_alert",
        vehicleType: "own",
        site: "Site B"
      }
    ],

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
        alertTriggered: "Fuel level drop without engine activity",
        investigationStatus: "assigned",
        investigator: "Inspector Ravi Kumar",
        actualTheft: null,
        justification: "",
        path: "Route A-B-C",
        coordinates: { lat: 28.6139, lng: 77.2090 },
        vehicleType: "hire",
        site: "Site A"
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
        alertTriggered: "Rapid fuel consumption anomaly",
        investigationStatus: "completed",
        investigator: "Officer Priya Singh",
        actualTheft: false,
        justification: "False alert - System calibration issue during maintenance",
        path: "Route C-D-A",
        coordinates: { lat: 28.6149, lng: 77.2100 },
        vehicleType: "own",
        site: "Site B"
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
        alertTriggered: "Unauthorized access during non-working hours",
        investigationStatus: "pending",
        investigator: null,
        actualTheft: null,
        justification: "",
        path: "Route A-E-B",
        coordinates: { lat: 28.6159, lng: 77.2110 },
        vehicleType: "hire",
        site: "Site A"
      }
    ]
  };

  // Helper functions
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  // Get filtered data based on vehicle type
  const getFilteredData = () => {
    if (vehicleTypeFilter === 'hire') return theftData.hireData;
    if (vehicleTypeFilter === 'own') return theftData.ownData;
    return theftData; // both
  };

  // Get filtered incidents based on vehicle type
  const getFilteredIncidents = () => {
    let filtered = theftData.incidents;
    if (vehicleTypeFilter !== 'both') {
      filtered = filtered.filter(incident => incident.vehicleType === vehicleTypeFilter);
    }
    if (selectedSeverity !== 'all') {
      filtered = filtered.filter(incident => incident.severity === selectedSeverity);
    }
    if (selectedDriver !== 'all') {
      filtered = filtered.filter(incident => incident.operator === selectedDriver);
    }
    return filtered;
  };

  // Get site investigators for assignment
  const getSiteInvestigators = (site) => {
    return theftData.investigators.filter(inv => inv.site === site);
  };

  // Handle view details
  const handleViewDetails = (item, type) => {
    setSelectedItem({ ...item, type });
    setShowDetailsModal(true);
  };

  // Tab components
  const TabButton = ({ id, label, icon: Icon, isActive, onClick }) => (
    <button
      onClick={() => onClick(id)}
      className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-medium transition-all duration-300 ${
        isActive 
          ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg' 
          : 'bg-white hover:bg-gray-50 text-gray-600 hover:text-gray-900 border border-gray-200'
      }`}
    >
      <Icon className="w-4 h-4" />
      <span>{label}</span>
    </button>
  );

  // Vehicle Type Filter Tabs
  const VehicleTypeFilter = () => (
    <div className="flex items-center space-x-2 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
      <button
        onClick={() => setVehicleTypeFilter('both')}
        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
          vehicleTypeFilter === 'both' 
            ? 'bg-white text-blue-600 shadow-sm' 
            : 'text-gray-600 hover:text-gray-900'
        }`}
      >
        Both
      </button>
      <button
        onClick={() => setVehicleTypeFilter('hire')}
        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
          vehicleTypeFilter === 'hire' 
            ? 'bg-white text-blue-600 shadow-sm' 
            : 'text-gray-600 hover:text-gray-900'
        }`}
      >
        Hire
      </button>
      <button
        onClick={() => setVehicleTypeFilter('own')}
        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
          vehicleTypeFilter === 'own' 
            ? 'bg-white text-blue-600 shadow-sm' 
            : 'text-gray-600 hover:text-gray-900'
        }`}
      >
        Own
      </button>
    </div>
  );

  // Summary Cards Component
  const SummaryCards = ({ data, title = "", showType = false }) => (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
      <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-6 border border-red-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-red-600 mb-2">
              Total Incidents {title && `(${title})`}
            </p>
            <p className="text-3xl font-bold text-red-900">{data.totalIncidents}</p>
            <p className="text-xs text-red-600 mt-2 flex items-center">
              <TrendingUp className="w-3 h-3 mr-1" />
              +8% from last week
            </p>
          </div>
          <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
            {showType ? <Building2 className="w-7 h-7 text-white" /> : <Shield className="w-7 h-7 text-white" />}
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-6 border border-orange-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-orange-600 mb-2">
              Fuel Lost {title && `(${title})`}
            </p>
            <p className="text-3xl font-bold text-orange-900">{data.totalLossLiters.toLocaleString()}L</p>
            <p className="text-xs text-orange-600 mt-2">₹{data.totalLossValue.toLocaleString()}</p>
          </div>
          <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
            <TrendingUp className="w-7 h-7 text-white" />
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-green-600 mb-2">
              Actual Thefts {title && `(${title})`}
            </p>
            <p className="text-3xl font-bold text-green-900">{data.actualThefts}</p>
            <p className="text-xs text-green-600 mt-2">{Math.round((data.actualThefts/data.totalIncidents)*100)}% of total alerts</p>
          </div>
          <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
            <CheckCircle className="w-7 h-7 text-white" />
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-blue-600 mb-2">
              False Alerts {title && `(${title})`}
            </p>
            <p className="text-3xl font-bold text-blue-900">{data.falseAlerts}</p>
            <p className="text-xs text-blue-600 mt-2">{Math.round((data.falseAlerts/data.totalIncidents)*100)}% of total alerts</p>
          </div>
          <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
            <XCircle className="w-7 h-7 text-white" />
          </div>
        </div>
      </div>
    </div>
  );

  // Details Modal Component
  const DetailsModal = () => {
    if (!showDetailsModal || !selectedItem) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <h3 className="text-xl font-semibold text-gray-900">
              {selectedItem.type === 'incident' ? 'Incident Details' : 
               selectedItem.type === 'investigation' ? 'Investigation Details' : 
               'Details'}
            </h3>
            <button 
              onClick={() => setShowDetailsModal(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          
          <div className="p-6 space-y-4">
            {selectedItem.type === 'incident' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Incident ID</label>
                    <p className="text-lg font-semibold text-gray-900">{selectedItem.id}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Equipment</label>
                    <p className="text-lg font-semibold text-gray-900">{selectedItem.equipmentName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Operator</label>
                    <p className="text-lg font-semibold text-gray-900">{selectedItem.operator}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Vehicle Type</label>
                    <p className="text-lg font-semibold capitalize text-gray-900">{selectedItem.vehicleType}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Date & Time</label>
                    <p className="text-lg font-semibold text-gray-900">{selectedItem.date} {selectedItem.time}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Loss Amount</label>
                    <p className="text-lg font-semibold text-red-600">{selectedItem.lossAmount}L (₹{selectedItem.estimatedValue.toLocaleString()})</p>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Location</label>
                  <p className="text-lg font-semibold text-gray-900">{selectedItem.location}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Alert Triggered</label>
                  <p className="text-gray-900">{selectedItem.alertTriggered}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Detection Method</label>
                  <p className="text-gray-900">{selectedItem.detectedBy}</p>
                </div>
                {selectedItem.investigator && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Assigned Investigator</label>
                    <p className="text-lg font-semibold text-blue-600">{selectedItem.investigator}</p>
                  </div>
                )}
                {selectedItem.justification && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Justification</label>
                    <p className="text-gray-900">{selectedItem.justification}</p>
                  </div>
                )}
              </>
            )}
            
            {selectedItem.type === 'investigation' && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-600">Investigation ID</label>
                    <p className="text-lg font-semibold text-gray-900">{selectedItem.id}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Incident ID</label>
                    <p className="text-lg font-semibold text-gray-900">{selectedItem.incidentId}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Investigator</label>
                    <p className="text-lg font-semibold text-blue-600">{selectedItem.investigator}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Priority</label>
                    <p className={`text-lg font-semibold capitalize ${
                      selectedItem.priority === 'high' ? 'text-red-600' :
                      selectedItem.priority === 'medium' ? 'text-yellow-600' : 'text-blue-600'
                    }`}>{selectedItem.priority}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Assigned Date</label>
                    <p className="text-lg font-semibold text-gray-900">{selectedItem.assignedDate}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-600">Status</label>
                    <p className={`text-lg font-semibold capitalize ${
                      selectedItem.status === 'resolved' ? 'text-green-600' :
                      selectedItem.status === 'investigating' ? 'text-blue-600' : 'text-yellow-600'
                    }`}>{selectedItem.status}</p>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Findings</label>
                  <p className="text-gray-900">{selectedItem.findings}</p>
                </div>
                {selectedItem.justification && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Justification</label>
                    <p className="text-gray-900">{selectedItem.justification}</p>
                  </div>
                )}
                {selectedItem.conclusion && (
                  <div>
                    <label className="text-sm font-medium text-gray-600">Conclusion</label>
                    <p className={`text-lg font-semibold ${
                      selectedItem.conclusion === 'false_alert' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {selectedItem.conclusion === 'false_alert' ? 'False Alert' : 'Confirmed Theft'}
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
          
          <div className="flex justify-end p-6 border-t border-gray-200">
            <button 
              onClick={() => setShowDetailsModal(false)}
              className="px-6 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  const OverviewTab = () => {
    const data = getFilteredData();
    
    return (
      <div className="space-y-8">
        <VehicleTypeFilter />
        
        {/* Alert Banner */}
        {showAlerts && (
          <div className="bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-xl p-6 shadow-lg">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center animate-pulse shadow-lg">
                <AlertTriangle className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-red-800 mb-1">Active Security Alert</h3>
                <p className="text-sm text-red-700">2 critical incidents require immediate attention • Last alert: 5 mins ago</p>
              </div>
              <button 
                onClick={() => setActiveTab('incidents')}
                className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                View Details
              </button>
            </div>
          </div>
        )}

        {/* Summary Cards */}
        {vehicleTypeFilter === 'both' ? (
          <div className="space-y-8">
            <div>
              <SummaryCards data={data} />
            </div>
          </div>
        ) : (
          <SummaryCards data={data} title={vehicleTypeFilter === 'hire' ? 'Hire' : 'Own'} />
        )}

        {/* Additional summary card for investigation status */}
        <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-6 border border-orange-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-600 mb-2">Under Investigation</p>
              <p className="text-3xl font-bold text-orange-900">{data.underInvestigation}</p>
              <p className="text-xs text-orange-600 mt-2">Pending resolution</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
              <AlertCircle className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Monthly Trend Chart */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Monthly Theft Alerts vs Actual Thefts</h3>
            <div className="space-y-4">
              {theftData.monthlyTrend.map((month, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium text-gray-700">{month.month}</span>
                    <span className="text-gray-500">{month.incidents} total</span>
                  </div>
                  <div className="flex space-x-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-3 overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-red-400 to-red-500 h-full rounded-full transition-all duration-1000"
                        style={{ width: `${(month.incidents / 50) * 100}%` }}
                      ></div>
                    </div>
                    <div className="w-16 text-xs text-gray-600 text-right">
                      <div className="text-red-600 font-medium">{month.actualThefts} real</div>
                      <div className="text-blue-600">{month.falseAlerts} false</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Driver Risk Analysis */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">High-Risk Drivers</h3>
            <div className="space-y-4">
              {theftData.driverIncidents
                .filter(driver => driver.riskLevel === 'high')
                .filter(driver => vehicleTypeFilter === 'both' || driver.vehicleType === vehicleTypeFilter)
                .map((driver, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-100">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{driver.name}</p>
                        <p className="text-sm text-red-600">{driver.incidents} incidents</p>
                        <p className="text-xs text-gray-600">{driver.vehicleType} • {driver.site}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-red-700">{driver.actualThefts} confirmed thefts</p>
                      <p className="text-xs text-gray-600">{driver.falseAlerts} false alerts</p>
                    </div>
                    {driver.actualThefts >= 5 && (
                      <div className="ml-4">
                        <span className="bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                          Action Required
                        </span>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Location Heatmap */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Theft Incidents by Location</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {theftData.locationData.map((location, index) => (
              <div key={index} className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-4 border border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-4 h-4 text-red-500" />
                    <h4 className="font-semibold text-gray-900 text-sm">{location.location}</h4>
                  </div>
                  <span className="bg-red-100 text-red-700 px-2 py-1 rounded-full text-xs font-bold">
                    {location.incidents}
                  </span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Fuel Lost:</span>
                    <span className="font-semibold text-red-600">{location.fuelLost}L</span>
                  </div>
                  {vehicleTypeFilter === 'both' && (
                    <div className="flex justify-between text-xs">
                      <span className="text-blue-600">Hire: {location.hireIncidents}</span>
                      <span className="text-green-600">Own: {location.ownIncidents}</span>
                    </div>
                  )}
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-red-400 to-red-600 h-2 rounded-full transition-all duration-1000"
                      style={{ width: `${(location.incidents / 15) * 100}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const IncidentsTab = () => {
    const filteredIncidents = getFilteredIncidents();
    
    return (
      <div className="space-y-6">
        <VehicleTypeFilter />
        
        {/* Filters */}
        <div className="bg-white rounded-lg p-4 border border-gray-200 shadow-sm">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Filters:</span>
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
            <select 
              value={selectedDriver}
              onChange={(e) => setSelectedDriver(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">All Drivers</option>
              {theftData.driverIncidents
                .filter(driver => vehicleTypeFilter === 'both' || driver.vehicleType === vehicleTypeFilter)
                .map(driver => (
                  <option key={driver.name} value={driver.name}>{driver.name}</option>
                ))}
            </select>
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              <input 
                type="date" 
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* Incidents Table */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Incident</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Equipment & Driver</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Location & Path</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Loss Details</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Investigation</th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {filteredIncidents.map((incident, index) => (
                  <tr key={index} className="hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-25 transition-all duration-200">
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex items-center space-x-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border-2 shadow-md ${getSeverityColor(incident.severity)}`}>
                          <AlertTriangle className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-gray-900">{incident.id}</p>
                          <p className="text-xs text-gray-500">{incident.date} • {incident.time}</p>
                          <p className={`text-xs font-semibold capitalize ${getSeverityColor(incident.severity).split(' ')[0]}`}>
                            {incident.severity}
                          </p>
                          <p className="text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded-full mt-1 inline-block">
                            {incident.vehicleType}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div>
                        <p className="text-sm font-semibold text-gray-900">{incident.equipmentName}</p>
                        <p className="text-xs text-gray-600 font-medium">{incident.equipmentId}</p>
                        <div className="flex items-center space-x-1 mt-1">
                          <User className="w-3 h-3 text-gray-400" />
                          <p className="text-xs text-gray-500">{incident.operator}</p>
                        </div>
                        <p className="text-xs text-blue-600 font-medium">{incident.site}</p>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-3 h-3 text-gray-400" />
                          <span className="text-xs text-gray-600 font-medium">{incident.location}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Navigation className="w-3 h-3 text-blue-400" />
                          <span className="text-xs text-blue-600">{incident.path}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="bg-red-50 rounded-lg p-3 border border-red-100">
                        <p className="text-sm font-bold text-red-700">{incident.lossAmount}L</p>
                        <p className="text-xs text-red-600 font-medium">₹{incident.estimatedValue.toLocaleString()}</p>
                        <p className="text-xs text-gray-500 mt-1">{incident.detectedBy}</p>
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="space-y-2">
                        {incident.investigator ? (
                          <div className="bg-blue-50 rounded-lg p-2 border border-blue-100">
                            <p className="text-xs font-semibold text-blue-900">{incident.investigator}</p>
                            <p className="text-xs text-blue-600">{incident.investigationStatus}</p>
                          </div>
                        ) : (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-bold bg-yellow-50 text-yellow-700 border border-yellow-200">
                            Pending Assignment
                          </span>
                        )}
                        {incident.actualTheft !== null && (
                          <div className={`p-2 rounded-lg ${incident.actualTheft ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'}`}>
                            <p className={`text-xs font-bold ${incident.actualTheft ? 'text-red-700' : 'text-green-700'}`}>
                              {incident.actualTheft ? 'Confirmed Theft' : 'False Alert'}
                            </p>
                            {incident.justification && (
                              <p className="text-xs text-gray-600 mt-1">{incident.justification}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="space-y-2">
                        {!incident.investigator && (
                          <div className="space-y-1">
                            <select className="w-full text-xs px-2 py-1 border border-gray-300 rounded">
                              <option value="">Select Investigator</option>
                              {getSiteInvestigators(incident.site).map(inv => (
                                <option key={inv.id} value={inv.id}>
                                  {inv.name} ({inv.activeCases} cases)
                                </option>
                              ))}
                            </select>
                            <button className="w-full bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded-md text-xs font-bold transition-colors">
                              Assign Investigator
                            </button>
                          </div>
                        )}
                        {incident.investigationStatus === 'investigating' && (
                          <button className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded-md text-xs font-bold transition-colors">
                            Update Status
                          </button>
                        )}
                        <button 
                          onClick={() => handleViewDetails(incident, 'incident')}
                          className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded-md text-xs font-bold transition-colors flex items-center space-x-1"
                        >
                          <Eye className="w-3 h-3" />
                          <span>View Details</span>
                        </button>
                      </div>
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

  const AnalyticsTab = () => {
    const filteredDrivers = theftData.driverIncidents.filter(driver => 
      vehicleTypeFilter === 'both' || driver.vehicleType === vehicleTypeFilter
    );
    
    return (
      <div className="space-y-8">
        <VehicleTypeFilter />
        
        {/* Driver Analysis */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Driver Risk Analysis</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Driver</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Vehicle Type</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Site</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Total Incidents</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Actual Thefts</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">False Alerts</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Risk Level</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Action Required</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Details</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {filteredDrivers.map((driver, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-gray-500 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{driver.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                        driver.vehicleType === 'hire' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {driver.vehicleType}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-1">
                        <Building2 className="w-3 h-3 text-gray-400" />
                        <span className="text-sm text-gray-900">{driver.site}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className="text-sm font-bold text-gray-900">{driver.incidents}</span>
                        <div className="ml-3 w-16 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-500 h-2 rounded-full"
                            style={{ width: `${(driver.incidents / 10) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-bold">
                        {driver.actualThefts}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-bold">
                        {driver.falseAlerts}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-full text-sm font-bold capitalize ${getRiskColor(driver.riskLevel)}`}>
                        {driver.riskLevel}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {driver.actualThefts >= 5 ? (
                        <button className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors">
                          Remove from Job
                        </button>
                      ) : driver.actualThefts >= 3 ? (
                        <button className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg text-sm font-bold transition-colors">
                          Warning Issued
                        </button>
                      ) : (
                        <span className="text-sm text-gray-500">No action needed</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <button 
                        onClick={() => handleViewDetails(driver, 'driver')}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded text-xs font-bold transition-colors flex items-center space-x-1"
                      >
                        <Eye className="w-3 h-3" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Theft Accuracy Chart */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Alert Accuracy Analysis</h3>
            <div className="space-y-6">
              <div className="relative">
                <div className="flex items-center justify-center w-48 h-48 mx-auto">
                  <div className="relative w-full h-full">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="#e5e7eb"
                        strokeWidth="8"
                        fill="transparent"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="#ef4444"
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray={`${(getFilteredData().actualThefts / getFilteredData().totalIncidents) * 251.2} 251.2`}
                        className="transition-all duration-1000"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        stroke="#10b981"
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray={`${(getFilteredData().falseAlerts / getFilteredData().totalIncidents) * 251.2} 251.2`}
                        strokeDashoffset={`-${(getFilteredData().actualThefts / getFilteredData().totalIncidents) * 251.2}`}
                        className="transition-all duration-1000"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-gray-900">{Math.round((getFilteredData().actualThefts / getFilteredData().totalIncidents) * 100)}%</p>
                        <p className="text-sm text-gray-600">Accuracy</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex justify-center space-x-6 mt-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">Actual Thefts ({getFilteredData().actualThefts})</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm text-gray-600">False Alerts ({getFilteredData().falseAlerts})</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Location Hotspots */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Location Hotspots</h3>
            <div className="space-y-4">
              {theftData.locationData
                .sort((a, b) => b.incidents - a.incidents)
                .map((location, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-900">{location.location}</p>
                        <p className="text-sm text-gray-600">{location.fuelLost}L fuel lost</p>
                        {vehicleTypeFilter === 'both' && (
                          <p className="text-xs text-gray-500">Hire: {location.hireIncidents} | Own: {location.ownIncidents}</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-red-600">{location.incidents}</p>
                      <p className="text-sm text-gray-500">incidents</p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Monthly Trend Detailed Chart */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Monthly Trend Analysis</h3>
          <div className="space-y-6">
            <div className="grid grid-cols-7 gap-4">
              {theftData.monthlyTrend.map((month, index) => (
                <div key={index} className="text-center">
                  <div className="mb-2">
                    <p className="text-sm font-semibold text-gray-700">{month.month}</p>
                  </div>
                  <div className="relative h-32 bg-gray-100 rounded-lg overflow-hidden">
                    <div 
                      className="absolute bottom-0 w-full bg-red-400 transition-all duration-1000"
                      style={{ height: `${(month.actualThefts / 20) * 100}%` }}
                    ></div>
                    <div 
                      className="absolute bottom-0 w-full bg-blue-400 opacity-60 transition-all duration-1000"
                      style={{ height: `${(month.falseAlerts / 35) * 100}%` }}
                    ></div>
                    {vehicleTypeFilter === 'both' && (
                      <>
                        <div 
                          className="absolute bottom-0 left-0 w-1/2 bg-green-400 opacity-80 transition-all duration-1000"
                          style={{ height: `${(month.hireIncidents / 30) * 100}%` }}
                        ></div>
                        <div 
                          className="absolute bottom-0 right-0 w-1/2 bg-purple-400 opacity-80 transition-all duration-1000"
                          style={{ height: `${(month.ownIncidents / 20) * 100}%` }}
                        ></div>
                      </>
                    )}
                  </div>
                  <div className="mt-2 space-y-1">
                    <p className="text-xs text-red-600 font-bold">{month.actualThefts} real</p>
                    <p className="text-xs text-blue-600">{month.falseAlerts} false</p>
                    {vehicleTypeFilter === 'both' && (
                      <>
                        <p className="text-xs text-green-600">H: {month.hireIncidents}</p>
                        <p className="text-xs text-purple-600">O: {month.ownIncidents}</p>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-center space-x-6">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                <span className="text-sm text-gray-600">Actual Thefts</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-400 rounded-full"></div>
                <span className="text-sm text-gray-600">False Alerts</span>
              </div>
              {vehicleTypeFilter === 'both' && (
                <>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                    <span className="text-sm text-gray-600">Hire Vehicles</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-purple-400 rounded-full"></div>
                    <span className="text-sm text-gray-600">Own Vehicles</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const InvestigationsTab = () => {
    const filteredInvestigations = theftData.investigations.filter(inv => 
      vehicleTypeFilter === 'both' || inv.vehicleType === vehicleTypeFilter
    );
    
    return (
      <div className="space-y-6">
        <VehicleTypeFilter />
        
        {/* Investigation Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-blue-600 mb-2">Active Investigations</p>
                <p className="text-3xl font-bold text-blue-900">{getFilteredData().underInvestigation}</p>
              </div>
              <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                <Search className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-green-600 mb-2">Resolved Cases</p>
                <p className="text-3xl font-bold text-green-900">{getFilteredData().resolved}</p>
              </div>
              <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-100 shadow-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-yellow-600 mb-2">Pending Assignment</p>
                <p className="text-3xl font-bold text-yellow-900">{getFilteredData().pending}</p>
              </div>
              <div className="w-12 h-12 bg-yellow-500 rounded-xl flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Investigation Details Table */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Investigation Assignments & Status</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Investigation ID</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Incident Details</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Investigator</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Vehicle Type</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Findings</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Conclusion</th>
                  <th className="px-6 py-3 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {filteredInvestigations.map((investigation, index) => {
                  const incident = theftData.incidents.find(inc => inc.id === investigation.incidentId);
                  return (
                    <tr key={index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <p className="text-sm font-bold text-gray-900">{investigation.id}</p>
                          <p className="text-xs text-gray-500">Assigned: {investigation.assignedDate}</p>
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold mt-1 ${
                            investigation.priority === 'high' ? 'bg-red-100 text-red-800' : 
                            investigation.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' : 
                            'bg-blue-100 text-blue-800'
                          }`}>
                            {investigation.priority} priority
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {incident && (
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{incident.id}</p>
                            <p className="text-xs text-gray-600">{incident.equipmentName}</p>
                            <p className="text-xs text-gray-500">{incident.operator}</p>
                            <p className="text-xs text-red-600 font-medium">{incident.lossAmount}L lost</p>
                            <p className="text-xs text-blue-600">{incident.site}</p>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                            <User className="w-4 h-4 text-white" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{investigation.investigator}</p>
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-bold ${
                              investigation.status === 'resolved' ? 'bg-green-100 text-green-800' :
                              investigation.status === 'investigating' ? 'bg-blue-100 text-blue-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                              {investigation.status}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${
                          investigation.vehicleType === 'hire' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                        }`}>
                          {investigation.vehicleType}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="max-w-xs">
                          <p className="text-sm text-gray-900">{investigation.findings}</p>
                          {investigation.justification && (
                            <div className="mt-2 p-2 bg-blue-50 rounded border border-blue-100">
                              <p className="text-xs text-blue-800 font-medium">Justification:</p>
                              <p className="text-xs text-blue-700">{investigation.justification}</p>
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {investigation.conclusion ? (
                          <div>
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                              investigation.conclusion === 'false_alert' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                              {investigation.conclusion === 'false_alert' ? 'False Alert' : 'Confirmed Theft'}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-500">Pending</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="space-y-2">
                          {investigation.status === 'investigating' && (
                            <button className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-xs font-bold transition-colors">
                              Update Progress
                            </button>
                          )}
                          <button 
                            onClick={() => handleViewDetails(investigation, 'investigation')}
                            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded text-xs font-bold transition-colors flex items-center space-x-1"
                          >
                            <Eye className="w-3 h-3" />
                            <span>View Details</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Enhanced Fuel Theft Detection System</h2>
            <p className="text-sm text-gray-500">Complete monitoring, investigation, and analytics platform</p>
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

      {/* Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-4 mb-8 border-b border-gray-200 pb-4">
        <TabButton 
          id="overview" 
          label="Overview" 
          icon={BarChart3} 
          isActive={activeTab === 'overview'} 
          onClick={setActiveTab} 
        />
        <TabButton 
          id="incidents" 
          label="Incidents" 
          icon={AlertTriangle} 
          isActive={activeTab === 'incidents'} 
          onClick={setActiveTab} 
        />
        <TabButton 
          id="analytics" 
          label="Analytics" 
          icon={PieChart} 
          isActive={activeTab === 'analytics'} 
          onClick={setActiveTab} 
        />
        <TabButton 
          id="investigations" 
          label="Investigations" 
          icon={Search} 
          isActive={activeTab === 'investigations'} 
          onClick={setActiveTab} 
        />
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && <OverviewTab />}
      {activeTab === 'incidents' && <IncidentsTab />}
      {activeTab === 'analytics' && <AnalyticsTab />}
      {activeTab === 'investigations' && <InvestigationsTab />}

      {/* Details Modal */}
      <DetailsModal />

      {/* Footer */}
      <div className="mt-8 pt-4 border-t border-gray-200 flex items-center justify-between">
        <p className="text-xs text-gray-500">
          Last updated: {new Date().toLocaleString()} • Showing data for {selectedPeriod} • Filter: {vehicleTypeFilter}
        </p>
        <div className="flex items-center space-x-4 text-xs text-gray-500">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Real-time monitoring active</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
            <span>{getFilteredData().underInvestigation} active investigations</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Theft;
