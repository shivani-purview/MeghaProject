// src/pages/Theft.jsx
import React, { useState, useEffect } from 'react';
import { Shield, AlertTriangle, TrendingUp, Download, Calendar, DollarSign, Check, X } from 'lucide-react';
import { BarChart as RechartsBarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getFuelTheft, getTheftLogs, getFuelChart, createTheftLog, updateTheftLog, getFuelTheftByVehicleType, exportFuelTheftData } from '../Api/FuelApi';
import TheftGraph from './TheftComponents/TheftGraph';
import TheftAlerts from './TheftComponents/TheftAlerts';
import ConfirmedThefts from './TheftComponents/ConfirmedThefts';
import ResolvedThefts from './TheftComponents/ResolvedThefts';

const Theft = () => {
  const [activeTab, setActiveTab] = useState('alerts');
  const [selectedPeriod, setSelectedPeriod] = useState('7days');
  const [showCustomCalendar, setShowCustomCalendar] = useState(false);
  const [customDateRange, setCustomDateRange] = useState({ from: '', to: '' });
  const [isDateFilterApplied, setIsDateFilterApplied] = useState(false);
  const [ownedOrHired, setOwnedOrHired] = useState('Both');
  const [currentDateRange, setCurrentDateRange] = useState({ from: '', to: '' });
  const [fuelCostPerLiter, setFuelCostPerLiter] = useState(90);

  // Data states
  const [backendTheftData, setBackendTheftData] = useState([]);
  const [alertsData, setAlertsData] = useState([]);
  const [confirmedData, setConfirmedData] = useState([]);
  const [resolvedData, setResolvedData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fuel Graph Modal states
  const [showFuelGraph, setShowFuelGraph] = useState(false);
  const [selectedVehicleForGraph, setSelectedVehicleForGraph] = useState(null);

  // Export states (page-level, not the table export)
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedExportFormat, setSelectedExportFormat] = useState('csv');
  const [isExporting, setIsExporting] = useState(false);

  // Date range calculation
  const getDateRange = () => {
    if (selectedPeriod === 'custom' && isDateFilterApplied && customDateRange.from && customDateRange.to) {
      return {
        fromDate: customDateRange.from,
        toDate: customDateRange.to
      };
    } else {
      const now = new Date();
      const daysBack = selectedPeriod === '7days' ? 7 : selectedPeriod === '30days' ? 30 : 90;
      const fromDate = new Date(now.getTime() - (daysBack * 24 * 60 * 60 * 1000));
      
      const formatDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };
      
      return {
        fromDate: formatDate(fromDate),
        toDate: formatDate(now)
      };
    }
  };

  // Fetch theft data from backend
  const fetchTheftData = async () => {
    setLoading(true);
    setError('');
    
    try {
      const { fromDate, toDate } = getDateRange();
      setCurrentDateRange({ from: fromDate, to: toDate });
      
      const theftResponse = await getFuelTheft(fromDate, toDate, ownedOrHired);
      setBackendTheftData(Array.isArray(theftResponse) ? theftResponse : []);
    } catch (error) {
      console.error('Detailed error fetching theft data:', error);
      setError(error.message || 'Failed to fetch fuel theft data. Please check the dates and try again.');
      setBackendTheftData([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch confirmed and resolved theft logs
  const fetchConfirmedAndResolvedData = async () => {
    if (activeTab === 'alerts') return;
    
    setLoading(true);
    try {
      const { fromDate, toDate } = getDateRange();
      const logs = await getTheftLogs(fromDate, toDate);
      
      // Transform and separate the data
      const transformedData = logs.map((log, index) => ({
        id: log._id || `confirmed-${index}`,
        serialNumber: `TH${String(index + 1).padStart(3, '0')}`,
        vehicleNumber: log.vehicleName || log.vehicleNumber,
        vehicleCategory: log.vehicleCategory,
        vehicleType: log.vehicleType,
        fuelTheft: parseFloat(log.fuelTheft) || 0,
        fuelType: log.fuelType,
        theftDate: log.fuelTheftDate,
        location: log.fuelTheftLocation,
        status: log.isResolved ? 'resolved' : 'action_pending',
        comments: log.investigationComments,
        actionTaken: log.confirmedComments,
        estimatedValue: (parseFloat(log.fuelTheft) || 0) * fuelCostPerLiter,
        reviewedBy: 'Admin',
        reviewDate: log.createdAt || new Date().toISOString(),
        severity: 'medium',
        alertTriggered: 'Fuel theft confirmed by admin',
        evidence: ['fuel_sensor_data', 'manual_verification'],
        originalBackendData: log
      }));

      // Separate confirmed and resolved
      const confirmed = transformedData.filter(item => item.status === 'action_pending');
      const resolved = transformedData.filter(item => item.status === 'resolved');
      
      setConfirmedData(confirmed);
      setResolvedData(resolved);
      
    } catch (error) {
      console.error('Failed to fetch theft logs:', error);
      setError('Failed to load theft data');
    } finally {
      setLoading(false);
    }
  };

  // Initialize alerts data from backend
  useEffect(() => {
    if (backendTheftData.length > 0) {
      // Optional: filter to only unconfirmed from backend (keeps UI fast)
      const unconfirmed = backendTheftData.filter(item => item?.isFuelTheftConfirmed === false);

      const source = unconfirmed.length ? unconfirmed : backendTheftData;

      const newAlerts = source.map((item, index) => ({
        id: `alert-${item.sno || index + 1}-${Date.now()}`,
        serialNumber: `AL${String(item.sno || index + 1).padStart(3, '0')}`,
        vehicleNumber: item.vehicleName || 'N/A',
        vehicleCategory: item.vehicleCategory || 'N/A',
        vehicleType: item.vehicleType || 'N/A',
        fuelTheft: parseFloat(item.fuelStolen) || 0,
        fuelType: item.fuelType || 'N/A',
        theftDate: item.fuelTheftDate || item.theftDate || 'NA',
        status: 'pending_review',
        severity: 'medium',
        timestamp: item.fuelTheftDate || item.theftDate || 'NA',
        location: item.fuelTheftLocation === null ? 'N/A' : (item.fuelTheftLocation || 'N/A'),
        estimatedValue: (parseFloat(item.fuelStolen) || 0) * fuelCostPerLiter,
        alertTriggered: 'Fuel theft detected by system',
        evidence: ['fuel_sensor_data'],
        comments: '',
        isProcessed: false,
        reviewedBy: '',
        reviewDate: '',
        // KEY: carry backend flag; preserve strict false
        isFuelTheftConfirmed: item.isFuelTheftConfirmed ?? false,
        originalBackendData: item
      }));
      
      setAlertsData(newAlerts);
    } else {
      setAlertsData([]);
    }
  }, [backendTheftData, fuelCostPerLiter]);

  // Load data on component mount and when filters change
  useEffect(() => {
    fetchTheftData();
  }, [selectedPeriod, isDateFilterApplied, ownedOrHired]);

  // Fetch confirmed/resolved data when switching tabs
  useEffect(() => {
    fetchConfirmedAndResolvedData();
  }, [activeTab, selectedPeriod, isDateFilterApplied, fuelCostPerLiter]);

  // Update estimated values when fuel cost changes
  useEffect(() => {
    setAlertsData(prev => prev.map(alert => ({
      ...alert,
      estimatedValue: alert.fuelTheft * fuelCostPerLiter
    })));
    
    setConfirmedData(prev => prev.map(theft => ({
      ...theft,
      estimatedValue: theft.fuelTheft * fuelCostPerLiter
    })));

    setResolvedData(prev => prev.map(theft => ({
      ...theft,
      estimatedValue: theft.fuelTheft * fuelCostPerLiter
    })));
  }, [fuelCostPerLiter]);

  // Calculate summary statistics (fixed names used in UI)
  const calculateSummaryStats = () => {
    const totalAlerts = alertsData.length;
    const pendingReview = alertsData.filter(a => a.status === 'pending_review').length;
    const falseAlerts = alertsData.filter(a => a.status === 'false_alert').length;

    const totalConfirmed = confirmedData.length; // action pending in Confirmed tab
    const totalResolved = resolvedData.length;
    const actionPending = confirmedData.filter(t => t.status === 'action_pending').length;

    const totalLossLiters = confirmedData.reduce((sum, theft) => sum + (parseFloat(theft.fuelTheft) || 0), 0);
    const totalLossValue = confirmedData.reduce((sum, theft) => sum + (parseFloat(theft.estimatedValue) || 0), 0);

    const totalAllConfirmed = totalConfirmed + totalResolved;

    return {
      totalAlerts,
      pendingReview,
      falseAlerts,
      totalConfirmed,
      totalResolved,
      actionPending,
      totalLossLiters,
      totalLossValue,
      totalAllConfirmed,
      allIncidents: [...alertsData, ...confirmedData]
    };
  };

  // Generate chart data from confirmed and resolved thefts (confirmedData only)
  const generateChartData = () => {
    if (confirmedData.length === 0) return [];

    const vehicleTypeGroups = {};
    confirmedData.forEach(theft => {
      const vehicleType = theft.vehicleCategory;
      if (!vehicleTypeGroups[vehicleType]) {
        vehicleTypeGroups[vehicleType] = {
          type: vehicleType,
          incidents: 0,
          totalFuelTheft: 0,
          vehicles: new Set()
        };
      }
      vehicleTypeGroups[vehicleType].incidents += 1;
      vehicleTypeGroups[vehicleType].totalFuelTheft += parseFloat(theft.fuelTheft) || 0;
      vehicleTypeGroups[vehicleType].vehicles.add(theft.vehicleNumber);
    });

    return Object.values(vehicleTypeGroups)
      .map(group => ({
        ...group,
        vehicles: Array.from(group.vehicles).slice(0, 3)
      }))
      .sort((a, b) => b.totalFuelTheft - a.totalFuelTheft);
  };

  // Handlers for child components
  const handleMarkAsTheft = async (alertId, comment) => {
    const alert = alertsData.find(a => a.id === alertId);
    if (!alert) return;
    
    try {
      await createTheftLog({
        vehicleCategory: alert.vehicleCategory || '',
        vehicleName: alert.vehicleNumber || '',
        vehicleType: alert.vehicleType || 'HMV',
        fuelTheft: alert.fuelTheft,
        fuelTheftDate: alert.theftDate,
        fuelTheftLocation: alert.location,
        fuelType: alert.fuelType,
        investigationComments: comment,
        status: 'Confirmed Theft',
        isActualTheft: true
      });
      
      const confirmedTheft = {
        ...alert,
        id: `theft-${Date.now()}`,
        serialNumber: `TH${String(confirmedData.length + 1).padStart(3, '0')}`,
        status: 'action_pending',
        comments: comment,
        isProcessed: true,
        reviewedBy: localStorage.getItem('userName') || 'Admin',
        reviewDate: new Date().toISOString(),
        estimatedValue: alert.fuelTheft * fuelCostPerLiter,
        actionTaken: ''
      };
      
      setConfirmedData(prev => [...prev, confirmedTheft]);
      // Remove from alerts
      setAlertsData(prev => prev.filter(a => a.id !== alertId));
      
      window.alert(`Alert ${alert.serialNumber} has been confirmed as theft and moved to Confirmed tab.`);
    } catch (error) {
      console.error('Failed to mark as theft:', error);
      window.alert('Failed to confirm theft. Please try again.');
    }
  };

  const handleMarkAsFalseAlert = async (alertId, comment) => {
    const alert = alertsData.find(a => a.id === alertId);
    if (!alert) return;
    
    try {
      await createTheftLog({
        vehicleCategory: alert.vehicleCategory || '',
        vehicleName: alert.vehicleNumber || '',
        vehicleType: alert.vehicleType || 'HMV',
        fuelTheft: alert.fuelTheft,
        fuelTheftDate: alert.theftDate,
        fuelTheftLocation: alert.location,
        fuelType: alert.fuelType,
        investigationComments: comment,
        status: 'False Alert',
        isActualTheft: false
      });
      
      // Mark locally as false alert (still visible until filtered in child if needed)
      setAlertsData(prev => prev.map(a => 
        a.id === alertId 
          ? { 
              ...a, 
              status: 'false_alert', 
              comments: comment,
              isProcessed: true,
              reviewedBy: localStorage.getItem('userName') || 'Admin',
              reviewDate: new Date().toISOString(),
              // If desired, flip this to true to hide immediately from unconfirmed list:
              // isFuelTheftConfirmed: true
            }
          : a
      ));
      
      window.alert(`Alert ${alert.serialNumber} has been marked as false alert.`);
    } catch (error) {
      console.error('Failed to mark as false alert:', error);
      window.alert('Failed to mark as false alert. Please try again.');
    }
  };

  const handleResolveTheft = async (theftId, actionTaken) => {
    const theft = confirmedData.find(t => t.id === theftId);
    if (!theft) return;
    
    try {
      const backendData = theft.originalBackendData;
      const updatePayload = {
        vehicleName: backendData?.vehicleName || theft.vehicleNumber || '',
        dateOfData: backendData?.fuelTheftDate 
          ? formatDateForUpdate(backendData.fuelTheftDate)
          : formatDateForUpdate(theft.theftDate),
        status: 'Resolved',
        isResolved: true,
        confirmedComments: actionTaken
      };

      await updateTheftLog(updatePayload);
      
      const resolvedTheft = {
        ...theft,
        status: 'resolved',
        actionTaken: actionTaken
      };
      
      setResolvedData(prev => [...prev, resolvedTheft]);
      setConfirmedData(prev => prev.filter(t => t.id !== theftId));
      
      window.alert('✅ Theft case resolved successfully!');
    } catch (error) {
      console.error('❌ Failed to resolve theft:', error);
      window.alert('Failed to resolve theft case. Please try again.');
    }
  };

  const formatDateForUpdate = (dateStr) => {
    if (!dateStr || dateStr === 'NA') {
      return new Date().toISOString().split('T')[0];
    }
    
    try {
      if (dateStr.includes(' ')) {
        const datePart = dateStr.split(' ')[0];
        if (datePart.includes('/')) {
          const [day, month, year] = datePart.split('/');
          return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        }
        return datePart;
      }
      if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) return dateStr;

      const date = new Date(dateStr);
      if (!isNaN(date.getTime())) return date.toISOString().split('T')[0];

      return new Date().toISOString().split('T')[0];
    } catch {
      return new Date().toISOString().split('T')[0];
    }
  };

  // Date filter handlers
  const handleDateRangeChange = (field, value) => {
    setCustomDateRange(prev => ({ ...prev, [field]: value }));
    setIsDateFilterApplied(false);
  };

  const applyDateFilter = () => {
    if (customDateRange.from && customDateRange.to) {
      setIsDateFilterApplied(true);
      setShowCustomCalendar(false);
    }
  };

  const clearDateFilter = () => {
    setCustomDateRange({ from: '', to: '' });
    setIsDateFilterApplied(false);
    setSelectedPeriod('7days');
  };

  const formatDate = (dateStr) => {
    if (!dateStr || dateStr === 'NA') return 'NA';
    try {
      if (dateStr.includes(' ')) {
        return new Date(dateStr + 'Z').toLocaleString('en-IN', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
          timeZone: 'Asia/Kolkata'
        });
      }
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-xl">
          <p className="font-semibold text-gray-900 mb-2">{`Vehicle Type: ${label}`}</p>
          <p className="text-sm text-gray-600">{`Total Thefts: ${data.incidents}`}</p>
          <p className="text-sm text-gray-600">{`Total Fuel Theft: ${data.totalFuelTheft}L`}</p>
          <p className="text-sm text-gray-600">{`Estimated Value: ₹${(data.totalFuelTheft * fuelCostPerLiter).toLocaleString()}`}</p>
        </div>
      );
    }
    return null;
  };

  const summaryStats = calculateSummaryStats();
  const chartData = generateChartData();

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header with Fuel Cost Input */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 space-y-4 lg:space-y-0">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Vehicle Fuel Theft Monitoring</h2>
            <div className="text-sm text-gray-500 flex items-center">
              <span>Real-time monitoring system for fleet vehicles</span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          {/* Fuel Cost Input */}
          <div className="flex items-center space-x-2 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
            <DollarSign className="w-4 h-4 text-blue-600" />
            <label className="text-sm font-medium text-blue-700">Fuel Cost (₹/L):</label>
            <input
              type="number"
              min="1"
              max="1000"
              value={fuelCostPerLiter}
              onChange={(e) => setFuelCostPerLiter(Number(e.target.value) || 90)}
              className="w-20 px-2 py-1 border border-blue-300 rounded text-sm text-center focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <select 
              value={ownedOrHired}
              onChange={(e) => setOwnedOrHired(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="Both">Both</option>
              <option value="Own">Own</option>
              <option value="Hired">Hired</option>
            </select>
            
            <select 
              value={selectedPeriod}
              onChange={(e) => {
                setSelectedPeriod(e.target.value);
                if (e.target.value !== 'custom') {
                  setShowCustomCalendar(false);
                  setIsDateFilterApplied(false);
                }
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="7days">Past 7 days</option>
              <option value="30days">Past 30 days</option>
              <option value="90days">Past 90 days</option>
              <option value="custom">Custom Range</option>
            </select>
            
            {selectedPeriod === 'custom' && (
              <button 
                onClick={() => setShowCustomCalendar(!showCustomCalendar)}
                className="flex items-center space-x-1 px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
              >
                <Calendar className="w-4 h-4" />
                <span>Select Dates</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Date Range Display */}
      {currentDateRange.from && currentDateRange.to && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-700">Date Range:</span>
            <span className="text-sm font-bold text-blue-900">
              {formatDate(currentDateRange.from)} to {formatDate(currentDateRange.to)}
            </span>
            <span className="text-xs text-blue-600">
              ({selectedPeriod === 'custom' ? 'Custom Range' : selectedPeriod.replace('days', ' days')})
            </span>
          </div>
        </div>
      )}

      {/* Custom Date Range Picker */}
      {showCustomCalendar && selectedPeriod === 'custom' && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
              <input
                type="date"
                value={customDateRange.from}
                onChange={(e) => handleDateRangeChange('from', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
              <input
                type="date"
                value={customDateRange.to}
                onChange={(e) => handleDateRangeChange('to', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex space-x-3">
              <button
                onClick={applyDateFilter}
                disabled={!customDateRange.from || !customDateRange.to}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
              >
                Apply Filter
              </button>
              <button
                onClick={clearDateFilter}
                className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white text-sm font-medium rounded-lg transition-colors"
              >
                Clear
              </button>
            </div>
            {isDateFilterApplied && (
              <div className="flex items-center text-sm text-green-600 font-medium">
                <Check className="w-4 h-4 mr-1" />
                Filter Applied
              </div>
            )}
          </div>
        </div>
      )}

      {/* Loading and Error States */}
      {loading && (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
          <span className="ml-2">Loading fuel theft data...</span>
        </div>
      )}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          Error: {error}
          <button 
            onClick={() => {
              fetchTheftData();
              fetchConfirmedAndResolvedData();
            }}
            className="ml-4 px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Tabs */}
          <div className="flex border-b border-gray-200 mb-6">
            <button
              className={`px-4 py-2 text-sm font-medium ${activeTab === 'alerts' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab('alerts')}
            >
              Theft Alerts ({summaryStats.totalAlerts}) 🚨
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium ${activeTab === 'confirmed' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab('confirmed')}
            >
              Confirmed Thefts ({summaryStats.totalConfirmed}) ⚠️
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium ${activeTab === 'resolved' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab('resolved')}
            >
              Resolved Cases ({summaryStats.totalResolved}) ✅
            </button>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {activeTab === 'alerts' ? (
              <>
                <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 border border-purple-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-purple-600 mb-2">Total Alerts</p>
                      <p className="text-3xl font-bold text-purple-900">{summaryStats.totalAlerts}</p>
                      <p className="text-xs text-purple-600 mt-2 flex items-center">
                        <AlertTriangle className="w-3 h-3 mr-1" />
                        System detected
                      </p>
                    </div>
                    <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                      <AlertTriangle className="w-7 h-7 text-white" />
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-yellow-600 mb-2">Pending Review</p>
                      <p className="text-3xl font-bold text-yellow-900">{summaryStats.pendingReview}</p>
                      <p className="text-xs text-yellow-600 mt-2">Needs admin action</p>
                    </div>
                    <div className="w-14 h-14 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl flex items-center justify-center shadow-lg">
                      <AlertTriangle className="w-7 h-7 text-white" />
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-xl p-6 border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-2">False Alerts</p>
                      <p className="text-3xl font-bold text-gray-900">{summaryStats.falseAlerts}</p>
                      <p className="text-xs text-gray-600 mt-2">Marked as false</p>
                    </div>
                    <div className="w-14 h-14 bg-gradient-to-br from-gray-500 to-gray-600 rounded-xl flex items-center justify-center shadow-lg">
                      <X className="w-7 h-7 text-white" />
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-teal-50 rounded-xl p-6 border border-green-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-green-600 mb-2">Confirmed as Theft</p>
                      <p className="text-3xl font-bold text-green-900">{summaryStats.totalAllConfirmed}</p>
                      <p className="text-xs text-green-600 mt-2">Total confirmed</p>
                    </div>
                    <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                      <Check className="w-7 h-7 text-white" />
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-6 border border-orange-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-orange-600 mb-2">Total Fuel Theft</p>
                      <p className="text-3xl font-bold text-orange-900">{summaryStats.totalLossLiters.toLocaleString()}L</p>
                      <p className="text-xs text-orange-600 mt-2">@ ₹{fuelCostPerLiter}/L</p>
                    </div>
                    <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                      <TrendingUp className="w-7 h-7 text-white" />
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-6 border border-red-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-red-600 mb-2">Total Cases</p>
                      <p className="text-3xl font-bold text-red-900">{summaryStats.totalAllConfirmed}</p>
                      <p className="text-xs text-red-600 mt-2">Confirmed + Resolved</p>
                    </div>
                    <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                      <Shield className="w-7 h-7 text-white" />
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-blue-600 mb-2">{activeTab === 'confirmed' ? 'Action Pending' : 'Resolved'}</p>
                      <p className="text-3xl font-bold text-blue-900">{activeTab === 'confirmed' ? summaryStats.totalConfirmed : summaryStats.totalResolved}</p>
                      <p className="text-xs text-blue-600 mt-2">{activeTab === 'confirmed' ? 'Awaiting action' : 'Cases closed'}</p>
                    </div>
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                      <Check className="w-7 h-7 text-white" />
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-green-600 mb-2">Total Value Lost</p>
                      <p className="text-3xl font-bold text-green-900">₹{summaryStats.totalLossValue.toLocaleString()}</p>
                      <p className="text-xs text-green-600 mt-2">All confirmed thefts</p>
                    </div>
                    <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                      <DollarSign className="w-7 h-7 text-white" />
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Analytics Chart */}
          {(activeTab === 'confirmed' || activeTab === 'resolved') && (
            <div className="mb-8">
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-lg">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 lg:mb-0">
                    Fuel Theft by Vehicle Type (All Confirmed Cases)
                  </h3>
                </div>
                
                {chartData.length === 0 ? (
                  <div className="h-80 flex items-center justify-center">
                    <div className="text-center">
                      <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No Confirmed Thefts Yet</h3>
                      <p className="text-sm text-gray-500">
                        Chart will appear here once you confirm theft alerts.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <RechartsBarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis 
                          dataKey="type" 
                          tick={{ fontSize: 12 }}
                          angle={-45}
                          textAnchor="end"
                          height={60}
                        />
                        <YAxis tick={{ fontSize: 12 }} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar 
                          dataKey="totalFuelTheft" 
                          fill="#ef4444" 
                          radius={[4, 4, 0, 0]}
                        />
                      </RechartsBarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab Content */}
          {activeTab === 'alerts' && (
            <TheftAlerts
              alertsData={alertsData}
              fuelCostPerLiter={fuelCostPerLiter}
              onMarkAsTheft={handleMarkAsTheft}
              onMarkAsFalseAlert={handleMarkAsFalseAlert}
              onFuelGraphView={(incident) => {
                setSelectedVehicleForGraph({
                  vehicleNumber: incident.vehicleNumber,
                  vehicleName: incident.vehicleNumber,
                  vehicleCategory: incident.vehicleCategory,
                  vehicleType: incident.vehicleType,
                  theftDate: incident.theftDate,
                  location: incident.location,
                  fuelTheft: incident.fuelTheft,
                  originalData: incident.originalBackendData || incident
                });
                setShowFuelGraph(true);
              }}
            />
          )}

          {activeTab === 'confirmed' && (
            <ConfirmedThefts
              confirmedData={confirmedData}
              fuelCostPerLiter={fuelCostPerLiter}
              onResolveTheft={handleResolveTheft}
              onFuelGraphView={(incident) => {
                setSelectedVehicleForGraph({
                  vehicleNumber: incident.vehicleNumber,
                  vehicleName: incident.vehicleNumber,
                  vehicleCategory: incident.vehicleCategory,
                  vehicleType: incident.vehicleType,
                  theftDate: incident.theftDate,
                  location: incident.location,
                  fuelTheft: incident.fuelTheft,
                  originalData: incident.originalBackendData || incident
                });
                setShowFuelGraph(true);
              }}
            />
          )}

          {activeTab === 'resolved' && (
            <ResolvedThefts
              resolvedData={resolvedData}
              fuelCostPerLiter={fuelCostPerLiter}
              onFuelGraphView={(incident) => {
                setSelectedVehicleForGraph({
                  vehicleNumber: incident.vehicleNumber,
                  vehicleName: incident.vehicleNumber,
                  vehicleCategory: incident.vehicleCategory,
                  vehicleType: incident.vehicleType,
                  theftDate: incident.theftDate,
                  location: incident.location,
                  fuelTheft: incident.fuelTheft,
                  originalData: incident.originalBackendData || incident
                });
                setShowFuelGraph(true);
              }}
            />
          )}
        </>
      )}

      {/* Fuel Graph Modal */}
      <TheftGraph
        vehicleData={selectedVehicleForGraph}
        onClose={() => {
          setShowFuelGraph(false);
          setSelectedVehicleForGraph(null);
        }}
        isOpen={showFuelGraph}
      />
    </div>
  );
};

export default Theft;