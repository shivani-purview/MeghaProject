// src/Fuel/FuelIssueComponents/FuelIncidents.jsx
import React, { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { 
  AlertTriangle, 
  Calendar, 
  Clock, 
  ExternalLink, 
  MapPin, 
  RefreshCw,
  CheckCircle,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  Search
} from 'lucide-react';
import {
  getFuelIncidents, parseFuelLiters, updateVehicleIncident
} from '../../Api/FuelApi';

// UTC->IST consistent with FuelIssue.jsx
const convertUTCToIST = (utcDateStr) => {
  if (!utcDateStr || utcDateStr === 'NA' || utcDateStr === 'null' || utcDateStr === null) return 'NA';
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
  } catch {
    return utcDateStr ?? 'NA';
  }
};

const formatTimestamp = (ts) => {
  if (!ts || ts === 'NA' || ts === 'null') return 'NA';
  return convertUTCToIST(ts);
};

const getGoogleMapsUrl = (location) => {
  if (!location || location === 'N/A' || location === null) return null;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
};

export default function FuelIncidents({
  apiFromDate,   // DD/MM/YYYY for API
  apiToDate,     // DD/MM/YYYY for API
  displayFrom,   // YYYY-MM-DD for UI
  displayTo,     // YYYY-MM-DD for UI
  autoRefreshMs = 30000
}) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [updatingIncidents, setUpdatingIncidents] = useState(new Set());
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);
  const [selectedVehicleCategory, setSelectedVehicleCategory] = useState('all');
  const [selectedOwnership, setSelectedOwnership] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedExportFormat, setSelectedExportFormat] = useState('csv');
  const [isExporting, setIsExporting] = useState(false);
  const abortRef = useRef(null);

  const abortInFlight = (reason) => {
    if (abortRef.current) {
      try {
        abortRef.current.abort(reason || 'superseded-by-new-request');
      } catch {
        // no-op
      }
    }
  };

  const fetchData = useCallback(async () => {
    console.log('🔍 API Date Range:', { apiFromDate, apiToDate });
    
    if (!apiFromDate || !apiToDate) {
      console.log('⏳ Waiting for date range...');
      return;
    }

    abortInFlight('superseded-by-new-request');
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    setErr(null);
    try {
      const data = await getFuelIncidents(apiFromDate, apiToDate, controller.signal);
      setRows(Array.isArray(data) ? data.filter(r => r.isIncidentChecked === true) : []);
      setLastUpdated(new Date());
    } catch (e) {
      if (e?.name !== 'AbortError') {
        setErr(e?.message || 'Failed to fetch incidents');
      }
    } finally {
      setLoading(false);
    }
  }, [apiFromDate, apiToDate]);

  useEffect(() => {
    fetchData();
    const t = setInterval(fetchData, autoRefreshMs);
    return () => {
      clearInterval(t);
      abortInFlight('component-unmount');
    };
  }, [fetchData, autoRefreshMs]);

  const vehicleCategories = useMemo(() => {
    const cats = new Set(rows.map(r => r.vehicleCategory || 'UNKNOWN'));
    return Array.from(cats).sort();
  }, [rows]);

  const tableRows = useMemo(() => {
    return rows.map((r, idx) => ({
      id: r.sno ?? idx + 1,
      sNo: String(r.sno ?? idx + 1).padStart(3, '0'),
      vehicleName: r.vehicleName || 'NA',
      vehicleCategory: r.vehicleCategory || 'UNKNOWN',
      liters: parseFuelLiters(r.fuelIssued),
      location: r.fuelFillingLocation === null ? 'N/A' : (r.fuelFillingLocation || 'N/A'),
      timestamp: r.fuelFillingTime || 'NA',
      isIncidentChecked: r.isIncidentChecked === true || r.isIncidentChecked === 'true',
      ownership: r.vehicleName?.startsWith('Hire') ? 'Hired' : 'Own',
      originalData: r
    }));
  }, [rows]);

  const filteredAndSortedItems = useMemo(() => {
    let items = [...tableRows];

    if (selectedVehicleCategory !== 'all') {
      items = items.filter(item => item.vehicleCategory === selectedVehicleCategory);
    }
    if (selectedOwnership !== 'all') {
      items = items.filter(item => item.ownership === selectedOwnership);
    }
    if (searchQuery) {
      items = items.filter(item => 
        item.sNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.vehicleName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.vehicleCategory.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (sortConfig.key) {
      items.sort((a, b) => {
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];

        if (typeof aValue === 'string') {
          aValue = aValue.toLowerCase();
          bValue = bValue.toLowerCase();
        }

        if (sortConfig.key === 'liters' || sortConfig.key === 'sNo') {
          aValue = parseFloat(aValue) || 0;
          bValue = parseFloat(bValue) || 0;
        }

        if (sortConfig.key === 'timestamp') {
          aValue = aValue === 'NA' ? 0 : new Date(aValue).getTime();
          bValue = bValue === 'NA' ? 0 : new Date(bValue).getTime();
        }

        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    return items;
  }, [tableRows, selectedVehicleCategory, selectedOwnership, searchQuery, sortConfig]);

  useEffect(() => {
    const total = Math.ceil(filteredAndSortedItems.length / recordsPerPage);
    if (currentPage > total) {
      setCurrentPage(Math.max(1, total));
    }
  }, [filteredAndSortedItems, recordsPerPage, currentPage]);

  const totalPages = Math.ceil(filteredAndSortedItems.length / recordsPerPage);
  const startIndex = (currentPage - 1) * recordsPerPage;
  const endIndex = startIndex + recordsPerPage;
  const paginatedRows = filteredAndSortedItems.slice(startIndex, endIndex);

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleFalseAlert = async (incident) => {
    const incidentKey = `${incident.vehicleName}_${incident.fuelFillingTime}`;
    try {
      setUpdatingIncidents(prev => new Set([...prev, incidentKey]));
      
      let dateOfData = new Date().toISOString().split('T')[0];
      if (incident.fuelFillingTime && incident.fuelFillingTime !== 'NA') {
        try {
          let ts = incident.fuelFillingTime.trim();
          if (ts.includes(' ')) {
            ts = ts.split(' ')[0];
          }
          if (/^\d{4}-\d{2}-\d{2}$/.test(ts)) {
            dateOfData = ts;
          } else {
            throw new Error('Invalid date format');
          }
        } catch (error) {
          console.error('Date parsing error:', error);
        }
      }

      await updateVehicleIncident(
        incident.vehicleName,
        dateOfData,
        false
      );

      setRows(prevRows => 
        prevRows.filter(row => 
          !(row.vehicleName === incident.vehicleName && row.fuelFillingTime === incident.fuelFillingTime)
        )
      );

      console.log('✅ Incident marked as false alert:', incident.vehicleName);
    } catch (error) {
      console.error('❌ Failed to update incident:', error);
      setErr(`Failed to update incident: ${error.message}`);
    } finally {
      setUpdatingIncidents(prev => {
        const newSet = new Set(prev);
        newSet.delete(incidentKey);
        return newSet;
      });
    }
  };

  const renderSortIcon = (columnKey) => {
    if (sortConfig.key !== columnKey) {
      return <ArrowUpDown className="w-4 h-4 text-gray-400" />;
    }
    return sortConfig.direction === 'asc' 
      ? <ArrowUp className="w-4 h-4 text-blue-600" />
      : <ArrowDown className="w-4 h-4 text-blue-600" />;
  };

  const SortableHeader = ({ columnKey, children, className = "" }) => (
    <th 
      className={`px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors ${className}`}
      onClick={() => handleSort(columnKey)}
    >
      <div className="flex items-center space-x-1">
        <span>{children}</span>
        {renderSortIcon(columnKey)}
      </div>
    </th>
  );

  const handleViewAll = () => {
    setSelectedVehicleCategory('all');
    setSelectedOwnership('all');
    setSearchQuery('');
    setCurrentPage(1);
  };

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
      'S.No', 'Vehicle Name', 'Vehicle Category', 'Ownership',
      'Fuel Issued (L)', 'Location', 'Timestamp', 'Status'
    ];

    const csvData = data.map(item => [
      item.sNo, item.vehicleName, item.vehicleCategory, item.ownership,
      item.liters.toFixed(2), item.location, formatTimestamp(item.timestamp),
      item.isIncidentChecked ? 'Pending' : 'Resolved'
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
        <td>${item.sNo}</td>
        <td>${item.vehicleName}</td>
        <td>${item.vehicleCategory}</td>
        <td>${item.ownership}</td>
        <td>${item.liters.toFixed(2)}L</td>
        <td>${item.location}</td>
        <td>${formatTimestamp(item.timestamp)}</td>
        <td>${item.isIncidentChecked ? 'Pending' : 'Resolved'}</td>
      </tr>`).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Fuel Incidents Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #3b82f6; text-align: center; }
          .header-info { background: #f3f4f6; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #3b82f6; color: white; }
          tr:nth-child(even) { background-color: #f9f9f9; }
          .summary { background: #ecfdf5; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
        </style>
      </head>
      <body>
        <h1>Fuel Incidents Report</h1>
        <div class="header-info">
          <p><strong>Report Generated:</strong> ${new Date().toLocaleString()}</p>
          <p><strong>Total Records:</strong> ${data.length}</p>
        </div>
        <div class="summary">
          <h3>Summary Statistics:</h3>
          <p><strong>Total Incidents:</strong> ${data.length}</p>
          <p><strong>Pending Review:</strong> ${data.filter(item => item.isIncidentChecked).length}</p>
          <p><strong>Resolved:</strong> ${data.filter(item => !item.isIncidentChecked).length}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>S.No</th><th>Vehicle Name</th><th>Vehicle Category</th><th>Ownership</th>
              <th>Fuel Issued (L)</th><th>Location</th><th>Timestamp</th><th>Status</th>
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
        ['Fuel Incidents Report'],
        [`Report Generated: ${new Date().toLocaleString()}`],
        [`Total Records: ${data.length}`],
        [],
        ['Summary Statistics:'],
        [`Total Incidents: ${data.length}`],
        [`Pending Review: ${data.filter(item => item.isIncidentChecked).length}`],
        [`Resolved: ${data.filter(item => !item.isIncidentChecked).length}`],
        [],
        ['S.No', 'Vehicle Name', 'Vehicle Category', 'Ownership', 'Fuel Issued (L)', 
        'Location', 'Timestamp', 'Status'],
        ...data.map(item => [
          item.sNo, item.vehicleName, item.vehicleCategory, item.ownership,
          item.liters.toFixed(2), item.location, formatTimestamp(item.timestamp),
          item.isIncidentChecked ? 'Pending' : 'Resolved'
        ])
      ];

      const worksheet = XLSX.utils.aoa_to_sheet(worksheet_data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Fuel Incidents Report');
      XLSX.writeFile(workbook, filename);
      
    } catch (error) {
      console.error('XLS export error:', error);
      alert('XLS export failed. Please install: npm install xlsx');
    }
  };

  const handleExport = async () => {
    if (filteredAndSortedItems.length === 0) {
      alert('No data available to export.');
      return;
    }

    setIsExporting(true);
    
    try {
      const exportData = filteredAndSortedItems;
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `fuel-incidents-report-${timestamp}.${selectedExportFormat}`;
      
      switch (selectedExportFormat) {
        case 'csv':
          exportToCSV(exportData, filename);
          break;
        case 'html':
          exportToHTML(exportData, filename);
          break;
        case 'xls':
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
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm">{format.icon} {format.label}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-sm text-blue-700">
              <strong>Records to export:</strong> {filteredAndSortedItems.length} incidents
            </p>
          </div>
        </div>
        <div className="flex space-x-3 mt-6">
          <button
            onClick={handleExport}
            disabled={isExporting}
            className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm font-medium flex items-center justify-center space-x-2"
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Fuel Incidents</h3>
          <div className="text-sm text-gray-600 flex items-center space-x-2">
            <span className="inline-flex items-center">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-1" />
              Live • Last updated: {lastUpdated.toLocaleTimeString()}
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={fetchData}
            disabled={loading}
            className="flex items-center space-x-2 px-3 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Date range display */}
      {(displayFrom && displayTo) && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-700">Date Range:</span>
            <span className="text-sm font-bold text-blue-900">
              {new Date(displayFrom).toLocaleDateString('en-IN')} to {new Date(displayTo).toLocaleDateString('en-IN')}
            </span>
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-4 border border-red-100">
          <p className="text-sm font-medium text-red-600">Total Incidents</p>
          <p className="text-2xl font-bold text-red-900">{rows.length}</p>
          <p className="text-xs text-red-600 mt-1">Filtered to non‑zero liters</p>
        </div>
        <div className="bg-gradient-to-br from-orange-50 to-yellow-50 rounded-xl p-4 border border-orange-100">
          <p className="text-sm font-medium text-orange-600">Pending Review</p>
          <p className="text-2xl font-bold text-orange-900">
            {tableRows.filter(row => row.isIncidentChecked).length}
          </p>
          <p className="text-xs text-orange-600 mt-1">Awaiting action</p>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 border border-green-100">
          <p className="text-sm font-medium text-green-600">Resolved</p>
          <p className="text-2xl font-bold text-green-900">
            {tableRows.filter(row => !row.isIncidentChecked).length}
          </p>
          <p className="text-xs text-green-600 mt-1">Marked as false alerts</p>
        </div>
      </div>

      {/* Error */}
      {err && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2">
          <AlertTriangle className="w-5 h-5 text-red-500" />
          <span className="text-red-700">{err}</span>
          <button 
            onClick={() => setErr(null)}
            className="ml-auto px-3 py-1 bg-red-500 hover:bg-red-600 text-white text-sm rounded transition-colors"
          >
            Dismiss
          </button>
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
              onChange={(e) => setSelectedVehicleCategory(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Categories</option>
              {vehicleCategories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-700">Ownership:</span>
            <select 
              value={selectedOwnership}
              onChange={(e) => setSelectedOwnership(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All</option>
              <option value="Own">Own</option>
              <option value="Hired">Hired</option>
            </select>
          </div>
          
          {(selectedVehicleCategory !== 'all' || selectedOwnership !== 'all') && (
            <div className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
              Filtered by: {[
                selectedVehicleCategory !== 'all' ? selectedVehicleCategory : null,
                selectedOwnership !== 'all' ? selectedOwnership : null
              ].filter(Boolean).join(', ')}
            </div>
          )}
        </div>
        
        <div className="flex items-center space-x-3">
          <button 
            onClick={handleViewAll}
            className="flex items-center space-x-1 px-4 py-2 text-blue-600 hover:text-blue-800 text-sm font-medium bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
          >
            <span>View All ({filteredAndSortedItems.length})</span>
          </button>
          
          <button 
            onClick={() => setShowExportModal(true)}
            disabled={filteredAndSortedItems.length === 0}
            className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm font-medium"
          >
            <Download className="w-4 h-4" />
            <span>Export</span>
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

      {/* Table */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="animate-spin w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-gray-600">Loading incidents...</p>
          </div>
        ) : filteredAndSortedItems.length === 0 ? (
          <div className="p-12 text-center">
            <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Incidents Found</h3>
            <p className="text-sm text-gray-500">No non‑zero incident records were found for the selected date range or filters.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                  <tr>
                    <SortableHeader columnKey="sNo">S.No</SortableHeader>
                    <SortableHeader columnKey="vehicleName">Vehicle Name</SortableHeader>
                    <SortableHeader columnKey="vehicleCategory">Vehicle Category</SortableHeader>
                    <SortableHeader columnKey="liters">Fuel Issued (L)</SortableHeader>
                    <SortableHeader columnKey="location">Location</SortableHeader>
                    <SortableHeader columnKey="timestamp">Timestamp</SortableHeader>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-100">
                  {paginatedRows.map((row) => {
                    const incidentKey = `${row.vehicleName}_${row.timestamp}`;
                    const isUpdating = updatingIncidents.has(incidentKey);
                    
                    return (
                      <tr 
                        key={row.id} 
                        className={`hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-25 ${
                          !row.isIncidentChecked ? 'bg-green-50' : ''
                        }`}
                      >
                        <td className="px-6 py-5 whitespace-nowrap">
                          <span className="text-sm font-bold text-gray-900">FF{row.sNo}</span>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap">
                          <p className="text-sm font-semibold text-gray-900">{row.vehicleName}</p>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap">
                          <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                            {row.vehicleCategory}
                          </span>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap">
                          <div className="bg-red-50 rounded-lg p-3 border border-red-100">
                            <p className="text-sm font-bold text-red-700">{row.liters.toFixed(2)}L</p>
                          </div>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap">
                          <div className="flex items-center space-x-1">
                            <MapPin className="w-4 h-4 text-gray-400" />
                            {getGoogleMapsUrl(row.location) ? (
                              <div className="flex items-center space-x-1">
                                <a
                                  href={getGoogleMapsUrl(row.location)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-sm font-semibold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer max-w-xs truncate"
                                  title="Click to view on Google Maps"
                                >
                                  {row.location}
                                </a>
                                <ExternalLink className="w-3 h-3 text-blue-500" />
                              </div>
                            ) : (
                              <p className="text-sm font-semibold text-gray-900 max-w-xs truncate">{row.location}</p>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap">
                          <div className="flex items-center space-x-2 text-sm text-gray-900">
                            <Clock className="w-4 h-4 text-gray-500" />
                            <span className="font-medium">{formatTimestamp(row.timestamp)}</span>
                          </div>
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap">
                          {row.isIncidentChecked ? (
                            <div className="flex items-center space-x-2">
                              <AlertTriangle className="w-4 h-4 text-orange-500" />
                              <span className="text-sm font-medium text-orange-700">Pending</span>
                            </div>
                          ) : (
                            <div className="flex items-center space-x-2">
                              <CheckCircle className="w-4 h-4 text-green-500" />
                              <span className="text-sm font-medium text-green-700">Resolved</span>
                            </div>
                          )}
                        </td>
                        <td className="px-6 py-5 whitespace-nowrap">
                          {row.isIncidentChecked ? (
                            <button
                              onClick={() => handleFalseAlert(row.originalData)}
                              disabled={isUpdating}
                              className="flex items-center space-x-2 px-3 py-2 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
                            >
                              {isUpdating ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <CheckCircle className="w-4 h-4" />
                              )}
                              <span>{isUpdating ? 'Updating...' : 'False Alert'}</span>
                            </button>
                          ) : (
                            <span className="text-sm text-gray-500 italic">Already resolved</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {/* Pagination Info */}
      {totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-gray-700">
            Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
            <span className="font-medium">{Math.min(endIndex, filteredAndSortedItems.length)}</span> of{' '}
            <span className="font-medium">{filteredAndSortedItems.length}</span> results
          </p>
          <p className="text-sm text-gray-500">
            Page {currentPage} of {totalPages}
          </p>
        </div>
      )}

      {showExportModal && <ExportModal />}
    </div>
  );
}