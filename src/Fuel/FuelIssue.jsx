import React, { useState, useEffect } from 'react';
import FuelFillings from './FuelIssueComponents/FuelFillings';
import FuelIssueComparison from './FuelIssueComponents/FuelIssueComparison';
import FuelIncidents from './FuelIssueComponents/FuelIncidents';
import {
  getFuelIncidents, getFdmsStats, getFuelIssueVehicles, getFuelComparisonData
} from '../Api/FuelApi';
import { Activity, Calendar, Download, Search, Filter, ChevronLeft, ChevronRight, Eye } from 'lucide-react';

// Utility functions
const vehicleCategories = [
  "LOADER", "TIPPER", "CRANE", "BULLDOZER", "GRADER", "EXCAVATOR",
  "BUS", "BITUMEN SPRAYER", "DG SET", "40 FEET LOW BED TRAILER", "Bolero",
  "WHEEL LOADER", "BOOM PLACER", "DIESEL TANKER", "WATER TANKER", "TANDEM ROLLER",
  "COMMERCIAL", "COMPACTOR", "MOBILE BELT CONVEYOR", "TRANSIT MIXER", "BOOMER PLACER"
];

const convertUTCToIST = (utcDateStr) => {
  if (!utcDateStr || utcDateStr === 'NA' || utcDateStr === null) return 'NA';
  try {
    if (utcDateStr.includes(' ')) {
      return new Date(utcDateStr + 'Z').toLocaleString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Asia/Kolkata'
      });
    }
    const date = new Date(utcDateStr);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  } catch (error) {
    console.error('Date formatting error:', error);
    return utcDateStr === null ? 'NA' : utcDateStr;
  }
};

const formatTimestamp = (timestamp) => {
  if (!timestamp || timestamp === 'NA' || timestamp === null) return 'NA';
  return convertUTCToIST(timestamp);
};

