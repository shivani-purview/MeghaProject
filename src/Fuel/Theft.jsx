import React, { useState, useEffect } from 'react';
import { Shield, AlertTriangle, MapPin, Clock, TrendingUp, Download, Eye, Filter, ChevronDown, ChevronUp, Check, X, FileText, Search, ExternalLink, ArrowUpDown, Calendar, DollarSign, ChevronLeft, ChevronRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getFuelTheft, getFuelTheftByVehicleType, exportFuelTheftData } from '../Api/FuelApi';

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
  const [showAllIncidents, setShowAllIncidents] = useState(false);
  const [showCustomCalendar, setShowCustomCalendar] = useState(false);
  const [customDateRange, setCustomDateRange] = useState({
    from: '',
    to: ''
  });
  const [isDateFilterApplied, setIsDateFilterApplied] = useState(false);
  const [ownedOrHired, setOwnedOrHired] = useState('Both');

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);

  // Fuel cost input state
  const [fuelCostPerLiter, setFuelCostPerLiter] = useState(90);

  // Backend data states
  const [backendTheftData, setBackendTheftData] = useState([]);
  const [alertsData, setAlertsData] = useState([]);
  const [confirmedData, setConfirmedData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const getGoogleMapsUrl = (location) => {
    if (!location || location === 'N/A' || location === null) return null;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
  };
  
  // Date range display
  const [currentDateRange, setCurrentDateRange] = useState({ from: '', to: '' });
  
  // Comment and action states
  const [commentTexts, setCommentTexts] = useState({});
  const [actionTexts, setActionTexts] = useState({});

  // Export states
    const [showExportModal, setShowExportModal] = useState(false);
    const [selectedExportFormat, setSelectedExportFormat] = useState('csv');
    const [isExporting, setIsExporting] = useState(false);


  // Calculate date range based on selected period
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

  // Fetch fuel theft data from backend
  const fetchTheftData = async () => {
    setLoading(true);
    setError('');
    
    try {
      const { fromDate, toDate } = getDateRange();
      
      // Update current date range for display
      setCurrentDateRange({ from: fromDate, to: toDate });
      
      console.log('Fetching theft data for:', { 
        fromDate, 
        toDate,
        ownedOrHired
      });

      const theftResponse = await getFuelTheft(fromDate, toDate, ownedOrHired);
      
      console.log('Theft response:', theftResponse);
      
      // Clear existing data and set new data to prevent duplicates
      setBackendTheftData(Array.isArray(theftResponse) ? theftResponse : []);
      setAlertsData([]); // Clear alerts to prevent duplicates
      
    } catch (error) {
      console.error('Detailed error fetching theft data:', error);
      setError(error.message || 'Failed to fetch fuel theft data. Please check the dates and try again.');
      setBackendTheftData([]);
      setAlertsData([]);
    } finally {
      setLoading(false);
    }
  };

  // Load data on component mount and when filters change
  useEffect(() => {
    fetchTheftData();
  }, [selectedPeriod, isDateFilterApplied, ownedOrHired]);

  // Initialize alerts data from backend - FIXED to prevent duplicates
  useEffect(() => {
  if (backendTheftData.length > 0) {
    const newAlerts = backendTheftData.map((item, index) => ({
      id: `alert-${item.sno || index + 1}-${Date.now()}`,
      serialNumber: `AL${String(item.sno || index + 1).padStart(3, '0')}`,
      vehicleNumber: item.vehicleName || 'N/A',
      vehicleCategory: item.vehicleCategory || 'N/A',
      vehicleType: item.vehicleType || 'N/A',
      fuelTheft: parseInt(item.fuelStolen) || 0,
      fuelType: item.fuelType || 'N/A',
      // ✅ Fixed: Use fuelTheftDate instead of theftDate
      theftDate: item.fuelTheftDate || item.theftDate || 'NA',
      status: 'pending_review',
      severity: 'medium',
      // ✅ Fixed: Use fuelTheftDate for timestamp too
      timestamp: item.fuelTheftDate || item.theftDate || 'NA',
      // ✅ Fixed: Use fuelTheftLocation instead of location
      location: item.fuelTheftLocation === null ? 'N/A' : (item.fuelTheftLocation || 'N/A'),
      estimatedValue: (parseInt(item.fuelStolen) || 0) * fuelCostPerLiter,
      alertTriggered: 'Fuel theft detected by system',
      evidence: ['fuel_sensor_data'],
      comments: '',
      isProcessed: false,
      reviewedBy: '',
      reviewDate: '',
      originalBackendData: item
    }));
    
    setAlertsData(newAlerts);
  }
}, [backendTheftData, fuelCostPerLiter]);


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
  }, [fuelCostPerLiter]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    selectedSeverity,
    selectedVehicleType,
    selectedVehicleCategory,
    searchQuery,
    showAllIncidents,
    recordsPerPage,
    activeTab,
    selectedPeriod,
    isDateFilterApplied,
    ownedOrHired,
  ]);

  // Generate chart data ONLY from confirmed thefts
  const generateChartData = () => {
    if (confirmedData.length === 0) {
      return [];
    }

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
      vehicleTypeGroups[vehicleType].totalFuelTheft += theft.fuelTheft;
      vehicleTypeGroups[vehicleType].vehicles.add(theft.vehicleNumber);
    });

    return Object.values(vehicleTypeGroups)
      .map(group => ({
        ...group,
        vehicles: Array.from(group.vehicles).slice(0, 3)
      }))
      .sort((a, b) => b.totalFuelTheft - a.totalFuelTheft);
  };

  // Handle comment changes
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

  // Handle marking alert as confirmed theft
  const handleMarkAsTheft = (alertId) => {
    const comment = commentTexts[alertId] || '';
    const alert = alertsData.find(a => a.id === alertId);
    
    if (!alert) {
      console.error('Alert not found:', alertId);
      return;
    }

    if (!comment.trim()) {
      alert('Please provide a comment before marking as theft.');
      return;
    }
    
    const confirmedTheft = {
      ...alert,
      id: `theft-${Date.now()}`, // New unique ID for confirmed theft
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
    setAlertsData(prev => prev.filter(a => a.id !== alertId));
    
    setCommentTexts(prev => ({
      ...prev,
      [alertId]: ''
    }));
    
    setExpandedIncident(null);
    alert(`Alert ${alert.serialNumber} has been confirmed as theft and moved to Confirmed Alerts tab.`);
  };

  // Handle marking alert as false alert
  const handleMarkAsFalseAlert = (alertId) => {
    const comment = commentTexts[alertId] || '';
    const alert = alertsData.find(a => a.id === alertId);
    
    if (!alert) {
      console.error('Alert not found:', alertId);
      return;
    }

    if (!comment.trim()) {
      alert('Please provide a comment before marking as false alert.');
      return;
    }
    
    setAlertsData(prev => prev.map(a => 
      a.id === alertId 
        ? { 
            ...a, 
            status: 'false_alert', 
            comments: comment,
            isProcessed: true,
            reviewedBy: localStorage.getItem('userName') || 'Admin',
            reviewDate: new Date().toISOString()
          }
        : a
    ));
    
    setCommentTexts(prev => ({
      ...prev,
      [alertId]: ''
    }));
    
    setExpandedIncident(null);
    alert(`Alert ${alert.serialNumber} has been marked as false alert.`);
  };

  // Handle resolving confirmed theft
  const handleResolveTheft = (theftId) => {
    const actionTaken = actionTexts[theftId] || '';
    
    if (!actionTaken.trim()) {
      alert('Please specify the action taken before resolving.');
      return;
    }
    
    setConfirmedData(prev => prev.map(theft => 
      theft.id === theftId 
        ? { 
            ...theft, 
            status: 'resolved', 
            actionTaken: actionTaken
          }
        : theft
    ));
    
    setActionTexts(prev => ({
      ...prev,
      [theftId]: ''
    }));
    
    setExpandedIncident(null);
    alert('Theft case resolved successfully.');
  };

  // Calculate summary statistics
  const calculateSummaryStats = () => {
    const totalAlerts = alertsData.length;
    const pendingReview = alertsData.filter(a => a.status === 'pending_review').length;
    const falseAlerts = alertsData.filter(a => a.status === 'false_alert').length;
    
    const totalConfirmed = confirmedData.length;
    const resolved = confirmedData.filter(t => t.status === 'resolved').length;
    const actionPending = confirmedData.filter(t => t.status === 'action_pending').length;
    
    const totalLossLiters = confirmedData.reduce((sum, theft) => sum + theft.fuelTheft, 0);
    const totalLossValue = confirmedData.reduce((sum, theft) => sum + theft.estimatedValue, 0);

    return {
      totalAlerts,
      pendingReview,
      falseAlerts,
      confirmedFromAlerts: totalConfirmed,
      totalConfirmed,
      resolved,
      actionPending,
      totalLossLiters,
      totalLossValue,
      allIncidents: [...alertsData, ...confirmedData]
    };
  };

  // Get current incidents based on active tab and filters
  const getCurrentIncidents = () => {
    if (loading) return [];
    
    let incidents = activeTab === 'incidents' ? alertsData : confirmedData;
    
    // Apply UI filters only (not date range - that's handled by API)
    if (!showAllIncidents) {
      if (selectedSeverity !== 'all') {
        incidents = incidents.filter(incident => incident.severity === selectedSeverity);
      }
      if (selectedVehicleType !== 'all') {
        incidents = incidents.filter(incident => 
          incident.vehicleCategory.toLowerCase().includes(selectedVehicleType.toLowerCase())
        );
      }
      if (selectedVehicleCategory !== 'all') {
        incidents = incidents.filter(incident => 
          incident.vehicleCategory.toLowerCase().includes(selectedVehicleCategory.toLowerCase())
        );
      }
      if (searchQuery) {
        incidents = incidents.filter(incident => 
          incident.serialNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
          incident.vehicleNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
          incident.vehicleCategory.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }
    }

    // Apply sorting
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

  // Pagination logic
  const allFilteredIncidents = getCurrentIncidents();
  const totalPages = Math.ceil(allFilteredIncidents.length / recordsPerPage);
  const startIndex = (currentPage - 1) * recordsPerPage;
  const endIndex = startIndex + recordsPerPage;
  const pageIncidents = allFilteredIncidents.slice(startIndex, endIndex);

  // Handle export functionality
  // Export helper functions
    const downloadFile = (blob, filename) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      };

      const exportToCSV = (data, filename) => {
        const headers = [
          'Serial No', 'Vehicle Name', 'Vehicle Category', 'Vehicle Type',
          'Fuel Lost (L)', 'Fuel Type', 'Detection Date', 'Location', 'Status',
          'Estimated Value (₹)', 'Comments', 'Action Taken', 'Reviewed By', 'Review Date'
        ];

        const csvData = data.map(item => [
          item.serialNumber, item.vehicleNumber, item.vehicleCategory, item.vehicleType,
          item.fuelTheft, item.fuelType, item.theftDate, item.location,
          item.status.replace('_', ' '), item.estimatedValue, item.comments || 'N/A',
          item.actionTaken || 'N/A', item.reviewedBy || 'N/A',
          item.reviewDate ? new Date(item.reviewDate).toLocaleDateString() : 'N/A'
        ]);

        const csvContent = [headers, ...csvData]
          .map(row => row.map(field => `"${field}"`).join(','))
          .join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        downloadFile(blob, filename);
      };

      const exportToHTML = (data, filename) => {
        const tableRows = data.map(item => `
          <tr>
            <td>${item.serialNumber}</td>
            <td>${item.vehicleNumber}</td>
            <td>${item.vehicleCategory}</td>
            <td>${item.vehicleType}</td>
            <td>${item.fuelTheft}L</td>
            <td>${item.fuelType}</td>
            <td>${item.theftDate}</td>
            <td>${item.location}</td>
            <td>${item.status.replace('_', ' ')}</td>
            <td>₹${item.estimatedValue.toLocaleString()}</td>
            <td>${item.comments || 'N/A'}</td>
            <td>${item.actionTaken || 'N/A'}</td>
            <td>${item.reviewedBy || 'N/A'}</td>
            <td>${item.reviewDate ? new Date(item.reviewDate).toLocaleDateString() : 'N/A'}</td>
          </tr>`).join('');

        const htmlContent = `
          <!DOCTYPE html>
          <html>
          <head>
            <title>Fuel Theft Report</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              h1 { color: #dc2626; text-align: center; }
              .header-info { background: #f3f4f6; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
              table { width: 100%; border-collapse: collapse; margin-top: 20px; }
              th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
              th { background-color: #dc2626; color: white; }
              tr:nth-child(even) { background-color: #f9f9f9; }
              .summary { background: #ecfdf5; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
            </style>
          </head>
          <body>
            <h1>Vehicle Fuel Theft Report</h1>
            <div class="header-info">
              <p><strong>Report Generated:</strong> ${new Date().toLocaleString()}</p>
              <p><strong>Date Range:</strong> ${formatDate(currentDateRange.from)} to ${formatDate(currentDateRange.to)}</p>
              <p><strong>Total Records:</strong> ${data.length}</p>
              <p><strong>Fuel Cost Rate:</strong> ₹${fuelCostPerLiter}/L</p>
              <p><strong>Category Filter:</strong> ${ownedOrHired}</p>
            </div>
            <div class="summary">
              <h3>Summary Statistics:</h3>
              <p><strong>Total Fuel Lost:</strong> ${data.reduce((sum, item) => sum + item.fuelTheft, 0).toLocaleString()}L</p>
              <p><strong>Total Estimated Value:</strong> ₹${data.reduce((sum, item) => sum + item.estimatedValue, 0).toLocaleString()}</p>
            </div>
            <table>
              <thead>
                <tr>
                  <th>Serial No</th><th>Vehicle Name</th><th>Vehicle Category</th><th>Vehicle Type</th>
                  <th>Fuel Lost (L)</th><th>Fuel Type</th><th>Detection Date</th><th>Location</th>
                  <th>Status</th><th>Estimated Value</th><th>Comments</th><th>Action Taken</th>
                  <th>Reviewed By</th><th>Review Date</th>
                </tr>
              </thead>
              <tbody>
                ${tableRows}
              </tbody>
            </table>
          </body>
          </html>
        `;

        const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8;' });
        downloadFile(blob, filename);
      };

      const exportToXLS = async (data, filename) => {
        try {
          const XLSX = await import('xlsx');
          
          const worksheet_data = [
            ['Vehicle Fuel Theft Report'],
            [`Report Generated: ${new Date().toLocaleString()}`],
            [`Date Range: ${formatDate(currentDateRange.from)} to ${formatDate(currentDateRange.to)}`],
            [`Total Records: ${data.length}`],
            [`Fuel Cost Rate: ₹${fuelCostPerLiter}/L`],
            [],
            ['Summary Statistics:'],
            [`Total Fuel Lost: ${data.reduce((sum, item) => sum + item.fuelTheft, 0).toLocaleString()}L`],
            [`Total Estimated Value: ₹${data.reduce((sum, item) => sum + item.estimatedValue, 0).toLocaleString()}`],
            [],
            ['Serial No', 'Vehicle Name', 'Vehicle Category', 'Vehicle Type', 'Fuel Lost (L)', 
            'Fuel Type', 'Detection Date', 'Location', 'Status', 'Estimated Value (₹)', 
            'Comments', 'Action Taken', 'Reviewed By', 'Review Date'],
            ...data.map(item => [
              item.serialNumber, item.vehicleNumber, item.vehicleCategory, item.vehicleType,
              item.fuelTheft, item.fuelType, item.theftDate, item.location, 
              item.status.replace('_', ' '), item.estimatedValue, item.comments || 'N/A',
              item.actionTaken || 'N/A', item.reviewedBy || 'N/A',
              item.reviewDate ? new Date(item.reviewDate).toLocaleDateString() : 'N/A'
            ])
          ];

          const worksheet = XLSX.utils.aoa_to_sheet(worksheet_data);
          const workbook = XLSX.utils.book_new();
          XLSX.utils.book_append_sheet(workbook, worksheet, 'Fuel Theft Report');
          XLSX.writeFile(workbook, filename);
          
        } catch (error) {
          console.error('XLS export error:', error);
          alert('XLS export failed. Please install: npm install xlsx');
        }
      };

      const handleExport = async () => {
        if (allFilteredIncidents.length === 0) {
          alert('No data available to export.');
          return;
        }

        setIsExporting(true);
        
        try {
          const exportData = allFilteredIncidents;
          const timestamp = new Date().toISOString().split('T')[0];
          const tabName = activeTab === 'incidents' ? 'alerts' : 'confirmed-thefts';
          
          let filename;
          
          switch (selectedExportFormat) {
            case 'csv':
              filename = `fuel-theft-${tabName}-${timestamp}.csv`;
              exportToCSV(exportData, filename);
              break;
            case 'html':
              filename = `fuel-theft-${tabName}-${timestamp}.html`;
              exportToHTML(exportData, filename);
              break;
            case 'xls':
              filename = `fuel-theft-${tabName}-${timestamp}.xlsx`;
              await exportToXLS(exportData, filename);
              break;
            default:
              throw new Error('Invalid export format selected');
          }
          
          alert(`Export completed successfully! File: ${filename}`);
          setShowExportModal(false);
          
        } catch (error) {
          console.error('Export error:', error);
          alert('Export failed: ' + error.message);
        } finally {
          setIsExporting(false);
        }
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

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending_review': return 'text-yellow-600 bg-yellow-50';
      case 'false_alert': return 'text-gray-600 bg-gray-50';
      case 'action_pending': return 'text-orange-600 bg-orange-50';
      case 'resolved': return 'text-green-600 bg-green-50';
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

  const handleViewAll = () => {
    setShowAllIncidents(true);
    setSelectedSeverity('all');
    setSelectedVehicleType('all');
    setSelectedVehicleCategory('all');
    setSearchQuery('');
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

  // Export Modal Component
    const ExportModal = () => (
      <div className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 ${showExportModal ? 'block' : 'hidden'}`}>
        <div className="bg-white rounded-lg p-6 w-96 max-w-md mx-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Data</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Export Format:
              </label>
              <div className="space-y-2">
                {[
                  { value: 'csv', label: 'CSV (Excel Compatible)', icon: '📊' },
                  { value: 'xls', label: 'Excel (.xlsx)', icon: '📈' },
                  { value: 'html', label: 'HTML Report', icon: '🌐' }
                ].map(format => (
                  <label key={format.value} className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="radio"
                      value={format.value}
                      checked={selectedExportFormat === format.value}
                      onChange={(e) => setSelectedExportFormat(e.target.value)}
                      className="text-red-600 focus:ring-red-500"
                    />
                    <span className="text-sm">{format.icon} {format.label}</span>
                  </label>
                ))}
              </div>
            </div>
            
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-700">
                <strong>Records to export:</strong> {allFilteredIncidents.length} {activeTab === 'incidents' ? 'alerts' : 'confirmed thefts'}
              </p>
              <p className="text-xs text-blue-600 mt-1">
                Date Range: {formatDate(currentDateRange.from)} to {formatDate(currentDateRange.to)}
              </p>
            </div>
          </div>
          
          <div className="flex space-x-3 mt-6">
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm font-medium flex items-center justify-center space-x-2"
            >
              {isExporting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Exporting...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Export</span>
                </>
              )}
            </button>
            <button
              onClick={() => setShowExportModal(false)}
              disabled={isExporting}
              className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors text-sm font-medium"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );


  const handleVehicleCategoryChange = (category) => {
    setSelectedVehicleCategory(category);
    if (category === 'all') {
      setSelectedVehicleType('all');
    } else {
      setSelectedVehicleType(category);
    }
    setShowAllIncidents(false);
  };

    // Add this utility function at the top of your component
      // Enhanced UTC to IST conversion function
      const convertUTCToIST = (utcDateStr) => {
        if (!utcDateStr || utcDateStr === 'NA') return 'NA';
        return new Date(utcDateStr + 'Z').toLocaleString('en-IN', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
          timeZone: 'Asia/Kolkata'
        });
      };


      const formatDate = (dateStr) => {
        if (!dateStr || dateStr === 'NA') return 'NA';
        
        try {
          // Handle datetime format with time (UTC conversion needed)
          if (dateStr.includes(' ')) {
            return convertUTCToIST(dateStr);
          }
          // Handle date-only formats
          const date = new Date(dateStr);
          return date.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
          });
        } catch (error) {
          console.error('Date formatting error:', error);
          return dateStr;
        }
      };




  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-xl">
          <p className="font-semibold text-gray-900 mb-2">{`Vehicle Type: ${label}`}</p>
          <p className="text-sm text-gray-600">{`Confirmed Thefts: ${data.incidents}`}</p>
          <p className="text-sm text-gray-600">{`Total Fuel Theft: ${data.totalFuelTheft}L`}</p>
          <p className="text-sm text-gray-600">{`Estimated Value: ₹${(data.totalFuelTheft * fuelCostPerLiter).toLocaleString()}`}</p>
          <div className="mt-2 pt-2 border-t">
            <p className="text-xs text-blue-600 font-medium">Click to filter table by this vehicle type</p>
          </div>
        </div>
      );
    }
    return null;
  };

  const summaryStats = calculateSummaryStats();
  const vehicleCategories = [...new Set(backendTheftData.map(item => item.vehicleCategory).filter(Boolean))];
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
            onClick={fetchTheftData}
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
              className={`px-4 py-2 text-sm font-medium ${activeTab === 'incidents' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => {
                setActiveTab('incidents');
                setSelectedVehicleType('all');
                setSelectedVehicleCategory('all');
                setShowAllIncidents(false);
                handleCardClick('incidents');
              }}
            >
              Theft Alerts ({summaryStats.totalAlerts}) 🚨
            </button>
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
              Confirmed Alerts ({summaryStats.totalConfirmed}) ✅
            </button>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {activeTab === 'incidents' ? (
              <>
                <div 
                  onClick={() => handleCardClick('totalAlerts')}
                  className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 border border-purple-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
                >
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
                      <Clock className="w-7 h-7 text-white" />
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
                      <p className="text-3xl font-bold text-green-900">{summaryStats.confirmedFromAlerts}</p>
                      <p className="text-xs text-green-600 mt-2">Moved to confirmed</p>
                    </div>
                    <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                      <Check className="w-7 h-7 text-white" />
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div 
                  onClick={() => handleCardClick('fuelTheft')}
                  className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-6 border border-orange-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
                >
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

                <div 
                  onClick={() => handleCardClick('confirmedAlerts')}
                  className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-6 border border-red-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-red-600 mb-2">Confirmed Thefts</p>
                      <p className="text-3xl font-bold text-red-900">{summaryStats.totalConfirmed}</p>
                      <p className="text-xs text-red-600 mt-2 flex items-center">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        Manually verified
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
                      <p className="text-3xl font-bold text-blue-900">{summaryStats.resolved}</p>
                      <p className="text-xs text-blue-600 mt-2">{Math.round((summaryStats.resolved / Math.max(summaryStats.totalConfirmed, 1)) * 100)}% resolution rate</p>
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
                      <p className="text-xs text-green-600 mt-2">Confirmed thefts only</p>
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
          {activeTab === 'theft' && (
            <div id="analytics-chart" className="mb-8">
              <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-lg">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 lg:mb-0">
                    Confirmed Fuel Theft by Vehicle Type (Descending Order)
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
                
                {chartData.length === 0 ? (
                  <div className="h-80 flex items-center justify-center">
                    <div className="text-center">
                      <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">No Confirmed Thefts Yet</h3>
                      <p className="text-sm text-gray-500">
                        Chart will appear here once you confirm theft alerts from the "Theft Alerts" tab.
                      </p>
                      <button 
                        onClick={() => setActiveTab('incidents')}
                        className="mt-4 px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-colors"
                      >
                        Go to Theft Alerts
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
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
                          cursor="pointer"
                          onClick={handleBarClick}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
                
                <div className="mt-4 text-center">
                  <p className="text-sm text-gray-600 bg-blue-50 border border-blue-200 rounded-lg p-3">
                    💡 <strong>Pro Tip:</strong> Chart shows only manually confirmed thefts (not system alerts). 
                    Values calculated at ₹{fuelCostPerLiter} per liter. Click bars to filter the table below.
                  </p>
                </div>
              </div>
            </div>
          )}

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
                <span>View All ({activeTab === 'incidents' ? alertsData.length : confirmedData.length})</span>
              </button>
              
              <button 
                onClick={() => setShowExportModal(true)}  // ✅ NEW - opens modal
                disabled={loading || allFilteredIncidents.length === 0}
                className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm font-medium"
              >
                <Download className="w-4 h-4" />
                <span>Export ({Math.min(allFilteredIncidents.length, 1000)})</span>
              </button>

            </div>
          </div>

          {/* Pagination Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-700">Records per page:</span>
              <select
                value={recordsPerPage}
                onChange={(e) => setRecordsPerPage(Number(e.target.value))}
                className="px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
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
                              ? 'bg-red-500 text-white'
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

          {/* Incidents Table */}
          <div id="incidents-table" className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            {pageIncidents.length === 0 ? (
              <div className="p-12 text-center">
                <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Found</h3>
                <p className="text-sm text-gray-500">
                  {activeTab === 'incidents' 
                    ? 'No theft alerts found for the selected date range. Try adjusting your date filters.'
                    : 'No confirmed theft cases found. Cases will appear here after being reviewed and confirmed from alerts.'
                  }
                </p>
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
                          <span>Vehicle Name</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button 
                          onClick={() => handleSort('vehicleNumber')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Vehicle Category</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button 
                          onClick={() => handleSort('vehicleNumber')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Vehicle Type</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                    
                      <th className="px-6 py-4 text-left">
                        <button 
                          onClick={() => handleSort('fuelTheft')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span>Fuel Lost (L)</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button 
                          onClick={() => handleSort('fuelTheft')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Fuel Type</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button 
                          onClick={() => handleSort('fuelTheft')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Detection Date</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button 
                          onClick={() => handleSort('fuelTheft')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Location</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button 
                          onClick={() => handleSort('fuelTheft')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Location</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {pageIncidents.map((incident, index) => (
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
                            <p className="text-sm font-semibold text-gray-900">{incident.vehicleType}</p>
                          </td>
                          <td className="px-6 py-5 whitespace-nowrap">
                            <div className="bg-red-50 rounded-lg p-3 border border-red-100">
                              <p className="text-sm font-bold text-red-700">{incident.fuelTheft}L</p>
                              <p className="text-xs text-red-600 font-medium">₹{incident.estimatedValue.toLocaleString()}</p>
                              <p className="text-xs text-gray-500">@ ₹{fuelCostPerLiter}/L</p>
                            </div>
                          </td>
                          <td className="px-6 py-5 whitespace-nowrap">
                            <p className="text-sm font-semibold text-gray-900">{incident.fuelType}</p>
                          </td>
                          <td className="px-6 py-5 whitespace-nowrap">
                            <p className="text-sm font-semibold text-gray-900">{convertUTCToIST(incident.theftDate)}</p>
                          </td>

                          <td className="px-6 py-5 whitespace-nowrap">
                            <div className="flex items-center space-x-1">
                              <MapPin className="w-4 h-4 text-gray-400" />
                              {getGoogleMapsUrl(incident.location) ? (
                                <div className="flex items-center space-x-1">
                                  <a
                                    href={getGoogleMapsUrl(incident.location)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm font-semibold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer max-w-xs truncate"
                                    title="Click to view on Google Maps"
                                  >
                                    {incident.location}
                                  </a>
                                  <ExternalLink className="w-3 h-3 text-blue-500" />
                                </div>
                              ) : (
                                <p className="text-sm font-semibold text-gray-900">{incident.location}</p>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-5 whitespace-nowrap">
                            <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold capitalize shadow-sm ${getStatusColor(incident.status)}`}>
                              {incident.status.replace('_', ' ')}
                            </span>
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
                            <td colSpan="10" className="px-6 py-6">
                              <div className="space-y-4">
                                <h4 className="text-sm font-bold text-gray-800 mb-4">
                                  {activeTab === 'incidents' ? 'Alert Review & Action' : 'Theft Case Management'}
                                </h4>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div className="space-y-2">
                                    <div className="flex">
                                      <span className="text-sm font-medium text-gray-600 w-32">Alert Triggered:</span>
                                      <span className="text-sm text-gray-800">{incident.alertTriggered}</span>
                                    </div>
                                    <div className="flex">
                                      <span className="text-sm font-medium text-gray-600 w-32">Evidence:</span>
                                      <span className="text-sm text-gray-800">{incident.evidence.join(', ')}</span>
                                    </div>
                                    <div className="flex">
                                      <span className="text-sm font-medium text-gray-600 w-32">Location:</span>
                                      <span className="text-sm text-gray-800">{incident.location}</span>
                                    </div>
                                    <div className="flex">
                                      <span className="text-sm font-medium text-gray-600 w-32">Estimated Value:</span>
                                      <span className="text-sm text-gray-800">₹{incident.estimatedValue.toLocaleString()} (@ ₹{fuelCostPerLiter}/L)</span>
                                    </div>
                                    {incident.reviewedBy && (
                                      <div className="flex">
                                        <span className="text-sm font-medium text-gray-600 w-32">Reviewed by:</span>
                                        <span className="text-sm text-green-800 font-medium">{incident.reviewedBy}</span>
                                      </div>
                                    )}
                                  </div>
                                  
                                  <div className="space-y-2">
                                    {activeTab === 'incidents' ? (
                                      <div className="space-y-4">
                                        <div>
                                          <label className="text-sm font-medium text-gray-600 block mb-2">
                                            Investigation Comments: <span className="text-red-500">*</span>
                                          </label>
                                          <textarea
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                                            rows="3"
                                            placeholder="Enter your investigation findings and comments (required)..."
                                            value={commentTexts[incident.id] || ''}
                                            onChange={(e) => handleCommentChange(incident.id, e.target.value)}
                                          />
                                          <p className="text-xs text-gray-500 mt-1">This comment will be saved with your decision.</p>
                                        </div>
                                        
                                        {incident.status === 'pending_review' && (
                                          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                            <p className="text-sm font-medium text-yellow-800 mb-3">
                                              🚨 This alert requires your review. Please investigate and take action:
                                            </p>
                                            <div className="flex space-x-3">
                                              <button 
                                                onClick={() => handleMarkAsTheft(incident.id)}
                                                className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-all duration-200 flex items-center space-x-2 shadow-md hover:shadow-lg"
                                              >
                                                <Check className="w-4 h-4" />
                                                <span>Mark as Theft</span>
                                              </button>
                                              <button 
                                                onClick={() => handleMarkAsFalseAlert(incident.id)}
                                                className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white text-sm font-medium rounded-lg transition-all duration-200 flex items-center space-x-2 shadow-md hover:shadow-lg"
                                              >
                                                <X className="w-4 h-4" />
                                                <span>False Alert</span>
                                              </button>
                                            </div>
                                          </div>
                                        )}
                                        
                                        {incident.status === 'false_alert' && (
                                          <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                                            <p className="text-sm text-gray-800 font-medium">
                                              ❌ This alert has been marked as false alert.
                                            </p>
                                            <p className="text-xs text-gray-600 mt-1">Comments: {incident.comments}</p>
                                          </div>
                                        )}
                                      </div>
                                    ) : (
                                      <div className="space-y-4">
                                        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                                          <div className="flex">
                                            <span className="text-sm font-medium text-green-600 w-24">Comments:</span>
                                            <span className="text-sm text-green-800 font-medium">{incident.comments}</span>
                                          </div>
                                        </div>
                                        
                                        {incident.status === 'action_pending' && (
                                          <div>
                                            <label className="text-sm font-medium text-gray-600 block mb-2">
                                              Action Taken: <span className="text-red-500">*</span>
                                            </label>
                                            <textarea
                                              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none"
                                              rows="3"
                                              placeholder="Specify the action taken (e.g., salary deducted, warning issued, security enhanced, etc.)"
                                              value={actionTexts[incident.id] || ''}
                                              onChange={(e) => handleActionChange(incident.id, e.target.value)}
                                            />
                                            <button 
                                              onClick={() => handleResolveTheft(incident.id)}
                                              className="mt-3 px-4 py-2 bg-green-500 hover:bg-green-600 text-white text-sm font-medium rounded-lg transition-all duration-200 flex items-center space-x-2 shadow-md hover:shadow-lg"
                                            >
                                              <Check className="w-4 h-4" />
                                              <span>Resolve Case</span>
                                            </button>
                                          </div>
                                        )}
                                        
                                        {incident.status === 'resolved' && incident.actionTaken && (
                                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                            <div className="flex">
                                              <span className="text-sm font-medium text-blue-600 w-32">Action Taken:</span>
                                              <span className="text-sm text-blue-800 font-medium">{incident.actionTaken}</span>
                                            </div>
                                            <p className="text-xs text-blue-600 mt-1">✅ Case resolved successfully</p>
                                          </div>
                                        )}
                                      </div>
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
            {showExportModal && <ExportModal />}
          </div>

          {/* Pagination Info */}
          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between">
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
                <span className="font-medium">{Math.min(endIndex, allFilteredIncidents.length)}</span> of{' '}
                <span className="font-medium">{allFilteredIncidents.length}</span> results
              </p>
              <p className="text-sm text-gray-500">
                Page {currentPage} of {totalPages}
              </p>
            </div>
          )}

          {/* Footer */}
          <div className="mt-6 pt-4 border-t border-gray-200 flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-2 lg:space-y-0">
            <p className="text-xs text-gray-500">
              Showing <span className="font-semibold">{pageIncidents.length}</span> of <span className="font-semibold">{activeTab === 'incidents' ? alertsData.length : confirmedData.length}</span> {activeTab === 'incidents' ? 'theft alerts' : 'confirmed theft cases'}
              {showAllIncidents && <span className="ml-2 text-blue-600 font-medium">(All items displayed)</span>}
              • Last updated: {new Date().toLocaleString()}
              • Fuel cost: ₹{fuelCostPerLiter}/L
            </p>
            <div className="flex items-center space-x-4 text-xs text-gray-500">
              <span>Production Ready Dashboard v2.0</span>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Theft;