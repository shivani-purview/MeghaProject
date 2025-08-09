import React, { useState, useEffect } from 'react';
import { Shield, AlertTriangle, MapPin, Clock, TrendingUp, Download, Eye, Filter, ChevronDown, ChevronUp, Check, X, FileText, Search, ExternalLink, ArrowUpDown, Calendar, Fuel, Activity, BarChart3, ChevronLeft, ChevronRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const FuelIssue = () => {
  const [activeTab, setActiveTab] = useState('filled');
  const [selectedPeriod, setSelectedPeriod] = useState('7days');
  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [expandedIncident, setExpandedIncident] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVehicleType, setSelectedVehicleType] = useState('all');
  const [selectedVehicleCategory, setSelectedVehicleCategory] = useState('all');
  const [sortField, setSortField] = useState('');
  const [sortDirection, setSortDirection] = useState('asc');
  const [commentTexts, setCommentTexts] = useState({});
  const [showAllIncidents, setShowAllIncidents] = useState(false);
  const [showCustomCalendar, setShowCustomCalendar] = useState(false);
  const [customDateRange, setCustomDateRange] = useState({
    from: '',
    to: ''
  });
  const [isDateFilterApplied, setIsDateFilterApplied] = useState(false);
  const [exportFormat, setExportFormat] = useState('csv');
  const [showExportOptions, setShowExportOptions] = useState(false);
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);

  // Generate comprehensive dummy data for fuel filling monitoring
  const generateDummyData = () => {
    const vehicleTypes = ['Loader', 'Tipper', 'Crane', 'Bulldozer', 'Grader', 'Excavator'];
    const locations = [
      '12.9716, 77.5946',
      '13.0827, 80.2707',
      '19.0760, 72.8777',
      '22.5726, 88.3639',
      '28.7041, 77.1025'
    ];

    // Generate fuel filled transactions (156 total)
    const fuelTransactions = [];
    for (let i = 1; i <= 156; i++) {
      const vehicleType = vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)];
      const issuedQty = Math.floor(Math.random() * 150) + 50; // 50-200L
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 30));
      
      fuelTransactions.push({
        id: i,
        serialNumber: `FF${String(i).padStart(3, '0')}`,
        vehicleNumber: `KA-${String(Math.floor(Math.random() * 20) + 1).padStart(2, '0')}-${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}-${Math.floor(Math.random() * 9000) + 1000}`,
        vehicleCategory: vehicleType,
        issuedQty: issuedQty,
        timestamp: date.toISOString(),
        location: locations[Math.floor(Math.random() * locations.length)],
        status: 'completed',
        transactionId: `TXN${Date.now()}${i}`,
        tagId: `TAG${String(Math.floor(Math.random() * 1000) + 1).padStart(4, '0')}`,
        operatorId: `OP${String(Math.floor(Math.random() * 50) + 1).padStart(3, '0')}`
      });
    }

    // Generate incidents with discrepancies (43 total)
    const incidents = [];
    for (let i = 1; i <= 43; i++) {
      const vehicleType = vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)];
      const fdmsReading = Math.floor(Math.random() * 150) + 50; // Tag-based reading
      const sensorReading = fdmsReading + (Math.random() > 0.5 ? 1 : -1) * (Math.floor(Math.random() * 20) + 5); // Sensor reading with difference
      const difference = Math.abs(fdmsReading - sensorReading);
      const percentDiff = ((difference / fdmsReading) * 100).toFixed(2);
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 30));
      
      // Split between resolved and pending
      const isResolved = i <= 25; // 25 resolved, 18 pending
      
      incidents.push({
        id: i,
        serialNumber: `INC${String(i).padStart(3, '0')}`,
        vehicleNumber: `KA-${String(Math.floor(Math.random() * 20) + 1).padStart(2, '0')}-${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}-${Math.floor(Math.random() * 9000) + 1000}`,
        vehicleCategory: vehicleType,
        fdmsReading: fdmsReading,
        sensorReading: sensorReading,
        difference: difference,
        percentDiff: parseFloat(percentDiff),
        timestamp: date.toISOString(),
        location: locations[Math.floor(Math.random() * locations.length)],
        status: isResolved ? 'resolved' : 'pending_review',
        severity: percentDiff > 15 ? 'high' : percentDiff > 10 ? 'medium' : 'low',
        comments: isResolved ? 'Discrepancy resolved - sensor calibration issue' : '',
        alertType: 'Fuel reading mismatch detected',
        isProcessed: isResolved
      });
    }

    // Calculate totals and analytics
    const totalFuelFilled = fuelTransactions.reduce((sum, transaction) => sum + transaction.issuedQty, 0);
    const totalTransactions = fuelTransactions.length;
    const resolvedIncidents = incidents.filter(i => i.status === 'resolved').length;
    const pendingIncidents = incidents.filter(i => i.status === 'pending_review').length;

    // Calculate comparison totals
    const totalFdmsFuel = incidents.reduce((sum, incident) => sum + incident.fdmsReading, 0);
    const totalSensorFuel = incidents.reduce((sum, incident) => sum + incident.sensorReading, 0);
    const totalDifference = incidents.reduce((sum, incident) => sum + incident.difference, 0);

    return {
      filled: {
        totalFuelFilled: totalFuelFilled,
        totalTransactions: totalTransactions,
        avgFuelPerTransaction: Math.round(totalFuelFilled / totalTransactions),
        transactions: fuelTransactions
      },
      incidents: {
        totalIncidents: 43,
        resolved: resolvedIncidents,
        pending: pendingIncidents,
        avgDiscrepancy: incidents.reduce((sum, inc) => sum + inc.percentDiff, 0) / incidents.length,
        incidents: incidents
      },
      comparison: {
        totalFdmsFuel: totalFdmsFuel,
        totalSensorFuel: totalSensorFuel,
        totalDifference: totalDifference,
        comparisonData: incidents // Using incidents data for comparison table
      },
      analytics: {
        fuelByVehicleType: vehicleTypes.map(type => {
          const typeTransactions = fuelTransactions.filter(t => t.vehicleCategory === type);
          const typeIncidents = incidents.filter(i => i.vehicleCategory === type);
          
          // Calculate aggregated readings for incidents
          const totalFdmsReading = typeIncidents.length > 0 ? 
            typeIncidents.reduce((sum, i) => sum + i.fdmsReading, 0) : 0;
          const totalSensorReading = typeIncidents.length > 0 ? 
            typeIncidents.reduce((sum, i) => sum + i.sensorReading, 0) : 0;
          const avgDifference = typeIncidents.length > 0 ? 
            (typeIncidents.reduce((sum, i) => sum + i.difference, 0) / typeIncidents.length).toFixed(1) : 0;
          
          return {
            type,
            totalFuel: typeTransactions.reduce((sum, t) => sum + t.issuedQty, 0),
            transactions: typeTransactions.length,
            incidents: typeIncidents.length,
            fdmsReading: totalFdmsReading,
            sensorReading: totalSensorReading,
            avgDifference: parseFloat(avgDifference),
            vehicles: [...new Set(typeTransactions.map(t => t.vehicleNumber))].slice(0, 3)
          };
        }).sort((a, b) => {
          // Sort by appropriate field based on tab in descending order
          if (activeTab === 'filled') {
            return b.totalFuel - a.totalFuel;
          } else {
            return b.fdmsReading - a.fdmsReading;
          }
        })
      }
    };
  };

  const [data, setData] = useState(generateDummyData());

  // Real-time data simulation
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.8) {
        setData(prev => {
          const newData = { ...prev };
          if (activeTab === 'filled' && Math.random() > 0.7) {
            newData.filled.totalTransactions = newData.filled.totalTransactions + 1;
          }
          return newData;
        });
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [activeTab]);

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50';
      case 'resolved': return 'text-blue-600 bg-blue-50';
      case 'pending_review': return 'text-orange-600 bg-orange-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'high': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'medium': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      default: return <Shield className="w-4 h-4 text-green-500" />;
    }
  };

  const toggleIncidentExpand = (id) => {
    setExpandedIncident(expandedIncident === id ? null : id);
  };

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1); // Reset to first page when sorting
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
      setCurrentPage(1); // Reset to first page when filtering
    }
  };

  const clearDateFilter = () => {
    setCustomDateRange({ from: '', to: '' });
    setIsDateFilterApplied(false);
    setSelectedPeriod('7days');
    setCurrentPage(1); // Reset to first page when clearing filter
  };

  const filterByDateRange = (items) => {
    if (selectedPeriod === 'custom' && isDateFilterApplied && customDateRange.from && customDateRange.to) {
      const fromDate = new Date(customDateRange.from);
      const toDate = new Date(customDateRange.to);
      toDate.setHours(23, 59, 59, 999);
      
      return items.filter(item => {
        const itemDate = new Date(item.timestamp);
        return itemDate >= fromDate && itemDate <= toDate;
      });
    } else if (selectedPeriod !== 'custom') {
      const now = new Date();
      const daysBack = selectedPeriod === '7days' ? 7 : selectedPeriod === '30days' ? 30 : 90;
      const cutoffDate = new Date(now.getTime() - (daysBack * 24 * 60 * 60 * 1000));
      
      return items.filter(item => {
        const itemDate = new Date(item.timestamp);
        return itemDate >= cutoffDate;
      });
    }
    
    return items;
  };

  const filteredAndSortedItems = () => {
    let items = activeTab === 'filled' ? data.filled.transactions : 
                activeTab === 'comparison' ? data.comparison.comparisonData : 
                data.incidents.incidents;
    
    items = filterByDateRange(items);
    
    if (!showAllIncidents) {
      if (selectedSeverity !== 'all' && activeTab === 'incidents') {
        items = items.filter(item => item.severity === selectedSeverity);
      }
      if (selectedVehicleType !== 'all') {
        items = items.filter(item => item.vehicleCategory === selectedVehicleType);
      }
      if (selectedVehicleCategory !== 'all') {
        items = items.filter(item => item.vehicleCategory === selectedVehicleCategory);
      }
      if (searchQuery) {
        items = items.filter(item => 
          item.serialNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.vehicleNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.vehicleCategory.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }
    }

    if (sortField) {
      items.sort((a, b) => {
        let aVal = a[sortField];
        let bVal = b[sortField];
        
        if (sortField === 'timestamp') {
          aVal = new Date(aVal);
          bVal = new Date(bVal);
        }
        
        if (typeof aVal === 'string') {
          aVal = aVal.toLowerCase();
          bVal = bVal.toLowerCase();
        }
        
        if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return items;
  };

  // Pagination logic
  const allFilteredItems = filteredAndSortedItems();
  const totalPages = Math.ceil(allFilteredItems.length / recordsPerPage);
  const startIndex = (currentPage - 1) * recordsPerPage;
  const endIndex = startIndex + recordsPerPage;
  const currentItems = allFilteredItems.slice(startIndex, endIndex);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedSeverity, selectedVehicleType, selectedVehicleCategory, searchQuery, showAllIncidents, recordsPerPage]);

  // Updated handleCardClick function
  const handleCardClick = (cardType) => {
    setTimeout(() => {
      const chartElement = document.getElementById('analytics-chart');
      if (chartElement) {
        chartElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const handleBarClick = (clickedData) => {
    setSelectedVehicleType(clickedData.type);
    setSelectedVehicleCategory(clickedData.type);
    setShowAllIncidents(false);
    
    setTimeout(() => {
      const tableElement = document.getElementById('data-table');
      if (tableElement) {
        tableElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const handleVehicleCategoryChange = (category) => {
    setSelectedVehicleCategory(category);
    if (category === 'all') {
      setSelectedVehicleType('all');
    } else {
      setSelectedVehicleType(category);
    }
    setShowAllIncidents(false);
  };

  const handleCommentChange = (incidentId, comment) => {
    setCommentTexts(prev => ({
      ...prev,
      [incidentId]: comment
    }));
  };

  const handleIncidentResolve = (incidentId) => {
    const comment = commentTexts[incidentId] || '';
    
    if (!comment.trim()) {
      alert('Please add a comment before resolving the incident.');
      return;
    }
    
    setData(prev => ({
      ...prev,
      incidents: {
        ...prev.incidents,
        incidents: prev.incidents.incidents.map(i => 
          i.id === incidentId 
            ? { 
                ...i, 
                status: 'resolved', 
                comments: comment,
                isProcessed: true
              }
            : i
        ),
        resolved: prev.incidents.resolved + 1,
        pending: prev.incidents.pending - 1
      }
    }));
    
    setCommentTexts(prev => ({
      ...prev,
      [incidentId]: ''
    }));
    
    setExpandedIncident(null);
    alert('Incident resolved successfully.');
  };

  const handleViewAll = () => {
    setShowAllIncidents(true);
    setSelectedSeverity('all');
    setSelectedVehicleType('all');
    setSelectedVehicleCategory('all');
    setSearchQuery('');
  };

  const openGoogleMaps = (coordinates) => {
    const [lat, lng] = coordinates.split(', ');
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, '_blank');
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  // Enhanced export function
  const exportData = () => {
    const recordsToExport = Math.min(allFilteredItems.length, recordsPerPage);
    
    if (allFilteredItems.length === 0) {
      alert('No data to export with current filters applied.');
      return;
    }

    const exportData = allFilteredItems.slice(0, recordsToExport).map(item => {
      if (activeTab === 'filled') {
        return {
          'Serial Number': item.serialNumber,
          'Vehicle Number': item.vehicleNumber,
          'Vehicle Category': item.vehicleCategory,
          'Issued Qty (L)': item.issuedQty,
          'Location': item.location,
          'Timestamp': formatTimestamp(item.timestamp),
          'Transaction ID': item.transactionId,
          'Tag ID': item.tagId,
          'Operator ID': item.operatorId
        };
      } else if (activeTab === 'comparison') {
        return {
          'Serial Number': item.serialNumber,
          'Vehicle Number': item.vehicleNumber,
          'Vehicle Category': item.vehicleCategory,
          'FDMS Reading (L)': item.fdmsReading,
          'Sensor Reading (L)': item.sensorReading,
          'Percentage Diff (%)': item.percentDiff
        };
      } else {
        return {
          'Serial Number': item.serialNumber,
          'Vehicle Number': item.vehicleNumber,
          'Vehicle Category': item.vehicleCategory,
          'Sensor Reading (L)': item.sensorReading,
          'Location': item.location,
          'Timestamp': formatTimestamp(item.timestamp),
          'Status': item.status.replace('_', ' ')
        };
      }
    });

    let filterInfo = '';
    if (selectedVehicleCategory !== 'all') filterInfo += `_${selectedVehicleCategory}`;
    if (selectedSeverity !== 'all') filterInfo += `_${selectedSeverity}`;
    if (searchQuery) filterInfo += '_filtered';

    const filename = `fuel_${activeTab}_report${filterInfo}_${recordsToExport}records_${new Date().toISOString().split('T')[0]}`;

    if (exportFormat === 'csv') {
      const headers = Object.keys(exportData[0]);
      const csvContent = [
        headers.join(','),
        ...exportData.map(row => headers.map(header => `"${row[header]}"`).join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      downloadFile(blob, `${filename}.csv`);
    } 
    else if (exportFormat === 'json') {
      const jsonContent = JSON.stringify(exportData, null, 2);
      const blob = new Blob([jsonContent], { type: 'application/json;charset=utf-8;' });
      downloadFile(blob, `${filename}.json`);
    }
    else if (exportFormat === 'excel') {
      const headers = Object.keys(exportData[0]);
      let excelContent = '<table border="1"><tr>';
      headers.forEach(header => {
        excelContent += `<th>${header}</th>`;
      });
      excelContent += '</tr>';
      
      exportData.forEach(row => {
        excelContent += '<tr>';
        headers.forEach(header => {
          excelContent += `<td>${row[header]}</td>`;
        });
        excelContent += '</tr>';
      });
      excelContent += '</table>';

      const blob = new Blob([excelContent], { type: 'application/vnd.ms-excel' });
      downloadFile(blob, `${filename}.xls`);
    }
    
    alert(`Successfully exported ${recordsToExport} records in ${exportFormat.toUpperCase()} format.`);
    setShowExportOptions(false);
  };

  const downloadFile = (blob, filename) => {
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Enhanced Custom Tooltip for Professional Display
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-xl border-l-4 border-l-blue-500">
          <p className="font-semibold text-gray-900 mb-3 text-base">{`Vehicle Type: ${label}`}</p>
          {activeTab === 'filled' ? (
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Total Fuel:</span>
                <span className="font-semibold text-blue-600">{data.totalFuel.toLocaleString()}L</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Transactions:</span>
                <span className="font-semibold text-green-600">{data.transactions}</span>
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">FDMS Reading:</span>
                <span className="font-semibold text-blue-600">{data.fdmsReading.toLocaleString()}L</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Sensor Reading:</span>
                <span className="font-semibold text-green-600">{data.sensorReading.toLocaleString()}L</span>
              </div>
              <div className="border-t pt-2 mt-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Avg Difference:</span>
                  <span className="font-bold text-red-600">{data.avgDifference}L</span>
                </div>
                {activeTab === 'incidents' && (
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Total Incidents:</span>
                    <span className="font-semibold text-orange-600">{data.incidents}</span>
                  </div>
                )}
              </div>
            </div>
          )}
          <div className="mt-3 pt-3 border-t border-gray-200">
            <p className="text-xs text-blue-600 font-medium">📊 Click to filter table by this vehicle type</p>
          </div>
        </div>
      );
    }
    return null;
  };

  const vehicleCategories = ['Loader', 'Tipper', 'Crane', 'Bulldozer', 'Grader', 'Excavator'];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 space-y-4 lg:space-y-0">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Fuel Dispensing Management System</h2>
            <p className="text-sm text-gray-500">
              Real-time monitoring of fuel transactions and sensor data validation
              <span className="ml-2 inline-flex items-center">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-1"></div>
                Live
              </span>
            </p>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2">
            <select 
              value={selectedPeriod}
              onChange={(e) => {
                setSelectedPeriod(e.target.value);
                if (e.target.value !== 'custom') {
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
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
              <input
                type="date"
                value={customDateRange.to}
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
                <Check className="w-4 h-4 mr-1" />
                Filter Applied
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tabs - Now 3 tabs: Fuel Filled, Comparison, Incidents */}
      <div className="flex border-b border-gray-200 mb-6">
        <button
          className={`px-6 py-3 text-sm font-semibold ${activeTab === 'filled' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'} transition-all duration-200`}
          onClick={() => {
            setActiveTab('filled');
            setSelectedVehicleType('all');
            setSelectedVehicleCategory('all');
            setShowAllIncidents(false);
          }}
        >
          <div className="flex items-center space-x-2">
            <Fuel className="w-4 h-4" />
            <span>Fuel Filled ({data.filled.totalTransactions})</span>
          </div>
        </button>
        <button
          className={`px-6 py-3 text-sm font-semibold ${activeTab === 'comparison' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'} transition-all duration-200`}
          onClick={() => {
            setActiveTab('comparison');
            setSelectedVehicleType('all');
            setSelectedVehicleCategory('all');
            setShowAllIncidents(false);
          }}
        >
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-4 h-4" />
            <span>Comparison</span>
          </div>
        </button>
        <button
          className={`px-6 py-3 text-sm font-semibold ${activeTab === 'incidents' ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50' : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'} transition-all duration-200`}
          onClick={() => {
            setActiveTab('incidents');
            setSelectedVehicleType('all');
            setSelectedVehicleCategory('all');
            setShowAllIncidents(false);
          }}
        >
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4" />
            <span>Incidents ({data.incidents.totalIncidents})</span>
          </div>
        </button>
      </div>

      {/* Summary Cards - 3 cards per tab */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {activeTab === 'filled' ? (
          <>
            <div 
              onClick={() => handleCardClick('totalFuel')}
              className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600 mb-2">Total Fuel Filled</p>
                  <p className="text-3xl font-bold text-blue-900">{data.filled.totalFuelFilled.toLocaleString()}L</p>
                  <p className="text-xs text-blue-600 mt-2">Click to view analytics</p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Fuel className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>

            <div 
              onClick={() => handleCardClick('transactions')}
              className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-600 mb-2">Total Transactions</p>
                  <p className="text-3xl font-bold text-green-900">{data.filled.totalTransactions}</p>
                  <p className="text-xs text-green-600 mt-2 flex items-center">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    Click to view analytics
                  </p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Activity className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-6 border border-orange-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-600 mb-2">Active Vehicles</p>
                  <p className="text-3xl font-bold text-orange-900">{[...new Set(data.filled.transactions.map(t => t.vehicleNumber))].length}</p>
                  <p className="text-xs text-orange-600 mt-2">Unique vehicles served</p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Shield className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>
          </>
        ) : activeTab === 'comparison' ? (
          <>
            <div 
              onClick={() => handleCardClick('fdmsFuel')}
              className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600 mb-2">Total FDMS Fuel</p>
                  <p className="text-3xl font-bold text-blue-900">{data.comparison.totalFdmsFuel.toLocaleString()}L</p>
                  <p className="text-xs text-blue-600 mt-2">Tag-based readings</p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <FileText className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>

            <div 
              onClick={() => handleCardClick('sensorFuel')}
              className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-600 mb-2">Total Sensor Fuel</p>
                  <p className="text-3xl font-bold text-green-900">{data.comparison.totalSensorFuel.toLocaleString()}L</p>
                  <p className="text-xs text-green-600 mt-2">Sensor readings</p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Activity className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>

            <div 
              onClick={() => handleCardClick('difference')}
              className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-6 border border-red-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-red-600 mb-2">Avg Difference %</p>
                  <p className="text-3xl font-bold text-red-900">{((data.comparison.totalDifference / data.comparison.totalFdmsFuel) * 100).toFixed(1)}%</p>
                  <p className="text-xs text-red-600 mt-2">Overall variance percentage</p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                  <AlertTriangle className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div 
              onClick={() => handleCardClick('totalIncidents')}
              className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-6 border border-red-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-red-600 mb-2">Total Incidents</p>
                  <p className="text-3xl font-bold text-red-900">{data.incidents.totalIncidents}</p>
                  <p className="text-xs text-red-600 mt-2 flex items-center">
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    Click to view analytics
                  </p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                  <AlertTriangle className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600 mb-2">Resolved</p>
                  <p className="text-3xl font-bold text-blue-900">{data.incidents.resolved}</p>
                  <p className="text-xs text-blue-600 mt-2">{Math.round((data.incidents.resolved / data.incidents.totalIncidents) * 100)}% resolution rate</p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Check className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-yellow-600 mb-2">Pending Review</p>
                  <p className="text-3xl font-bold text-yellow-900">{data.incidents.pending}</p>
                  <p className="text-xs text-yellow-600 mt-2">Requires immediate action</p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Clock className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Enhanced Analytics Section - Professional Bar Chart with Fixed Height */}
      <div id="analytics-chart" className="mb-8">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-lg">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {activeTab === 'filled' ? 'Fuel Distribution Analysis by Vehicle Type' : 
                 activeTab === 'comparison' ? 'FDMS vs Sensor Reading Comparison by Vehicle Type' :
                 'FDMS vs Sensor Reading Discrepancies by Vehicle Type'}
              </h3>
              <p className="text-sm text-gray-600">
                {activeTab === 'filled' ? 'Total fuel dispensed across different vehicle categories' : 
                 'Comparative analysis of tag-based and sensor readings showing discrepancies'}
              </p>
            </div>
            {(selectedVehicleType !== 'all' || selectedVehicleCategory !== 'all') && (
              <button 
                onClick={() => {
                  setSelectedVehicleType('all');
                  setSelectedVehicleCategory('all');
                }}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
          
          {/* Fixed height container for the chart */}
          <div style={{ width: '100%', height: '450px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={data.analytics.fuelByVehicleType} 
                margin={{ top: 60, right: 30, left: 60, bottom: 100 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="type" 
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  angle={-45}
                  textAnchor="end"
                  height={90}
                  interval={0}
                  label={{ 
                    value: 'Vehicle Category', 
                    position: 'insideBottom', 
                    offset: -15, 
                    style: { 
                      textAnchor: 'middle', 
                      fill: '#374151', 
                      fontSize: '14px', 
                      fontWeight: 'bold' 
                    } 
                  }}
                />
                <YAxis 
                  tick={{ fontSize: 12, fill: '#6b7280' }} 
                  label={{ 
                    value: activeTab === 'filled' ? 'Fuel (Liters)' : 'Fuel Reading (Liters)', 
                    angle: -90, 
                    position: 'insideLeft', 
                    style: { 
                      textAnchor: 'middle', 
                      fill: '#374151', 
                      fontSize: '14px', 
                      fontWeight: 'bold' 
                    } 
                  }}
                />
                <Tooltip content={<CustomTooltip />} />
                {activeTab !== 'filled' && (
                  <Legend 
                    verticalAlign="top" 
                    height={36}
                    iconType="rect"
                    wrapperStyle={{ 
                      paddingBottom: '20px',
                      fontSize: '14px',
                      fontWeight: '500'
                    }}
                  />
                )}
                
                {activeTab === 'filled' ? (
                  <Bar 
                    dataKey="totalFuel" 
                    fill="#3b82f6" 
                    radius={[4, 4, 0, 0]}
                    cursor="pointer"
                    onClick={handleBarClick}
                    name="Total Fuel (L)"
                    isAnimationActive={false}
                  />
                ) : (
                  <>
                    <Bar 
                      dataKey="fdmsReading" 
                      fill="#3b82f6" 
                      radius={[2, 2, 0, 0]}
                      cursor="pointer"
                      onClick={handleBarClick}
                      name="FDMS Reading (L)"
                      isAnimationActive={false}
                    />
                    <Bar 
                      dataKey="sensorReading" 
                      fill="#10b981" 
                      radius={[2, 2, 0, 0]}
                      cursor="pointer"
                      onClick={handleBarClick}
                      name="Sensor Reading (L)"
                      isAnimationActive={false}
                    />
                  </>
                )}
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-white text-xs font-bold">ℹ</span>
              </div>
              <div>
                <p className="text-sm font-medium text-blue-900 mb-1">Analytics Insights</p>
                <p className="text-sm text-blue-800">
                  {activeTab === 'filled' ? 
                    'This chart shows total fuel dispensed by vehicle category in descending order. Click on any bar to filter the data table below by that specific vehicle type.' : 
                    'Blue bars represent FDMS (tag-based) readings, green bars show sensor readings in descending order. Hover over bars to see detailed comparison data including average differences. Click to filter the table below.'
                  }
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 space-y-4 lg:space-y-0">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder={`Search ${activeTab}...`}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full lg:w-64"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Vehicle Category:</span>
            <select 
              value={selectedVehicleCategory}
              onChange={(e) => handleVehicleCategoryChange(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Categories</option>
              {vehicleCategories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          
          {activeTab === 'incidents' && (
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-700">Severity:</span>
              <select 
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Severities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          )}
          
          {showAllIncidents && (
            <div className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
              Showing All {activeTab === 'filled' ? 'Transactions' : activeTab === 'comparison' ? 'Comparisons' : 'Incidents'}
            </div>
          )}
          
          {(selectedVehicleType !== 'all' || selectedVehicleCategory !== 'all') && (
            <div className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
              Filtered by: {selectedVehicleType !== 'all' ? selectedVehicleType : selectedVehicleCategory}
            </div>
          )}
        </div>

        <div className="flex items-center space-x-3">
          <button 
            onClick={handleViewAll}
            className="flex items-center space-x-1 px-4 py-2 text-blue-600 hover:text-blue-800 text-sm font-medium bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span>View All ({allFilteredItems.length})</span>
          </button>
          
          {/* Export Button with Format Options */}
          <div className="relative">
            <button 
              onClick={() => setShowExportOptions(!showExportOptions)}
              disabled={allFilteredItems.length === 0}
              className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm font-medium"
            >
              <Download className="w-4 h-4" />
              <span>Export ({Math.min(allFilteredItems.length, recordsPerPage)})</span>
              <ChevronDown className="w-4 h-4" />
            </button>
            
            {showExportOptions && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
                <div className="p-2">
                  <p className="text-sm font-medium text-gray-700 mb-2">Select Format:</p>
                  <div className="space-y-1">
                    {[
                      { value: 'csv', label: 'CSV File (.csv)', icon: '📄' },
                      { value: 'excel', label: 'Excel File (.xls)', icon: '📊' },
                      { value: 'json', label: 'JSON File (.json)', icon: '🔧' }
                    ].map(format => (
                      <button
                        key={format.value}
                        onClick={() => {
                          setExportFormat(format.value);
                          exportData();
                        }}
                        className="w-full text-left px-3 py-2 text-sm hover:bg-gray-100 rounded flex items-center space-x-2"
                      >
                        <span>{format.icon}</span>
                        <span>{format.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Pagination Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-700">Records per page:</span>
          <select
            value={recordsPerPage}
            onChange={(e) => setRecordsPerPage(Number(e.target.value))}
            className="px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </div>
        
        {totalPages > 1 && (
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 flex items-center space-x-1"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>
            
            <div className="flex items-center space-x-1">
              {[...Array(totalPages)].map((_, index) => {
                const page = index + 1;
                if (
                  page === 1 ||
                  page === totalPages ||
                  (page >= currentPage - 1 && page <= currentPage + 1)
                ) {
                  return (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`px-3 py-1 text-sm rounded ${
                        currentPage === page
                          ? 'bg-blue-500 text-white'
                          : 'border border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {page}
                    </button>
                  );
                } else if (
                  page === currentPage - 2 ||
                  page === currentPage + 2
                ) {
                  return <span key={page} className="px-2 text-sm text-gray-500">...</span>;
                }
                return null;
              })}
            </div>
            
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 flex items-center space-x-1"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Data Table */}
      <div id="data-table" className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        {currentItems.length === 0 ? (
          <div className="p-12 text-center">
            <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Found</h3>
            <p className="text-sm text-gray-500">No {activeTab} match your current filter criteria. Try adjusting your filters or clearing them to see more results.</p>
            <button 
              onClick={handleViewAll}
              className="mt-4 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-full">
              <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('serialNumber')}
                      className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                    >
                      <span>S.No</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('vehicleNumber')}
                      className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                    >
                      <span>Vehicle Number</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('vehicleCategory')}
                      className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                    >
                      <span>Vehicle Category</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  {activeTab === 'filled' ? (
                    <>
                      <th className="px-6 py-4 text-left">
                        <button 
                          onClick={() => handleSort('issuedQty')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span>Issued Qty (L)</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button 
                          onClick={() => handleSort('location')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span>Location</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button 
                          onClick={() => handleSort('timestamp')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span>Timestamp</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                    </>
                  ) : activeTab === 'comparison' ? (
                    <>
                      <th className="px-6 py-4 text-left">
                        <button 
                          onClick={() => handleSort('fdmsReading')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span>FDMS Reading (L)</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button 
                          onClick={() => handleSort('sensorReading')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span>Sensor Reading (L)</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button 
                          onClick={() => handleSort('percentDiff')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span>Difference (%)</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                    </>
                  ) : (
                    <>
                      <th className="px-6 py-4 text-left">
                        <button 
                          onClick={() => handleSort('sensorReading')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span>Sensor Reading (L)</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button 
                          onClick={() => handleSort('location')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span>Location</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button 
                          onClick={() => handleSort('timestamp')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span>Date Time</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                    </>
                  )}
                  {activeTab !== 'comparison' && (
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Action</th>
                  )}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {currentItems.map((item, index) => (
                  <React.Fragment key={`${item.id}-${activeTab}`}>
                    <tr className="hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-25 transition-all duration-200">
                      <td className="px-6 py-5 whitespace-nowrap">
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center border-2 shadow-sm ${
                            activeTab === 'filled' ? 'text-green-600 bg-green-50 border-green-200' : 
                            activeTab === 'comparison' ? 'text-blue-600 bg-blue-50 border-blue-200' :
                            getSeverityColor(item.severity)
                          }`}>
                            {activeTab === 'filled' ? <Fuel className="w-4 h-4 text-green-500" /> : 
                             activeTab === 'comparison' ? <BarChart3 className="w-4 h-4 text-blue-500" /> :
                             getSeverityIcon(item.severity)}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-900">{item.serialNumber}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <p className="text-sm font-semibold text-gray-900">{item.vehicleNumber}</p>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <p className="text-sm font-semibold text-gray-900">{item.vehicleCategory}</p>
                      </td>
                      {activeTab === 'filled' ? (
                        <>
                          <td className="px-6 py-5 whitespace-nowrap">
                            <div className="bg-blue-50 rounded-lg p-3 border border-blue-100">
                              <p className="text-sm font-bold text-blue-700">{item.issuedQty}L</p>
                            </div>
                          </td>
                          <td className="px-6 py-5 whitespace-nowrap">
                            <button 
                              onClick={() => openGoogleMaps(item.location)}
                              className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 text-sm font-medium group"
                            >
                              <MapPin className="w-4 h-4 group-hover:animate-bounce" />
                              <span>{item.location}</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          </td>
                          <td className="px-6 py-5 whitespace-nowrap">
                            <div className="flex items-center space-x-2 text-sm text-gray-900">
                              <Clock className="w-4 h-4 text-gray-500" />
                              <span className="font-medium">{formatTimestamp(item.timestamp)}</span>
                            </div>
                          </td>
                        </>
                      ) : activeTab === 'comparison' ? (
                        <>
                          <td className="px-6 py-5 whitespace-nowrap">
                            <div className="bg-blue-50 rounded-lg p-3 border border-blue-100">
                              <p className="text-sm font-bold text-blue-700">{item.fdmsReading}L</p>
                            </div>
                          </td>
                          <td className="px-6 py-5 whitespace-nowrap">
                            <div className="bg-green-50 rounded-lg p-3 border border-green-100">
                              <p className="text-sm font-bold text-green-700">{item.sensorReading}L</p>
                            </div>
                          </td>
                          <td className="px-6 py-5 whitespace-nowrap">
                            <div className={`rounded-lg p-3 border ${
                              item.percentDiff > 15 ? 'bg-red-50 border-red-100' : 
                              item.percentDiff > 10 ? 'bg-yellow-50 border-yellow-100' : 
                              'bg-green-50 border-green-100'
                            }`}>
                              <p className={`text-sm font-bold ${
                                item.percentDiff > 15 ? 'text-red-700' : 
                                item.percentDiff > 10 ? 'text-yellow-700' : 
                                'text-green-700'
                              }`}>{item.percentDiff}%</p>
                            </div>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-6 py-5 whitespace-nowrap">
                            <div className="bg-green-50 rounded-lg p-3 border border-green-100">
                              <p className="text-sm font-bold text-green-700">{item.sensorReading}L</p>
                            </div>
                          </td>
                          <td className="px-6 py-5 whitespace-nowrap">
                            <button 
                              onClick={() => openGoogleMaps(item.location)}
                              className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 text-sm font-medium group"
                            >
                              <MapPin className="w-4 h-4 group-hover:animate-bounce" />
                              <span>{item.location}</span>
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          </td>
                          <td className="px-6 py-5 whitespace-nowrap">
                            <div className="flex items-center space-x-2 text-sm text-gray-900">
                              <Clock className="w-4 h-4 text-gray-500" />
                              <span className="font-medium">{formatTimestamp(item.timestamp)}</span>
                            </div>
                          </td>
                        </>
                      )}
                      {activeTab !== 'comparison' && (
                        <td className="px-6 py-5 whitespace-nowrap text-right">
                          {activeTab === 'incidents' && item.status === 'pending_review' ? (
                            <button
                              onClick={() => toggleIncidentExpand(item.id)}
                              className="px-3 py-1 bg-orange-500 hover:bg-orange-600 text-white text-xs font-medium rounded-lg transition-colors"
                            >
                              Resolve
                            </button>
                          ) : activeTab === 'incidents' && item.status === 'resolved' ? (
                            <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-lg">
                              Resolved
                            </span>
                          ) : (
                            <button 
                              onClick={() => toggleIncidentExpand(item.id)}
                              className="text-gray-500 hover:text-gray-700 transition-colors"
                            >
                              {expandedIncident === item.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                    {expandedIncident === item.id && activeTab !== 'comparison' && (
                      <tr className="bg-gray-50">
                        <td colSpan={activeTab === 'filled' ? "7" : "7"} className="px-6 py-6">
                          <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                <h4 className="text-sm font-bold text-gray-800 mb-4">
                                  {activeTab === 'filled' ? 'Transaction Details' : 'Incident Details'}
                                </h4>
                                <div className="space-y-3">
                                  {activeTab === 'filled' ? (
                                    <>
                                      <div className="flex">
                                        <span className="text-sm font-medium text-gray-600 w-32">Transaction ID:</span>
                                        <span className="text-sm text-gray-800">{item.transactionId}</span>
                                      </div>
                                      <div className="flex">
                                        <span className="text-sm font-medium text-gray-600 w-32">Tag ID:</span>
                                        <span className="text-sm text-gray-800">{item.tagId}</span>
                                      </div>
                                      <div className="flex">
                                        <span className="text-sm font-medium text-gray-600 w-32">Operator ID:</span>
                                        <span className="text-sm text-gray-800">{item.operatorId}</span>
                                      </div>
                                      <div className="flex">
                                        <span className="text-sm font-medium text-gray-600 w-32">Status:</span>
                                        <span className="text-sm font-semibold text-green-600 capitalize">
                                          {item.status}
                                        </span>
                                      </div>
                                    </>
                                  ) : (
                                    <>
                                      <div className="flex">
                                        <span className="text-sm font-medium text-gray-600 w-32">Alert Type:</span>
                                        <span className="text-sm text-gray-800">{item.alertType}</span>
                                      </div>
                                      <div className="flex">
                                        <span className="text-sm font-medium text-gray-600 w-32">FDMS Reading:</span>
                                        <span className="text-sm text-gray-800">{item.fdmsReading}L</span>
                                      </div>
                                      <div className="flex">
                                        <span className="text-sm font-medium text-gray-600 w-32">Difference:</span>
                                        <span className="text-sm text-gray-800">{item.difference}L ({item.percentDiff}%)</span>
                                      </div>
                                      <div className="flex">
                                        <span className="text-sm font-medium text-gray-600 w-32">Severity:</span>
                                        <span className={`text-sm font-semibold capitalize ${getSeverityColor(item.severity).split(' ')[0]}`}>
                                          {item.severity}
                                        </span>
                                      </div>
                                    </>
                                  )}
                                </div>
                              </div>
                              <div>
                                {activeTab === 'incidents' && (
                                  <>
                                    <h4 className="text-sm font-bold text-gray-800 mb-4">Status & Actions</h4>
                                    <div className="space-y-3">
                                      {item.status === 'resolved' ? (
                                        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                          <div className="flex items-start">
                                            <span className="text-sm font-medium text-green-600 w-24">Resolution:</span>
                                            <span className="text-sm text-green-800 font-medium">{item.comments}</span>
                                          </div>
                                        </div>
                                      ) : (
                                        <div className="space-y-4">
                                          <div>
                                            <label className="text-sm font-medium text-gray-600 block mb-2">Resolution Comments:</label>
                                            <textarea
                                              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                                              rows="3"
                                              placeholder="Enter resolution details (e.g., sensor calibration issue, road conditions, etc.)"
                                              value={commentTexts[item.id] || ''}
                                              onChange={(e) => handleCommentChange(item.id, e.target.value)}
                                            />
                                            <p className="text-xs text-gray-500 mt-1">Explain the cause of discrepancy and action taken.</p>
                                          </div>
                                          <button
                                            onClick={() => handleIncidentResolve(item.id)}
                                            className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-all duration-200 flex items-center space-x-2 shadow-md hover:shadow-lg"
                                          >
                                            <Check className="w-4 h-4" />
                                            <span>Resolve Incident</span>
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination Info */}
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-gray-700">
            Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
            <span className="font-medium">{Math.min(endIndex, allFilteredItems.length)}</span> of{' '}
            <span className="font-medium">{allFilteredItems.length}</span> results
          </p>
          <p className="text-sm text-gray-500">
            Page {currentPage} of {totalPages}
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-200 flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-2 lg:space-y-0">
        <p className="text-xs text-gray-500">
          Showing <span className="font-semibold">{currentItems.length}</span> of <span className="font-semibold">
            {activeTab === 'filled' ? data.filled.transactions.length : 
             activeTab === 'comparison' ? data.comparison.comparisonData.length : 
             data.incidents.incidents.length}
          </span> {activeTab === 'filled' ? 'fuel transactions' : activeTab === 'comparison' ? 'comparisons' : 'incidents'}
          {showAllIncidents && <span className="ml-2 text-blue-600 font-medium">(All {activeTab} displayed)</span>}
          • Last updated: {new Date().toLocaleString()}
        </p>
        <div className="flex items-center space-x-4 text-xs text-gray-500">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Real-time monitoring active</span>
          </div>
          <span>•</span>
          <span>Fuel Dispensing Management System</span>
        </div>
      </div>

      {/* Click outside to close export options */}
      {showExportOptions && (
        <div 
          className="fixed inset-0 z-0" 
          onClick={() => setShowExportOptions(false)}
        ></div>
      )}
    </div>
  );
};

export default FuelIssue;