const formatDateForAPI = (dateObj) => {
  const dd = String(dateObj.getDate()).padStart(2, '0');
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
  const yyyy = dateObj.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const formatDate = (dateStr) => {
  if (!dateStr || dateStr === 'NA') return 'NA';
  try {
    if (dateStr.includes(' ')) {
      return convertUTCToIST(dateStr);
    }
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  } catch (error) {
    return dateStr;
  }
};

const getGoogleMapsUrl = (location) => {
  if (!location || location === 'N/A' || location === null) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
};

const FuelIssue = () => {
  // Common states
  const [activeTab, setActiveTab] = useState('filled');
  const [selectedPeriod, setSelectedPeriod] = useState('7days');
  const [showCustomCalendar, setShowCustomCalendar] = useState(false);
  const [customDateRange, setCustomDateRange] = useState({ from: '', to: '' });
  const [isDateFilterApplied, setIsDateFilterApplied] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);
  const [isLoading, setIsLoading] = useState(true);
  const [dataError, setDataError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [currentDateRange, setCurrentDateRange] = useState({ from: '', to: '' });

  const [data, setData] = useState({
    filled: {
      totalFuelFilled: 0,
      totalTransactions: 0,
      activeVehicles: 0,
      avgFuelPerTransaction: 0,
      transactions: []
    },
    incidents: {
      totalIncidents: 0,
      resolved: 0,
      pending: 0,
      avgDiscrepancy: 0,
      incidents: []
    },
    comparison: {
      totalFdmsFuel: 0,
      totalSensorFuel: 0,
      totalDifference: 0,
      comparisonData: [],
      matchedRecords: 0
    },
    analytics: {
      fuelByVehicleType: [],
      topVehiclesByCategory: [],
      rawVehicleData: []
    }
  });

  // Common handlers
  const getDateRange = () => {
    let fromDate, toDate;
    if (selectedPeriod === 'custom' && isDateFilterApplied && customDateRange.from && customDateRange.to) {
      fromDate = new Date(customDateRange.from);
      toDate = new Date(customDateRange.to);
    } else {
      toDate = new Date();
      toDate.setDate(toDate.getDate() - 1); // Set to yesterday
      fromDate = new Date(toDate);
      switch (selectedPeriod) {
        case '7days': fromDate.setDate(toDate.getDate() - 6); break; // 7 days including yesterday
        case '30days': fromDate.setDate(toDate.getDate() - 29); break;
        case '90days': fromDate.setDate(toDate.getDate() - 89); break;
        default: fromDate.setDate(toDate.getDate() - 6);
      }
    }
    return {
      fromDate: formatDateForAPI(fromDate),
      toDate: formatDateForAPI(toDate),
      displayFrom: fromDate.toISOString().slice(0, 10),
      displayTo: toDate.toISOString().slice(0, 10)
    };
  };

  const fetchFdmsStats = async (dateRange) => {
    try {
      const response = await getFdmsStats(dateRange.fromDate, dateRange.toDate, 'Both');
      return (response.rfNumber?.totalTransQuantity || 0) + (response.mastercard?.totalTransQuantity || 0);
    } catch (error) {
      console.error('Failed to fetch FDMS stats:', error);
      return 0;
    }
  };

  const fetchFuelIssueVehicles = async (dateRange) => {
    try {
      const response = await getFuelIssueVehicles(dateRange.fromDate, dateRange.toDate);
      return response || [];
    } catch (error) {
      console.error('Failed to get fuel issue vehicles data:', error);
      throw error;
    }
  };

  const fetchFuelIncidents = async (dateRange) => {
    try {
      const response = await getFuelIncidents(dateRange.fromDate, dateRange.toDate);
      const incidentsList = Array.isArray(response) ? response : (response.incidents || []);
      const total = incidentsList.length;
      let resolved = 0;
      let pending = 0;
      let avgDiscrepancy = 0;

      if (total > 0) {
        resolved = incidentsList.filter(i => i.status && (i.status.toLowerCase() === 'resolved')).length;
        pending = incidentsList.filter(i => i.status && (i.status.toLowerCase() === 'pending')).length;
        const discrepancies = incidentsList.map(i => i.discrepancy || i.difference || 0).filter(d => d !== 0);
        avgDiscrepancy = discrepancies.length > 0 ? discrepancies.reduce((sum, d) => sum + d, 0) / discrepancies.length : 0;
      }

      return {
        totalIncidents: total,
        resolved,
        pending,
        avgDiscrepancy,
        incidents: incidentsList
      };
    } catch (error) {
      console.error('Failed to fetch fuel incidents data:', error);
      return {
        totalIncidents: 0,
        resolved: 0,
        pending: 0,
        avgDiscrepancy: 0,
        incidents: []
      };
    }
  };

  const transformVehicleData = (apiData) => {
    return apiData.map((item, index) => ({
      id: item.sno || index + 1,
      serialNumber: `FF${String(item.sno || index + 1).padStart(3, '0')}`,
      vehicleNumber: item.vehicleName || 'NA',
      vehicleCategory: item.vehicleCategory || 'UNKNOWN',
      issuedQty: parseFloat(item.fuelIssued) || 0,
      fdmsReading: 'NA',
      sensorReading: parseFloat(item.fuelIssued) || 0,
      difference: 0,
      percentDiff: 0,
      timestamp: item.fuelFillingTime || 'NA',
      location: item.fuelFillingLocation === null ? 'N/A' : (item.fuelFillingLocation || 'N/A'),
      status: 'completed',
      severity: 'low',
      comments: '',
      alertType: 'Fuel reading mismatch detected',
      isProcessed: true,
      transactionId: `TXN${Date.now()}${item.sno}`,
      tagId: `TAG${String(Math.floor(Math.random() * 1000) + 1).padStart(4, '0')}`,
      operatorId: `OP${String(Math.floor(Math.random() * 50) + 1).padStart(3, '0')}`,
      ownership: item.vehicleName?.startsWith('Hire') ? 'Hired' : 'Own',
      originalBackendData: item
    }));
  };

  // Callback function to handle incidents data updates from FuelIncidents component
  const handleIncidentsDataUpdate = (incidentsData) => {
    console.log('📊 Updating incidents data from child component:', incidentsData);
    
    // Handle both array format and object format
    let processedData;
    if (Array.isArray(incidentsData)) {
      // If it's just an array of incidents
      const total = incidentsData.length;
      const resolved = incidentsData.filter(i => i.status && i.status.toLowerCase() === 'resolved').length;
      const pending = incidentsData.filter(i => i.status && i.status.toLowerCase() === 'pending').length;
      const discrepancies = incidentsData.map(i => i.discrepancy || i.difference || 0).filter(d => d !== 0);
      const avgDiscrepancy = discrepancies.length > 0 ? discrepancies.reduce((sum, d) => sum + d, 0) / discrepancies.length : 0;
      
      processedData = {
        totalIncidents: total,
        resolved,
        pending,
        avgDiscrepancy,
        incidents: incidentsData
      };
    } else {
      // If it's already processed object format
      processedData = {
        totalIncidents: incidentsData.totalIncidents || incidentsData.incidents?.length || 0,
        resolved: incidentsData.resolved || 0,
        pending: incidentsData.pending || 0,
        avgDiscrepancy: incidentsData.avgDiscrepancy || 0,
        incidents: incidentsData.incidents || []
      };
    }

    setData(prevData => ({
      ...prevData,
      incidents: processedData
    }));
  };

  // Main data fetching function with proper comparison logic
  const fetchAllData = async () => {
    setIsLoading(true);
    setDataError(null);
    
    try {
      const dateRange = getDateRange();
      setCurrentDateRange({ from: dateRange.displayFrom, to: dateRange.displayTo });
      
      console.log('🔄 Fetching all data for date range:', dateRange);
      
      // Fetch data for filled tab (existing logic)
      const [fdmsTotal, vehicleData, incidentsData] = await Promise.all([
        fetchFdmsStats(dateRange),
        fetchFuelIssueVehicles(dateRange),
        fetchFuelIncidents(dateRange)
      ]);
      
      const transformedVehicleData = transformVehicleData(vehicleData);
      const totalFuelFilled = vehicleData.reduce((sum, item) => sum + (parseFloat(item.fuelIssued) || 0), 0);
      const totalTransactions = vehicleData.length;
      const activeVehicles = [...new Set(vehicleData.map(item => item.vehicleName))].length;
      
      // Fetch proper comparison data using the matching logic
      let comparisonData = {};
      try {
        console.log('🔄 Fetching comparison data with matching logic...');
        comparisonData = await getFuelComparisonData(dateRange.fromDate, dateRange.toDate);
        console.log('✅ Comparison data fetched:', {
          matchedRecords: comparisonData.matchedRecords || 0,
          totalFdms: comparisonData.totalFdmsFuel || 0,
          totalSensor: comparisonData.totalSensorFuel || 0
        });
      } catch (error) {
        console.error('❌ Failed to fetch comparison data:', error);
        // Fallback to empty comparison data if API fails
        comparisonData = {
          comparisonData: [],
          totalFdmsFuel: fdmsTotal,
          totalSensorFuel: totalFuelFilled,
          totalDifference: Math.abs(fdmsTotal - totalFuelFilled),
          matchedRecords: 0,
          totalRecords: 0,
          analytics: {
            fuelByVehicleType: [],
            rawVehicleData: [],
            topVehiclesByCategory: []
          }
        };
      }
      
      // Compute top vehicles by category (for filled tab)
      const categoryMap = {};
      transformedVehicleData.forEach(item => {
        const cat = item.vehicleCategory;
        const veh = item.vehicleNumber;
        const fuel = item.issuedQty;
        if (!categoryMap[cat]) categoryMap[cat] = {};
        if (!categoryMap[cat][veh]) categoryMap[cat][veh] = 0;
        categoryMap[cat][veh] += fuel;
      });
      const topVehiclesByCategory = Object.keys(categoryMap).map(cat => {
        const vehicles = Object.keys(categoryMap[cat]).map(veh => ({
          vehicleNumber: veh,
          totalFuel: categoryMap[cat][veh]
        })).sort((a, b) => b.totalFuel - a.totalFuel).slice(0, 5); // Top 5 per category
        return { type: cat, vehicles };
      });

      // Compute category stats from vehicle data (for filled tab)
      const categoryAgg = {};
      vehicleData.forEach(item => {
        const cat = item.vehicleCategory || 'UNKNOWN';
        const fuel = parseFloat(item.fuelIssued) || 0;
        if (!categoryAgg[cat]) {
          categoryAgg[cat] = { totalFuelFilled: 0, totalTransactions: 0 };
        }
        categoryAgg[cat].totalFuelFilled += fuel;
        categoryAgg[cat].totalTransactions += 1;
      });
      const categoryStats = Object.entries(categoryAgg).map(([vehicleCategory, stats]) => ({
        vehicleCategory,
        ...stats
      }));
      const fuelByVehicleType = categoryStats
        .filter(item => item.vehicleCategory && item.vehicleCategory.trim() !== '')
        .map(item => ({
          type: item.vehicleCategory,
          totalFuel: item.totalFuelFilled,
          transactions: item.totalTransactions,
          incidents: 0,
          fdmsReading: 0,
          sensorReading: item.totalFuelFilled,
          avgDifference: 0,
          vehicles: []
        }))
        .sort((a, b) => b.totalFuel - a.totalFuel);
      
      const avgFuelPerTransaction = totalTransactions
        ? Math.round(totalFuelFilled / totalTransactions)
        : 0;
      
      setData({
        filled: {
          totalFuelFilled: totalFuelFilled,
          totalTransactions: totalTransactions,
          activeVehicles: activeVehicles,
          avgFuelPerTransaction,
          transactions: transformedVehicleData
        },
        incidents: incidentsData,
        // Use the proper comparison data with matching logic
        comparison: {
          totalFdmsFuel: comparisonData.totalFdmsFuel || 0,
          totalSensorFuel: comparisonData.totalSensorFuel || 0,
          totalDifference: comparisonData.totalDifference || 0,
          comparisonData: comparisonData.comparisonData || [],
          matchedRecords: comparisonData.matchedRecords || 0
        },
        analytics: {
          // For filled tab
          fuelByVehicleType: fuelByVehicleType,
          topVehiclesByCategory: topVehiclesByCategory,
          rawVehicleData: vehicleData,
          // For comparison tab - use the analytics from the comparison data
          ...(comparisonData.analytics || {})
        }
      });
      
      setLastUpdated(new Date());
      console.log('✅ All data fetched successfully');
      
    } catch (err) {
      console.error('Error fetching data:', err);
      setDataError('Failed to fetch data. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDateRangeChange = (field, value) => {
    setCustomDateRange(prev => ({
      ...prev,
      [field]: value
    }));
    setIsDateFilterApplied(false);
  };

  const applyDateFilter = () => {
    if (customDateRange.from && customDateRange.to) {
      setIsDateFilterApplied(true);
      setShowCustomCalendar(false);
      setCurrentPage(1);
    }
  };

  const clearDateFilter = () => {
    setCustomDateRange({ from: '', to: '' });
    setIsDateFilterApplied(false);
    setSelectedPeriod('7days');
    setCurrentPage(1);
  };

  useEffect(() => {
    fetchAllData();
  }, [selectedPeriod, isDateFilterApplied, customDateRange]);

  useEffect(() => {
    setCurrentPage(1);
  }, [recordsPerPage]);

  // Render loading
  if (isLoading && data.filled.totalFuelFilled === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"></div>
            <p className="text-gray-600">Loading fuel dispensing data...</p>
          </div>
        </div>
      </div>
    );
  }

  const yesterdayStr = new Date(new Date().setDate(new Date().getDate() - 1)).toISOString().slice(0, 10);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 space-y-4 lg:space-y-0">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Fuel Issue</h2>
            <div className="text-sm text-gray-500 flex items-center">
              <span>Real-time monitoring of fuel transactions and sensor data validation</span>
              <span className="ml-2 inline-flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-1"></div>
                Live • Last updated: {lastUpdated.toLocaleTimeString()}
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={fetchAllData}
            disabled={isLoading}
            className="flex items-center space-x-2 px-3 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <Activity className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          
          <div className="flex items-center space-x-2">
            <select 
              value={selectedPeriod}
              onChange={(e) => {
                setSelectedPeriod(e.target.value);
                if (e.target.value === 'custom') {
                  setShowCustomCalendar(true);
                } else {
                  setShowCustomCalendar(false);
                  setIsDateFilterApplied(false);
                }
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="7days">Past 7 days</option>
              <option value="30days">Past 30 days</option>
              <option value="90days">Past 90 days</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error message */}
      {dataError && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <span className="text-red-700">{dataError}</span>
            <button 
              onClick={fetchAllData}
              className="ml-auto px-3 py-1 bg-red-500 hover:bg-red-600 text-white text-sm rounded transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      )}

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
                max={yesterdayStr}
                onChange={(e) => handleDateRangeChange('from', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
              <input
                type="date"
                value={customDateRange.to}
                max={yesterdayStr}
                onChange={(e) => handleDateRangeChange('to', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex space-x-3">
              <button
                onClick={applyDateFilter}
                disabled={!customDateRange.from || !customDateRange.to}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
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
                Filter Applied
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tabs with dynamic counts */}
      <div className="flex border-b border-gray-200 mb-6">
        <button
          className={`px-6 py-3 text-sm font-semibold ${activeTab === 'filled' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'} transition-all duration-200`}
          onClick={() => setActiveTab('filled')}
        >
          Fuel Filled ({data.filled.totalTransactions})
        </button>
        <button
          className={`px-6 py-3 text-sm font-semibold ${activeTab === 'comparison' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'} transition-all duration-200`}
          onClick={() => setActiveTab('comparison')}
        >
          Comparison ({data.comparison.matchedRecords})
        </button>
        <button
          className={`px-6 py-3 text-sm font-semibold ${activeTab === 'incidents' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'} transition-all duration-200`}
          onClick={() => setActiveTab('incidents')}
        >
          Incidents ({data.incidents.totalIncidents})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'filled' && (
        <FuelFillings
          data={data.filled}
          analytics={data.analytics}
          currentPage={currentPage}
          recordsPerPage={recordsPerPage}
          setCurrentPage={setCurrentPage}
          vehicleCategories={vehicleCategories}
          formatTimestamp={formatTimestamp}
          formatDate={formatDate}
          getGoogleMapsUrl={getGoogleMapsUrl}
          setData={setData}
          setRecordsPerPage={setRecordsPerPage}
        />
      )}

      {activeTab === 'comparison' && (
        <FuelIssueComparison
          data={data.comparison}
          analytics={data.analytics}
          currentPage={currentPage}
          recordsPerPage={recordsPerPage}
          setCurrentPage={setCurrentPage}
          vehicleCategories={vehicleCategories}
          formatTimestamp={formatTimestamp}
          formatDate={formatDate}
          getGoogleMapsUrl={getGoogleMapsUrl}
          setData={setData}
          setRecordsPerPage={setRecordsPerPage}
        />
      )}

      {activeTab === 'incidents' && (() => {
        const dr = getDateRange();
        console.log('🔍 Date Range from parent:', dr);
        return (
          <FuelIncidents
            apiFromDate={dr.fromDate}       
            apiToDate={dr.toDate}           
            displayFrom={dr.displayFrom}    
            displayTo={dr.displayTo}       
            autoRefreshMs={30000}
            onDataUpdate={handleIncidentsDataUpdate}
          />
        );
      })()}
    </div>
  );
};

export default FuelIssue;