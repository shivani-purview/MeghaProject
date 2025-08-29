import React, { useState, useEffect, useMemo } from 'react';
import { Shield, AlertTriangle, MapPin, Eye, Filter, ChevronDown, ChevronUp, Search, ExternalLink, ArrowUpDown, ChevronLeft, ChevronRight, BarChart, Download } from 'lucide-react';

const FalseAlerts = ({ 
  alertsData, 
  fuelCostPerLiter, 
  onFuelGraphView 
}) => {
  // Local state for filters and pagination
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState('all');
  const [selectedVehicleCategory, setSelectedVehicleCategory] = useState('all');
  const [sortField, setSortField] = useState('');
  const [sortDirection, setSortDirection] = useState('asc');
  const [showAllIncidents, setShowAllIncidents] = useState(false);
  const [expandedIncident, setExpandedIncident] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);

  // Export states
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedExportFormat, setSelectedExportFormat] = useState('csv');
  const [isExporting, setIsExporting] = useState(false);

  // Base list: ONLY false alerts
  const baseAlerts = useMemo(() => {
    return (alertsData || []).filter(a => a.isActualTheft === false);
  }, [alertsData]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedSeverity, selectedVehicleCategory, searchQuery, showAllIncidents, recordsPerPage]);

  // Filter and sort data
  const getFilteredData = () => {
    let filtered = [...baseAlerts];

    if (!showAllIncidents) {
      if (selectedSeverity !== 'all') {
        filtered = filtered.filter(alert => alert.severity === selectedSeverity);
      }
      if (selectedVehicleCategory !== 'all') {
        filtered = filtered.filter(alert => 
          alert.vehicleCategory?.toLowerCase().includes(selectedVehicleCategory.toLowerCase())
        );
      }
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        filtered = filtered.filter(alert => 
          alert.serialNumber?.toLowerCase().includes(q) ||
          alert.vehicleNumber?.toLowerCase().includes(q) ||
          alert.vehicleCategory?.toLowerCase().includes(q)
        );
      }
    }

    // Apply sorting
    if (sortField) {
      filtered.sort((a, b) => {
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

    return filtered;
  };

  // Pagination logic
  const allFilteredAlerts = getFilteredData();
  const totalPages = Math.ceil(allFilteredAlerts.length / recordsPerPage);
  const startIndex = (currentPage - 1) * recordsPerPage;
  const endIndex = startIndex + recordsPerPage;
  const pageAlerts = allFilteredAlerts.slice(startIndex, endIndex);

  // Utility functions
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
    return 'text-gray-700 bg-gray-50';
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      case 'high': return <AlertTriangle className="w-4 h-4 text-orange-500" />;
      default: return <Shield className="w-4 h-4 text-yellow-500" />;
    }
  };

  const getGoogleMapsUrl = (location) => {
    if (!location || location === 'N/A' || location === null) return null;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
  };

  const convertUTCToIST = (utcDateStr) => {
    if (!utcDateStr || utcDateStr === 'NA') return 'NA';
    // Support "YYYY-MM-DD HH:mm:ss" by converting to ISO-like string
    const iso = utcDateStr.includes('T') ? utcDateStr : utcDateStr.replace(' ', 'T');
    const d = new Date(iso + 'Z');
    if (Number.isNaN(d.getTime())) return utcDateStr;
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Kolkata'
    });
  };

  // Event handlers
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleViewAll = () => {
    setShowAllIncidents(true);
    setSelectedSeverity('all');
    setSelectedVehicleCategory('all');
    setSearchQuery('');
  };

  const toggleIncidentExpand = (id) => {
    setExpandedIncident(expandedIncident === id ? null : id);
  };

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
      'Estimated Value (₹)', 'Comments', 'Reviewed By', 'Review Date'
    ];

    const csvData = data.map(item => [
      item.serialNumber, item.vehicleNumber, item.vehicleCategory, item.vehicleType,
      item.fuelTheft, item.fuelType, item.theftDate, item.location,
      'False Alert',
      item.estimatedValue,
      item.comments || 'N/A',
      item.reviewedBy || 'N/A',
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
        <td>${convertUTCToIST(item.theftDate)}</td>
        <td>${item.location}</td>
        <td>False Alert</td>
        <td>₹${item.estimatedValue?.toLocaleString?.() || item.estimatedValue}</td>
        <td>${item.comments || 'N/A'}</td>
        <td>${item.reviewedBy || 'N/A'}</td>
        <td>${item.reviewDate ? new Date(item.reviewDate).toLocaleDateString() : 'N/A'}</td>
      </tr>`).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>False Alerts Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #ef4444; text-align: center; }
          .header-info { background: #f3f4f6; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #ef4444; color: white; }
          tr:nth-child(even) { background-color: #f9f9f9; }
          .summary { background: #fee2e2; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
        </style>
      </head>
      <body>
        <h1>False Alerts Report</h1>
        <div class="header-info">
          <p><strong>Report Generated:</strong> ${new Date().toLocaleString()}</p>
          <p><strong>Total Records:</strong> ${data.length}</p>
        </div>
        <div class="summary">
          <h3>Summary Statistics:</h3>
          <p><strong>Total False Alerts:</strong> ${data.length}</p>
          <p><strong>Total Estimated Value:</strong> ₹${data.reduce((sum, item) => sum + (item.estimatedValue || 0), 0).toLocaleString()}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>Serial No</th><th>Vehicle Name</th><th>Vehicle Category</th><th>Vehicle Type</th>
              <th>Fuel Lost (L)</th><th>Fuel Type</th><th>Detection Date</th><th>Location</th>
              <th>Status</th><th>Estimated Value (₹)</th><th>Comments</th><th>Reviewed By</th><th>Review Date</th>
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
        ['False Alerts Report'],
        [`Report Generated: ${new Date().toLocaleString()}`],
        [`Total Records: ${data.length}`],
        [],
        ['Summary Statistics:'],
        [`Total False Alerts: ${data.length}`],
        [`Total Estimated Value: ₹${data.reduce((sum, item) => sum + (item.estimatedValue || 0), 0).toLocaleString()}`],
        [],
        ['Serial No', 'Vehicle Name', 'Vehicle Category', 'Vehicle Type',
         'Fuel Lost (L)', 'Fuel Type', 'Detection Date', 'Location', 'Status',
         'Estimated Value (₹)', 'Comments', 'Reviewed By', 'Review Date'],
        ...data.map(item => [
          item.serialNumber, item.vehicleNumber, item.vehicleCategory, item.vehicleType,
          item.fuelTheft, item.fuelType, item.theftDate, item.location,
          'False Alert',
          item.estimatedValue,
          item.comments || 'N/A',
          item.reviewedBy || 'N/A',
          item.reviewDate ? new Date(item.reviewDate).toLocaleDateString() : 'N/A'
        ])
      ];

      const worksheet = XLSX.utils.aoa_to_sheet(worksheet_data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'False Alerts');
      XLSX.writeFile(workbook, filename);
      
    } catch (error) {
      console.error('XLS export error:', error);
      window.alert('XLS export failed. Please ensure xlsx library is installed.');
    }
  };

  const handleExport = async () => {
    if (allFilteredAlerts.length === 0) {
      window.alert('No data available to export.');
      return;
    }

    setIsExporting(true);
    
    try {
      const timestamp = new Date().toISOString().split('T')[0];
      let filename;
      
      switch (selectedExportFormat) {
        case 'csv':
          filename = `false-alerts-${timestamp}.csv`;
          exportToCSV(allFilteredAlerts, filename);
          break;
        case 'html':
          filename = `false-alerts-${timestamp}.html`;
          exportToHTML(allFilteredAlerts, filename);
          break;
        case 'xls':
          filename = `false-alerts-${timestamp}.xlsx`;
          await exportToXLS(allFilteredAlerts, filename);
          break;
        default:
          throw new Error('Invalid export format selected');
      }
      
      window.alert(`Export completed successfully! File: ${filename}`);
      setShowExportModal(false);
      
    } catch (error) {
      console.error('Export error:', error);
      window.alert('Export failed: ' + error.message);
    } finally {
      setIsExporting(false);
    }
  };

  // Categories derived from baseAlerts
  const vehicleCategories = [...new Set(baseAlerts.map(item => item.vehicleCategory).filter(Boolean))];

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search alerts..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent w-full lg:w-64"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Category:</span>
            <select 
              value={selectedVehicleCategory}
              onChange={(e) => setSelectedVehicleCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">All Categories</option>
              {vehicleCategories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <button 
            onClick={handleViewAll}
            className="flex items-center space-x-1 px-4 py-2 text-red-600 hover:text-red-800 text-sm font-medium bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span>View All ({baseAlerts.length})</span>
          </button>
          
          <button 
            onClick={() => setShowExportModal(true)}
            disabled={allFilteredAlerts.length === 0}
            className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm font-medium"
          >
            <Download className="w-4 h-4" />
            <span>Export ({allFilteredAlerts.length})</span>
          </button>
        </div>
      </div>

      {/* Pagination Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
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

      {/* False Alerts Table */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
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
                  <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Vehicle Category</span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Vehicle Type</span>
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
                  <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Detection Date</span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Location</span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Status</span>
                </th>
                <th className="px-6 py-4 text-left">
                  <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Fuel Graph</span>
                </th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {pageAlerts.length === 0 ? (
                <tr>
                  <td colSpan="10" className="p-12 text-center">
                    <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No False Alerts Found</h3>
                    <p className="text-sm text-gray-500">
                      No false alerts found for the selected filters. Try adjusting your search criteria.
                    </p>
                    <button 
                      onClick={handleViewAll}
                      className="mt-4 px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      Clear All Filters
                    </button>
                  </td>
                </tr>
              ) : (
                pageAlerts.map((alert) => (
                  <React.Fragment key={alert.id}>
                    <tr className="hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-25 transition-all duration-200">
                      <td className="px-6 py-5 whitespace-nowrap">
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center border-2 shadow-sm ${getSeverityColor(alert.severity)}`}>
                            {getSeverityIcon(alert.severity)}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-gray-900">{alert.serialNumber}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <p className="text-sm font-semibold text-gray-900">{alert.vehicleNumber}</p>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <p className="text-sm font-semibold text-gray-900">{alert.vehicleCategory}</p>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <p className="text-sm font-semibold text-gray-900">{alert.vehicleType}</p>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <div className="bg-red-50 rounded-lg p-3 border border-red-100">
                          <p className="text-sm font-bold text-red-700">{alert.fuelTheft}L</p>
                          <p className="text-xs text-red-600 font-medium">₹{alert.estimatedValue?.toLocaleString?.() || alert.estimatedValue}</p>
                          <p className="text-xs text-gray-500">@ ₹{fuelCostPerLiter}/L</p>
                        </div>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <p className="text-sm font-semibold text-gray-900">{convertUTCToIST(alert.theftDate)}</p>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-4 h-4 text-gray-400" />
                          {getGoogleMapsUrl(alert.location) ? (
                            <div className="flex items-center space-x-1">
                              <a
                                href={getGoogleMapsUrl(alert.location)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm font-semibold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer max-w-xs truncate"
                                title="Click to view on Google Maps"
                              >
                                {alert.location}
                              </a>
                              <ExternalLink className="w-3 h-3 text-blue-500" />
                            </div>
                          ) : (
                            <p className="text-sm font-semibold text-gray-900">{alert.location}</p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold capitalize shadow-sm ${getStatusColor(alert.status)}`}>
                            False Alert
                          </span>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-gray-100 text-gray-700 border border-gray-200">
                            Actual Theft: {String(alert.isActualTheft)}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <button
                          onClick={() => onFuelGraphView(alert)}
                          className="flex items-center space-x-2 px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-600 hover:text-blue-700 rounded-lg text-sm font-medium transition-colors border border-blue-200"
                          title="View fuel consumption chart"
                        >
                          <BarChart className="w-4 h-4" />
                          <span>View</span>
                        </button>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap text-right">
                        <button
                          onClick={() => toggleIncidentExpand(alert.id)}
                          className="text-gray-500 hover:text-gray-700 transition-colors"
                        >
                          {expandedIncident === alert.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </button>
                      </td>
                    </tr>
                    {expandedIncident === alert.id && (
                      <tr className="bg-gray-50">
                        <td colSpan="10" className="px-6 py-6">
                          <div className="space-y-4">
                            <h4 className="text-sm font-bold text-gray-800 mb-4">False Alert Details</h4>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <div className="flex">
                                  <span className="text-sm font-medium text-gray-600 w-32">Evidence:</span>
                                  <span className="text-sm text-gray-800">{(alert.evidence || []).join(', ')}</span>
                                </div>
                                <div className="flex">
                                  <span className="text-sm font-medium text-gray-600 w-32">Estimated Value:</span>
                                  <span className="text-sm text-gray-800">₹{alert.estimatedValue?.toLocaleString?.() || alert.estimatedValue} (@ ₹{fuelCostPerLiter}/L)</span>
                                </div>
                                <div className="flex">
                                  <span className="text-sm font-medium text-gray-600 w-32">Reviewed by:</span>
                                  <span className="text-sm text-green-800 font-medium">{alert.reviewedBy}</span>
                                </div>
                              </div>
                              
                              <div className="space-y-4">
                                <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                                  <p className="text-sm text-gray-800 font-medium">
                                    Comments: {alert.comments}
                                  </p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Info */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-700">
            Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
            <span className="font-medium">{Math.min(endIndex, allFilteredAlerts.length)}</span> of{' '}
            <span className="font-medium">{allFilteredAlerts.length}</span> results
          </p>
          <p className="text-sm text-gray-500">
            Page {currentPage} of {totalPages}
          </p>
        </div>
      )}

      {/* Export Modal */}
      {showExportModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Export False Alerts</h3>
            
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
                        className="text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm">{format.icon} {format.label}</span>
                    </label>
                  ))}
                </div>
              </div>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-700">
                  <strong>Records to export:</strong> {allFilteredAlerts.length} false alerts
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
      )}
    </div>
  );
};

export default FalseAlerts;