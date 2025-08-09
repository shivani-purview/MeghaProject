import React, { useState, useEffect } from 'react';
import { Shield, AlertTriangle, MapPin, Clock, TrendingUp, Download, Eye, Filter, ChevronDown, ChevronUp, Check, X, FileText, Search, ExternalLink, ArrowUpDown, Calendar } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Theft = () => {
  const [activeTab, setActiveTab] = useState('incidents');
  const [selectedPeriod, setSelectedPeriod] = useState('7days');
  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [expandedIncident, setExpandedIncident] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVehicleType, setSelectedVehicleType] = useState('all');
  const [selectedVehicleCategory, setSelectedVehicleCategory] = useState('all');
  const [sortField, setSortField] = useState('');
  const [sortDirection, setSortDirection] = useState('asc');
  const [commentTexts, setCommentTexts] = useState({});
  const [actionTexts, setActionTexts] = useState({});
  const [showAllIncidents, setShowAllIncidents] = useState(false);
  const [showCustomCalendar, setShowCustomCalendar] = useState(false);
  const [customDateRange, setCustomDateRange] = useState({
    from: '',
    to: ''
  });
  const [isDateFilterApplied, setIsDateFilterApplied] = useState(false);
  const [exportFormat, setExportFormat] = useState('csv');
  const [showExportOptions, setShowExportOptions] = useState(false);

  // Generate more comprehensive dummy data with matching counts
  const generateDummyData = () => {
    const vehicleTypes = ['Loader', 'Tipper', 'Crane', 'Bulldozer', 'Grader', 'Excavator'];
    const severityLevels = ['critical', 'high', 'medium', 'low'];
    const locations = [
      '12.9716, 77.5946',
      '13.0827, 80.2707',
      '19.0760, 72.8777',
      '22.5726, 88.3639',
      '28.7041, 77.1025'
    ];

    // Generate confirmed theft incidents (47 total)
    const theftIncidents = [];
    for (let i = 1; i <= 47; i++) {
      const vehicleType = vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)];
      const severity = severityLevels[Math.floor(Math.random() * severityLevels.length)];
      const fuelAmount = Math.floor(Math.random() * 200) + 50;
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 30));
      
      // Split between action pending and resolved
      const isResolved = i <= 25; // 25 resolved, 22 action pending
      
      theftIncidents.push({
        id: i,
        serialNumber: `TH${String(i).padStart(3, '0')}`,
        vehicleNumber: `KA-${String(Math.floor(Math.random() * 20) + 1).padStart(2, '0')}-${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}-${Math.floor(Math.random() * 9000) + 1000}`,
        vehicleCategory: vehicleType,
        fuelTheft: fuelAmount,
        severity: severity,
        timestamp: date.toISOString(),
        location: locations[Math.floor(Math.random() * locations.length)],
        status: isResolved ? 'resolved' : 'action_pending',
        estimatedValue: fuelAmount * 90,
        alertTriggered: 'Fuel level drop without engine activity',
        evidence: ['fuel_sensor_data', 'gps_tracking'],
        comments: isResolved ? 'Confirmed theft case - investigation completed' : 'Confirmed theft - awaiting action',
        actionTaken: isResolved ? 'Salary deducted, security measures enhanced' : ''
      });
    }

    // Generate incident reports (89 total)
    const incidentReports = [];
    for (let i = 1; i <= 89; i++) {
      const vehicleType = vehicleTypes[Math.floor(Math.random() * vehicleTypes.length)];
      const severity = severityLevels[Math.floor(Math.random() * severityLevels.length)];
      const fuelAmount = Math.floor(Math.random() * 200) + 50;
      const date = new Date();
      date.setDate(date.getDate() - Math.floor(Math.random() * 30));
      
      incidentReports.push({
        id: i,
        serialNumber: `INC${String(i).padStart(3, '0')}`,
        vehicleNumber: `KA-${String(Math.floor(Math.random() * 20) + 1).padStart(2, '0')}-${String.fromCharCode(65 + Math.floor(Math.random() * 26))}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}-${Math.floor(Math.random() * 9000) + 1000}`,
        vehicleCategory: vehicleType,
        fuelTheft: fuelAmount,
        severity: severity,
        timestamp: date.toISOString(),
        location: locations[Math.floor(Math.random() * locations.length)],
        status: 'assigned_to_support',
        estimatedValue: fuelAmount * 90,
        alertTriggered: 'Suspicious activity detected',
        evidence: ['security_camera', 'fuel_sensor_data'],
        comments: '',
        isProcessed: false
      });
    }

    // Calculate accurate totals
    const resolvedCount = theftIncidents.filter(i => i.status === 'resolved').length;
    const actionPendingCount = theftIncidents.filter(i => i.status === 'action_pending').length;
    const pendingReviewCount = incidentReports.filter(i => !i.isProcessed).length;

    return {
      theft: {
        totalIncidents: 47,
        totalLossLiters: theftIncidents.reduce((sum, incident) => sum + incident.fuelTheft, 0),
        totalLossValue: theftIncidents.reduce((sum, incident) => sum + incident.estimatedValue, 0),
        criticalIncidents: theftIncidents.filter(i => i.severity === 'critical').length,
        resolved: resolvedCount,
        actionPending: actionPendingCount,
        incidents: theftIncidents
      },
      incidents: {
        totalIncidents: 89,
        falseAlarms: 42,
        justified: 47,
        pendingReview: pendingReviewCount,
        incidents: incidentReports
      },
      analytics: {
        theftByVehicleType: vehicleTypes.map(type => {
          const typeIncidents = [...theftIncidents, ...incidentReports].filter(i => i.vehicleCategory === type);
          return {
            type,
            incidents: typeIncidents.length,
            vehicles: [...new Set(typeIncidents.map(i => i.vehicleNumber))].slice(0, 3),
            totalFuelTheft: typeIncidents.reduce((sum, i) => sum + i.fuelTheft, 0)
          };
        }).sort((a, b) => b.incidents - a.incidents) // Sort in descending order
      }
    };
  };

  const [data, setData] = useState(generateDummyData());

  // Real-time data simulation
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        setData(prev => {
          const newData = { ...prev };
          if (activeTab === 'incidents' && Math.random() > 0.5) {
            newData.incidents.pendingReview = Math.max(0, newData.incidents.pendingReview + (Math.random() > 0.5 ? 1 : -1));
          }
          return newData;
        });
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [activeTab]);

  useEffect(() => {
    // Update analytics when data changes
    const vehicleTypes = ['Loader', 'Tipper', 'Crane', 'Bulldozer', 'Grader', 'Excavator'];
    const updatedAnalytics = vehicleTypes.map(type => {
      const typeIncidents = [...data.theft.incidents, ...data.incidents.incidents].filter(i => i.vehicleCategory === type);
      return {
        type,
        incidents: typeIncidents.length,
        vehicles: [...new Set(typeIncidents.map(i => i.vehicleNumber))].slice(0, 3),
        totalFuelTheft: typeIncidents.reduce((sum, i) => sum + i.fuelTheft, 0)
      };
    }).sort((a, b) => b.incidents - a.incidents); // Sort in descending order
    
    setData(prev => ({
      ...prev,
      analytics: {
        theftByVehicleType: updatedAnalytics
      }
    }));
  }, [data.theft.incidents, data.incidents.incidents]);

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
      case 'action_pending': return 'text-orange-600 bg-orange-50';
      case 'assigned_to_support': return 'text-yellow-600 bg-yellow-50';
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
    }
  };

  const clearDateFilter = () => {
    setCustomDateRange({ from: '', to: '' });
    setIsDateFilterApplied(false);
    setSelectedPeriod('7days');
  };

  const filterByDateRange = (incidents) => {
    if (selectedPeriod === 'custom' && isDateFilterApplied && customDateRange.from && customDateRange.to) {
      const fromDate = new Date(customDateRange.from);
      const toDate = new Date(customDateRange.to);
      toDate.setHours(23, 59, 59, 999);
      
      return incidents.filter(incident => {
        const incidentDate = new Date(incident.timestamp);
        return incidentDate >= fromDate && incidentDate <= toDate;
      });
    } else if (selectedPeriod !== 'custom') {
      const now = new Date();
      const daysBack = selectedPeriod === '7days' ? 7 : selectedPeriod === '30days' ? 30 : 90;
      const cutoffDate = new Date(now.getTime() - (daysBack * 24 * 60 * 60 * 1000));
      
      return incidents.filter(incident => {
        const incidentDate = new Date(incident.timestamp);
        return incidentDate >= cutoffDate;
      });
    }
    
    return incidents;
  };

  const filteredAndSortedIncidents = () => {
    let incidents = data[activeTab].incidents;
    
    incidents = filterByDateRange(incidents);
    
    if (!showAllIncidents) {
      if (selectedSeverity !== 'all') {
        incidents = incidents.filter(incident => incident.severity === selectedSeverity);
      }
      if (selectedVehicleType !== 'all') {
        incidents = incidents.filter(incident => incident.vehicleCategory === selectedVehicleType);
      }
      if (selectedVehicleCategory !== 'all') {
        incidents = incidents.filter(incident => incident.vehicleCategory === selectedVehicleCategory);
      }
      if (searchQuery) {
        incidents = incidents.filter(incident => 
          incident.serialNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
          incident.vehicleNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
          incident.vehicleCategory.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }
    }

    if (sortField) {
      incidents.sort((a, b) => {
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

    return incidents;
  };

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
      const tableElement = document.getElementById('incidents-table');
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

  const handleActionChange = (incidentId, action) => {
    setActionTexts(prev => ({
      ...prev,
      [incidentId]: action
    }));
  };

  const handleIncidentAction = (incidentId, action) => {
    const comment = commentTexts[incidentId] || '';
    const incident = data.incidents.incidents.find(i => i.id === incidentId);
    
    if (!incident) {
      console.error('Incident not found:', incidentId);
      return;
    }
    
    if (action === 'confirm_theft') {
      const newTheftIncident = {
        ...incident,
        id: data.theft.incidents.length + 1,
        serialNumber: `TH${String(data.theft.incidents.length + 1).padStart(3, '0')}`,
        status: 'action_pending', // New confirmed theft starts as action pending
        comments: comment || 'Confirmed as actual theft - moved from incident alerts',
        actionTaken: '', // Empty until action is taken
        isProcessed: true
      };
      
      setData(prev => ({
        ...prev,
        theft: {
          ...prev.theft,
          totalIncidents: prev.theft.totalIncidents + 1,
          incidents: [...prev.theft.incidents, newTheftIncident],
          actionPending: prev.theft.actionPending + 1,
          totalLossLiters: prev.theft.totalLossLiters + incident.fuelTheft,
          totalLossValue: prev.theft.totalLossValue + incident.estimatedValue
        },
        incidents: {
          ...prev.incidents,
          incidents: prev.incidents.incidents.filter(i => i.id !== incidentId),
          totalIncidents: prev.incidents.totalIncidents - 1,
          pendingReview: prev.incidents.pendingReview - 1,
          justified: prev.incidents.justified + 1
        }
      }));
      
      setTimeout(() => {
        alert(`Incident ${incident.serialNumber} confirmed as theft and moved to Confirmed Alerts tab`);
        setActiveTab('theft');
        setSelectedVehicleType(incident.vehicleCategory);
        
        setTimeout(() => {
          const chartElement = document.getElementById('analytics-chart');
          if (chartElement) {
            chartElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }, 500);
      }, 100);
      
    } else if (action === 'false_alert') {
      setData(prev => ({
        ...prev,
        incidents: {
          ...prev.incidents,
          incidents: prev.incidents.incidents.map(i => 
            i.id === incidentId 
              ? { 
                  ...i, 
                  status: 'closed', 
                  comments: comment || 'Marked as false alert - no action required', 
                  isProcessed: true 
                }
              : i
          ),
          pendingReview: prev.incidents.pendingReview - 1,
          falseAlarms: prev.incidents.falseAlarms + 1
        }
      }));
      
      setTimeout(() => {
        alert(`Incident ${incident.serialNumber} marked as false alert`);
      }, 100);
    }
    
    setCommentTexts(prev => ({
      ...prev,
      [incidentId]: ''
    }));
    
    setExpandedIncident(null);
  };

  // Handle resolving action pending theft cases
  const handleResolveTheft = (incidentId) => {
    const actionTaken = actionTexts[incidentId] || '';
    
    if (!actionTaken.trim()) {
      alert('Please specify the action taken before resolving.');
      return;
    }
    
    setData(prev => ({
      ...prev,
      theft: {
        ...prev.theft,
        incidents: prev.theft.incidents.map(i => 
          i.id === incidentId 
            ? { 
                ...i, 
                status: 'resolved', 
                actionTaken: actionTaken
              }
            : i
        ),
        resolved: prev.theft.resolved + 1,
        actionPending: prev.theft.actionPending - 1
      }
    }));
    
    setActionTexts(prev => ({
      ...prev,
      [incidentId]: ''
    }));
    
    setExpandedIncident(null);
    alert('Theft case resolved successfully.');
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

  // Enhanced export function with multiple formats
  const exportData = () => {
    const currentIncidents = filteredAndSortedIncidents();
    const recordsToExport = Math.min(currentIncidents.length, 10);
    
    if (currentIncidents.length === 0) {
      alert('No data to export with current filters applied.');
      return;
    }

    const exportData = currentIncidents.slice(0, recordsToExport).map(incident => ({
      'Serial Number': incident.serialNumber,
      'Vehicle Number': incident.vehicleNumber,
      'Vehicle Category': incident.vehicleCategory,
      'Fuel Theft (L)': incident.fuelTheft,
      'Estimated Value (₹)': incident.estimatedValue,
      'Location': incident.location,
      'Timestamp': formatTimestamp(incident.timestamp),
      'Status': incident.status.replace('_', ' '),
      'Severity': incident.severity,
      'Alert Triggered': incident.alertTriggered,
      'Comments': incident.comments || 'N/A',
      'Action Taken': incident.actionTaken || 'N/A'
    }));

    let filterInfo = '';
    if (selectedVehicleCategory !== 'all') filterInfo += `_${selectedVehicleCategory}`;
    if (selectedSeverity !== 'all') filterInfo += `_${selectedSeverity}`;
    if (searchQuery) filterInfo += '_filtered';

    const filename = `fuel_theft_report_${activeTab}${filterInfo}_${recordsToExport}records_${new Date().toISOString().split('T')[0]}`;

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
      // Simple Excel format (HTML table that Excel can read)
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
    else if (exportFormat === 'pdf') {
      // Create a simple PDF-like content (HTML that can be printed as PDF)
      let pdfContent = `
        <html>
          <head>
            <title>Fuel Theft Report</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              h1 { color: #dc2626; text-align: center; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; font-size: 12px; }
              th { background-color: #f3f4f6; font-weight: bold; }
              .summary { background-color: #fef2f2; padding: 10px; border-radius: 5px; margin-bottom: 20px; }
            </style>
          </head>
          <body>
            <h1>Fuel Theft Monitoring Report</h1>
            <div class="summary">
              <strong>Report Generated:</strong> ${new Date().toLocaleString()}<br>
              <strong>Tab:</strong> ${activeTab === 'theft' ? 'Confirmed Alerts' : 'Theft Alerts'}<br>
              <strong>Records Exported:</strong> ${recordsToExport} of ${currentIncidents.length}
            </div>
            <table>
              <tr>
      `;
      
      const headers = Object.keys(exportData[0]);
      headers.forEach(header => {
        pdfContent += `<th>${header}</th>`;
      });
      pdfContent += '</tr>';
      
      exportData.forEach(row => {
        pdfContent += '<tr>';
        headers.forEach(header => {
          pdfContent += `<td>${row[header]}</td>`;
        });
        pdfContent += '</tr>';
      });
      
      pdfContent += '</table></body></html>';

      const blob = new Blob([pdfContent], { type: 'text/html' });
      downloadFile(blob, `${filename}.html`);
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

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-xl">
          <p className="font-semibold text-gray-900 mb-2">{`Vehicle Type: ${label}`}</p>
          <p className="text-sm text-gray-600">{`Total Incidents: ${data.incidents}`}</p>
          <p className="text-sm text-gray-600">{`Total Fuel Theft: ${data.totalFuelTheft}L`}</p>
        
          <div className="mt-2 pt-2 border-t">
            <p className="text-xs text-blue-600 font-medium">Click to filter table by this vehicle type</p>
          </div>
        </div>
      );
    }
    return null;
  };

  const currentIncidents = filteredAndSortedIncidents();
  const vehicleCategories = ['Loader', 'Tipper', 'Crane', 'Bulldozer', 'Grader', 'Excavator'];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 space-y-4 lg:space-y-0">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Own Vehicle Fuel Theft Monitoring</h2>
            <p className="text-sm text-gray-500">
              Real-time monitoring system for company vehicles 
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

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-6">
        <button
          className={`px-4 py-2 text-sm font-medium ${activeTab === 'theft' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500 hover:text-gray-700'}`}
          onClick={() => {
            setActiveTab('theft');
            setSelectedVehicleType('all');
            setSelectedVehicleCategory('all');
            setShowAllIncidents(false);
            handleCardClick('theft');
          }}
        >
          Confirmed Alerts ({data.theft.totalIncidents})
        </button>
        <button
          className={`px-4 py-2 text-sm font-medium ${activeTab === 'incidents' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500 hover:text-gray-700'}`}
          onClick={() => {
            setActiveTab('incidents');
            setSelectedVehicleType('all');
            setSelectedVehicleCategory('all');
            setShowAllIncidents(false);
            handleCardClick('incidents');
          }}
        >
          Theft Alerts ({data.incidents.totalIncidents})
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {activeTab === 'theft' ? (
          <>
            <div 
              onClick={() => handleCardClick('fuelTheft')}
              className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-6 border border-orange-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-600 mb-2">Fuel Theft</p>
                  <p className="text-3xl font-bold text-orange-900">{data.theft.totalLossLiters.toLocaleString()}L</p>
                  <p className="text-xs text-orange-600 mt-2">Click to view chart</p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                  <TrendingUp className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>

            <div 
              onClick={() => handleCardClick('confirmedAlerts')}
              className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-6 border border-red-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-red-600 mb-2">Confirmed Alerts</p>
                  <p className="text-3xl font-bold text-red-900">{data.theft.totalIncidents}</p>
                  <p className="text-xs text-red-600 mt-2 flex items-center">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    Click to view chart
                  </p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Shield className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600 mb-2">Resolved</p>
                  <p className="text-3xl font-bold text-blue-900">{data.theft.resolved}</p>
                  <p className="text-xs text-blue-600 mt-2">{Math.round((data.theft.resolved / data.theft.totalIncidents) * 100)}% resolution rate</p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Check className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-yellow-600 mb-2">Action Pending</p>
                  <p className="text-3xl font-bold text-yellow-900">{data.theft.actionPending}</p>
                  <p className="text-xs text-yellow-600 mt-2">Requires action</p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Clock className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div 
              onClick={() => handleCardClick('theftAlerts')}
              className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 border border-purple-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-purple-600 mb-2">Theft Alerts</p>
                  <p className="text-3xl font-bold text-purple-900">{data.incidents.totalIncidents}</p>
                  <p className="text-xs text-purple-600 mt-2 flex items-center">
                    <AlertTriangle className="w-3 h-3 mr-1" />
                    Click to view chart
                  </p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                  <AlertTriangle className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-blue-600 mb-2">False Alarms</p>
                  <p className="text-3xl font-bold text-blue-900">{data.incidents.falseAlarms}</p>
                  <p className="text-xs text-blue-600 mt-2">{Math.round((data.incidents.falseAlarms / data.incidents.totalIncidents) * 100)}% of total</p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <X className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-teal-50 rounded-xl p-6 border border-green-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-green-600 mb-2">Confirmed</p>
                  <p className="text-3xl font-bold text-green-900">{data.incidents.justified}</p>
                  <p className="text-xs text-green-600 mt-2">{Math.round((data.incidents.justified / data.incidents.totalIncidents) * 100)}% confirmed theft</p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Check className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-yellow-600 mb-2">Pending Review</p>
                  <p className="text-3xl font-bold text-yellow-900">{data.incidents.pendingReview}</p>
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

      {/* Analytics Section - Bar Chart */}
      <div id="analytics-chart" className="mb-8">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-lg">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 lg:mb-0">
              {activeTab === 'theft' ? 'Confirmed Theft' : 'Theft Alerts'} by Vehicle Type (Descending Order)
            </h3>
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
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.analytics.theftByVehicleType}>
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
                  dataKey="incidents" 
                  fill="#ef4444" 
                  radius={[4, 4, 0, 0]}
                  cursor="pointer"
                  onClick={handleBarClick}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600 bg-blue-50 border border-blue-200 rounded-lg p-3">
              💡 <strong>Pro Tip:</strong> Chart is sorted in descending order by incident count. Click on any bar to filter the table below by vehicle type.
            </p>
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
              placeholder="Search incidents..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent w-full lg:w-64"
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
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">All Categories</option>
              {vehicleCategories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-700">Severity:</span>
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
          
          {showAllIncidents && (
            <div className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
              Showing All {activeTab === 'theft' ? 'Theft Cases' : 'Alerts'}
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
            className="flex items-center space-x-1 px-4 py-2 text-red-600 hover:text-red-800 text-sm font-medium bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span>View All ({data[activeTab].incidents.length})</span>
          </button>
          
          {/* Export Button with Format Options */}
          <div className="relative">
            <button 
              onClick={() => setShowExportOptions(!showExportOptions)}
              disabled={currentIncidents.length === 0}
              className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm font-medium"
            >
              <Download className="w-4 h-4" />
              <span>Export ({Math.min(currentIncidents.length, 10)})</span>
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
                      { value: 'json', label: 'JSON File (.json)', icon: '🔧' },
                      { value: 'pdf', label: 'PDF File (.html)', icon: '📋' }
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

      {/* Incidents Table */}
      <div id="incidents-table" className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        {currentIncidents.length === 0 ? (
          <div className="p-12 text-center">
            <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Found</h3>
            <p className="text-sm text-gray-500">No incidents match your current filter criteria. Try adjusting your filters or clearing them to see more results.</p>
            <button 
              onClick={handleViewAll}
              className="mt-4 px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-colors"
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
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('fuelTheft')}
                      className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                    >
                      <span>Fuel Theft (L)</span>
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
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('status')}
                      className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                    >
                      <span>Status</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {currentIncidents.map((incident, index) => (
                  <React.Fragment key={`${incident.id}-${activeTab}`}>
                    <tr className="hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-25 transition-all duration-200">
                      <td className="px-6 py-5 whitespace-nowrap">
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center border-2 shadow-sm ${getSeverityColor(incident.severity)}`}>
                            {getSeverityIcon(incident.severity)}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-900">{incident.serialNumber}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <p className="text-sm font-semibold text-gray-900">{incident.vehicleNumber}</p>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <p className="text-sm font-semibold text-gray-900">{incident.vehicleCategory}</p>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <div className="bg-red-50 rounded-lg p-3 border border-red-100">
                          <p className="text-sm font-bold text-red-700">{incident.fuelTheft}L</p>
                          <p className="text-xs text-red-600 font-medium">₹{incident.estimatedValue.toLocaleString()}</p>
                        </div>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <button 
                          onClick={() => openGoogleMaps(incident.location)}
                          className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 text-sm font-medium group"
                        >
                          <MapPin className="w-4 h-4 group-hover:animate-bounce" />
                          <span>{incident.location}</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <div className="flex items-center space-x-2 text-sm text-gray-900">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span className="font-medium">{formatTimestamp(incident.timestamp)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <div className="space-y-2">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold capitalize shadow-sm ${getStatusColor(incident.status)}`}>
                            {incident.status.replace('_', ' ')}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap text-right">
                        <button 
                          onClick={() => toggleIncidentExpand(incident.id)}
                          className="text-gray-500 hover:text-gray-700 transition-colors"
                        >
                          {expandedIncident === incident.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </button>
                      </td>
                    </tr>
                    {expandedIncident === incident.id && (
                      <tr className="bg-gray-50">
                        <td colSpan="8" className="px-6 py-6">
                          <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div>
                                <h4 className="text-sm font-bold text-gray-800 mb-4">Incident Details</h4>
                                <div className="space-y-3">
                                  <div className="flex">
                                    <span className="text-sm font-medium text-gray-600 w-32">Alert Triggered:</span>
                                    <span className="text-sm text-gray-800">{incident.alertTriggered}</span>
                                  </div>
                                  <div className="flex">
                                    <span className="text-sm font-medium text-gray-600 w-32">Evidence:</span>
                                    <span className="text-sm text-gray-800">{incident.evidence.join(', ')}</span>
                                  </div>
                                  <div className="flex">
                                    <span className="text-sm font-medium text-gray-600 w-32">Severity:</span>
                                    <span className={`text-sm font-semibold capitalize ${getSeverityColor(incident.severity).split(' ')[0]}`}>
                                      {incident.severity}
                                    </span>
                                  </div>
                                  {incident.actionTaken && (
                                    <div className="flex">
                                      <span className="text-sm font-medium text-gray-600 w-32">Action Taken:</span>
                                      <span className="text-sm text-green-800 font-medium">{incident.actionTaken}</span>
                                    </div>
                                  )}
                                </div>
                              </div>
                              <div>
                                <h4 className="text-sm font-bold text-gray-800 mb-4">Status & Actions</h4>
                                <div className="space-y-3">
                                  {activeTab === 'theft' ? (
                                    <div>
                                      <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
                                        <div className="flex items-start">
                                          <span className="text-sm font-medium text-green-600 w-24">Comments:</span>
                                          <span className="text-sm text-green-800 font-medium">{incident.comments}</span>
                                        </div>
                                      </div>
                                      
                                      {incident.status === 'action_pending' && (
                                        <div className="space-y-4">
                                          <div>
                                            <label className="text-sm font-medium text-gray-600 block mb-2">Action Required:</label>
                                            <textarea
                                              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                                              rows="3"
                                              placeholder="Specify the action taken (e.g., salary deducted, warning issued, security enhanced, etc.)"
                                              value={actionTexts[incident.id] || ''}
                                              onChange={(e) => handleActionChange(incident.id, e.target.value)}
                                            />
                                            <p className="text-xs text-gray-500 mt-1">This action will be recorded and the status will change to resolved.</p>
                                          </div>
                                          <button 
                                            onClick={() => handleResolveTheft(incident.id)}
                                            className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white text-sm font-medium rounded-lg transition-all duration-200 flex items-center space-x-2 shadow-md hover:shadow-lg"
                                          >
                                            <Check className="w-4 h-4" />
                                            <span>Resolve Case</span>
                                          </button>
                                        </div>
                                      )}
                                    </div>
                                  ) : (
                                    <div className="space-y-4">
                                      <div>
                                        <label className="text-sm font-medium text-gray-600 block mb-2">Investigation Comments:</label>
                                        <textarea
                                          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                                          rows="3"
                                          placeholder="Enter your investigation findings and comments here..."
                                          value={commentTexts[incident.id] || ''}
                                          onChange={(e) => handleCommentChange(incident.id, e.target.value)}
                                        />
                                        <p className="text-xs text-gray-500 mt-1">This comment will be saved with your decision.</p>
                                      </div>
                                      {!incident.isProcessed && incident.status === 'assigned_to_support' && (
                                        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                          <p className="text-sm font-medium text-yellow-800 mb-3">
                                            This alert requires your review. Please investigate and take action:
                                          </p>
                                          <div className="flex space-x-3">
                                            <button 
                                              onClick={() => handleIncidentAction(incident.id, 'confirm_theft')}
                                              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-all duration-200 flex items-center space-x-2 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                                            >
                                              <Check className="w-4 h-4" />
                                              <span>Confirm Theft</span>
                                            </button>
                                            <button 
                                              onClick={() => handleIncidentAction(incident.id, 'false_alert')}
                                              className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white text-sm font-medium rounded-lg transition-all duration-200 flex items-center space-x-2 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                                            >
                                              <X className="w-4 h-4" />
                                              <span>False Alert</span>
                                            </button>
                                          </div>
                                        </div>
                                      )}
                                      {incident.isProcessed && (
                                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                          <p className="text-sm text-blue-800 font-medium">
                                            ✓ This incident has been processed and action has been taken.
                                          </p>
                                        </div>
                                      )}
                                    </div>
                                  )}
                                </div>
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

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-200 flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-2 lg:space-y-0">
        <p className="text-xs text-gray-500">
          Showing <span className="font-semibold">{currentIncidents.length}</span> of <span className="font-semibold">{data[activeTab].incidents.length}</span> {activeTab === 'theft' ? 'confirmed theft cases' : 'theft alerts'}
          {showAllIncidents && <span className="ml-2 text-blue-600 font-medium">(All {activeTab === 'theft' ? 'cases' : 'alerts'} displayed)</span>}
          • Last updated: {new Date().toLocaleString()}
        </p>
        <div className="flex items-center space-x-4 text-xs text-gray-500">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Real-time monitoring active</span>
          </div>
          <span>•</span>
          <span>Professional Security System</span>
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

export default Theft;
