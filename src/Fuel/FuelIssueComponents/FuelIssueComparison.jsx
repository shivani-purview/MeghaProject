import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Download, Eye, Filter, ExternalLink, BarChart3, FileText, AlertTriangle, MapPin, Clock } from 'lucide-react';
import Pagination from '../../CommonComponents/Pagination';

const CategoryTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200">
        <p className="text-sm font-semibold text-gray-800 mb-2">{`Category: ${label}`}</p>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">FDMS Reading:</span>
            <span className="font-semibold text-blue-600">{data.fdmsReading?.toLocaleString() || 'N/A'}L</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Sensor Reading:</span>
            <span className="font-semibold text-green-900">{data.sensorReading?.toLocaleString() || 'N/A'}L</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Difference:</span>
            <span className="font-semibold text-red-600">{data.difference?.toLocaleString() || 'N/A'}L</span>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-gray-200">
          <p className="text-xs text-blue-600 font-medium">Click to view top 10 vehicles in this category</p>
        </div>
      </div>
    );
  }
  return null;
};

const VehicleTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200">
        <p className="text-sm font-semibold text-gray-800 mb-2">{`Vehicle: ${label}`}</p>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">FDMS Reading:</span>
            <span className="font-semibold text-blue-600">{data.fdmsReading?.toLocaleString() || 'N/A'}L</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Sensor Reading:</span>
            <span className="font-semibold text-green-900">{data.sensorReading?.toLocaleString() || 'N/A'}L</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Difference:</span>
            <span className="font-semibold text-red-600">{data.difference?.toLocaleString() || 'N/A'}L</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Category:</span>
            <span className="font-semibold text-purple-600">{data.category || 'N/A'}</span>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-gray-200">
          <p className="text-xs text-green-900 font-medium">🚗 Vehicle details shown in table below</p>
        </div>
      </div>
    );
  }
  return null;
};

const FuelIssueComparison = ({
  data,
  analytics,
  currentPage,
  recordsPerPage,
  setCurrentPage,
  vehicleCategories,
  formatTimestamp,
  formatDate,
  getGoogleMapsUrl,
  setData,
  setRecordsPerPage
}) => {
  const [selectedVehicleCategory, setSelectedVehicleCategory] = useState('all');
  const [selectedOwnership, setSelectedOwnership] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState('');
  const [sortDirection, setSortDirection] = useState('asc');
  const [showAllIncidents, setShowAllIncidents] = useState(false);
  const [chartView, setChartView] = useState('category');
  const [selectedCategoryForDrillDown, setSelectedCategoryForDrillDown] = useState(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedExportFormat, setSelectedExportFormat] = useState('csv');
  const [isExporting, setIsExporting] = useState(false);

  const generateTopVehiclesData = (categoryName, matchedComparisonData) => {
    if (!matchedComparisonData || matchedComparisonData.length === 0) return [];
    
    const vehicleStats = {};
    matchedComparisonData
      .filter(item => item.vehicleCategory === categoryName)
      .forEach(item => {
        const vehicleName = item.vehicleNumber;
        if (!vehicleStats[vehicleName]) {
          vehicleStats[vehicleName] = {
            vehicleName,
            category: item.vehicleCategory,
            fdmsReading: 0,
            sensorReading: 0,
            difference: 0,
            transactions: 0,
            ownership: item.ownership,
            originalData: []
          };
        }
        vehicleStats[vehicleName].fdmsReading += item.fdmsReading;
        vehicleStats[vehicleName].sensorReading += item.sensorReading;
        vehicleStats[vehicleName].difference += Math.abs(item.difference);
        vehicleStats[vehicleName].transactions += 1;
        vehicleStats[vehicleName].originalData.push(item);
      });

    return Object.values(vehicleStats)
      .sort((a, b) => b.sensorReading - a.sensorReading)
      .slice(0, 10);
  };

  const filterByDateRange = (items) => {
    return items;
  };

  const filteredAndSortedItems = () => {
    let items = chartView === 'vehicles' && selectedCategoryForDrillDown
      ? data.comparisonData?.filter(item => item.vehicleCategory === selectedCategoryForDrillDown) || []
      : data.comparisonData || [];

    // Only show matched records
    items = items.filter(item => item.isMatched);

    items = filterByDateRange(items);

    if (!showAllIncidents) {
      if (selectedVehicleCategory !== 'all' && chartView === 'category') {
        items = items.filter(item => item.vehicleCategory === selectedVehicleCategory);
      }
      if (selectedOwnership !== 'all') {
        items = items.filter(item => item.ownership === selectedOwnership);
      }
      if (searchQuery) {
        items = items.filter(item => 
          item.serialNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.vehicleNumber?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.vehicleCategory?.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }
    }

    if (sortField) {
      items.sort((a, b) => {
        let aVal = a[sortField];
        let bVal = b[sortField];
        
        if (sortField === 'timestamp') {
          if (aVal === 'NA' && bVal === 'NA') return 0;
          if (aVal === 'NA') return sortDirection === 'asc' ? 1 : -1;
          if (bVal === 'NA') return sortDirection === 'asc' ? -1 : 1;
          aVal = new Date(aVal);
          bVal = new Date(bVal);
        }
        
        if (sortField === 'differencePercent') {
          aVal = a.fdmsReading > 0 ? (Math.abs(a.difference) / a.fdmsReading) * 100 : 0;
          bVal = b.fdmsReading > 0 ? (Math.abs(b.difference) / b.fdmsReading) * 100 : 0;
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

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const handleCardClick = () => {
    setChartView('category');
    setSelectedCategoryForDrillDown(null);
    
    setTimeout(() => {
      const chartElement = document.getElementById('analytics-chart-comparison');
      if (chartElement) {
        chartElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const handleCategoryBarClick = (clickedData) => {
    const categoryName = clickedData.type;
    setSelectedCategoryForDrillDown(categoryName);
    
    const matchedData = data.comparisonData?.filter(item => item.isMatched) || [];
    const topVehicles = generateTopVehiclesData(categoryName, matchedData);
    
    setData(prev => ({
      ...prev,
      analytics: {
        ...prev.analytics,
        topVehiclesByCategory: topVehicles
      }
    }));
    
    setChartView('vehicles');
  };

  const handleVehicleBarClick = () => {
    setTimeout(() => {
      const tableElement = document.getElementById('data-table-comparison');
      if (tableElement) {
        tableElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const handleBackToCategoryView = () => {
    setChartView('category');
    setSelectedCategoryForDrillDown(null);
  };

  const handleVehicleCategoryChange = (category) => {
    setSelectedVehicleCategory(category);
    setShowAllIncidents(false);
    setCurrentPage(1);
    setChartView('category');
    setSelectedCategoryForDrillDown(null);
  };

  const handleViewAll = () => {
    setShowAllIncidents(true);
    setSelectedVehicleCategory('all');
    setSelectedOwnership('all');
    setSearchQuery('');
    setChartView('category');
    setSelectedCategoryForDrillDown(null);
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

  const calculateDifferencePercent = (item) => {
    return item.fdmsReading > 0 
      ? ((Math.abs(item.difference) / item.fdmsReading) * 100).toFixed(2)
      : '0.00';
  };

  const exportToCSV = (data, filename) => {
    const headers = [
      'Serial No', 'Vehicle Number', 'Vehicle Category', 'Ownership',
      'FDMS Reading (L)', 'Sensor Reading (L)', 'Difference (L)', 'Difference %', 'Location', 'Timestamp'
    ];

    const csvData = data.map(item => [
      item.serialNumber, item.vehicleNumber, item.vehicleCategory, item.ownership,
      item.fdmsReading, item.sensorReading, item.difference, calculateDifferencePercent(item) + '%',
      item.location, formatTimestamp(item.timestamp)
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
        <td>${item.ownership}</td>
        <td>${item.fdmsReading}L</td>
        <td>${item.sensorReading}L</td>
        <td>${item.difference}L</td>
        <td>${calculateDifferencePercent(item)}%</td>
        <td>${item.location}</td>
        <td>${formatTimestamp(item.timestamp)}</td>
      </tr>`).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Fuel Comparison Report (Matched Records Only)</title>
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
        <h1>Fuel Comparison Report (Matched Records Only)</h1>
        <div class="header-info">
          <p><strong>Report Generated:</strong> ${new Date().toLocaleString()}</p>
          <p><strong>Total Matched Records:</strong> ${data.length}</p>
        </div>
        <div class="summary">
          <h3>Summary Statistics:</h3>
          <p><strong>Total FDMS Fuel:</strong> ${data.reduce((sum, item) => sum + (parseFloat(item.fdmsReading) || 0), 0).toLocaleString()}L</p>
          <p><strong>Total Sensor Fuel:</strong> ${data.reduce((sum, item) => sum + (parseFloat(item.sensorReading) || 0), 0).toLocaleString()}L</p>
          <p><strong>Total Difference:</strong> ${data.reduce((sum, item) => sum + (parseFloat(item.difference) || 0), 0).toLocaleString()}L</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>Serial No</th><th>Vehicle Number</th><th>Vehicle Category</th><th>Ownership</th>
              <th>FDMS Reading (L)</th><th>Sensor Reading (L)</th><th>Difference (L)</th><th>Difference %</th><th>Location</th>
              <th>Timestamp</th>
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
        ['Fuel Comparison Report (Matched Records Only)'],
        [`Report Generated: ${new Date().toLocaleString()}`],
        [`Total Matched Records: ${data.length}`],
        [],
        ['Summary Statistics:'],
        [`Total FDMS Fuel: ${data.reduce((sum, item) => sum + (parseFloat(item.fdmsReading) || 0), 0).toLocaleString()}L`],
        [`Total Sensor Fuel: ${data.reduce((sum, item) => sum + (parseFloat(item.sensorReading) || 0), 0).toLocaleString()}L`],
        [`Total Difference: ${data.reduce((sum, item) => sum + (parseFloat(item.difference) || 0), 0).toLocaleString()}L`],
        [],
        ['Serial No', 'Vehicle Number', 'Vehicle Category', 'Ownership', 'FDMS Reading (L)', 
         'Sensor Reading (L)', 'Difference (L)', 'Difference %', 'Location', 'Timestamp'],
        ...data.map(item => [
          item.serialNumber, item.vehicleNumber, item.vehicleCategory, item.ownership,
          item.fdmsReading, item.sensorReading, item.difference, calculateDifferencePercent(item) + '%',
          item.location, formatTimestamp(item.timestamp)
        ])
      ];

      const worksheet = XLSX.utils.aoa_to_sheet(worksheet_data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Fuel Comparison Report');
      XLSX.writeFile(workbook, filename);
      
    } catch (error) {
      console.error('XLS export error:', error);
      alert('XLS export failed. Please install: npm install xlsx');
    }
  };

  const handleExport = async () => {
    if (allFilteredItems.length === 0) {
      alert('No matched data available to export.');
      return;
    }

    setIsExporting(true);
    
    try {
      const exportData = allFilteredItems;
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `fuel-comparison-matched-${timestamp}.${selectedExportFormat}`;
      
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
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Matched Data</h3>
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
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-sm text-green-700">
              <strong>Matched records to export:</strong> {allFilteredItems.length} fuel comparisons
              <br />
              <span className="text-xs">Only records with matching vehicle names and dates will be exported</span>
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

  const allFilteredItems = filteredAndSortedItems();
  const matchedRecords = data.comparisonData?.filter(item => item.isMatched).length || 0;

  const totalVariancePercent = data.totalFdmsFuel > 0
    ? ((Math.abs(data.totalDifference || 0) / data.totalFdmsFuel) * 100).toFixed(2)
    : '0.00';

  return (
    <>
      {/* Summary Cards - Now only showing matched data totals */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div 
          onClick={handleCardClick}
          className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600 mb-2">Total FDMS Fuel</p>
              <p className="text-2xl font-bold text-blue-900">{(data.totalFdmsFuel || 0).toLocaleString()}L</p>
              <p className="text-xs text-blue-600 mt-2">Matched records only</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <BarChart3 className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>
        <div 
          onClick={handleCardClick}
          className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-900 mb-2">Total Sensor Fuel</p>
              <p className="text-2xl font-bold text-green-900">{(data.totalSensorFuel || 0).toLocaleString()}L</p>
              <p className="text-xs text-green-900 mt-2">Matched records only</p>
            </div>
            <div className="w-14 h-14 bg-[#059669] rounded-xl flex items-center justify-center shadow-lg">
              <FileText className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl p-6 border border-red-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-600 mb-2">Total Difference</p>
              <p className="text-2xl font-bold text-red-900">{totalVariancePercent}%</p>
              <p className="text-xs text-red-600 mt-2">FDMS vs Sensor variance</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
              <AlertTriangle className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-6 border border-purple-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-600 mb-2">Matched Records</p>
              <p className="text-2xl font-bold text-purple-900">{matchedRecords}</p>
              <p className="text-xs text-purple-600 mt-2">Vehicle & Date matched</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <Eye className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Chart */}
      <div id="analytics-chart-comparison" className="mb-8">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-lg">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {chartView === 'category' ? 'Fuel Comparison by Vehicle Type (Matched Records Only)' : 
                 `Top 10 Matched Vehicles in ${selectedCategoryForDrillDown} Category`}
              </h3>
              <p className="text-sm text-gray-600">
                {chartView === 'category' ? 'Comparison of fuel dispensed across vehicle categories - showing only matched records' :
                 `Top 10 vehicles by fuel consumption in ${selectedCategoryForDrillDown} category - matched records only`}
              </p>
            </div>
            <div className="flex items-center space-x-3">
              {chartView === 'vehicles' && (
                <button 
                  onClick={handleBackToCategoryView}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2"
                >
                  <span>Back to Categories</span>
                </button>
              )}
              {(selectedVehicleCategory !== 'all' || selectedOwnership !== 'all') && chartView === 'category' && (
                <button 
                  onClick={() => {
                    setSelectedVehicleCategory('all');
                    setSelectedOwnership('all');
                    setChartView('category');
                    setSelectedCategoryForDrillDown(null);
                  }}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium transition-colors"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>
          
          <div style={{ width: '100%', height: '450px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={chartView === 'category' ? (analytics.fuelByVehicleType || []) : (analytics.topVehiclesByCategory || [])} 
                margin={{ top: 60, right: 30, left: 60, bottom: 100 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey={chartView === 'category' ? 'type' : 'vehicleName'}
                  tick={{ fontSize: 12, fill: '#6b7280' }}
                  angle={-45}
                  textAnchor="end"
                  height={90}
                  interval={0}
                  label={{ 
                    value: chartView === 'category' ? 'Vehicle Category' : 'Vehicle Name', 
                    position: 'insideBottom', 
                    offset: -15, 
                    style: { textAnchor: 'middle', fill: '#374151', fontSize: '14px', fontWeight: 'bold' } 
                  }}
                />
                <YAxis 
                  tick={{ fontSize: 12, fill: '#6b7280' }} 
                  label={{ 
                    value: 'Fuel (Liters)', 
                    angle: -90,
                    position: 'insideLeft', 
                    style: { textAnchor: 'middle', fill: '#374151', fontSize: '14px', fontWeight: 'bold' } 
                  }}
                />
                <Tooltip content={chartView === 'category' ? <CategoryTooltip /> : <VehicleTooltip />} />
                <Legend verticalAlign="top" />
                <Bar 
                  dataKey="fdmsReading"
                  fill="#3b82f6"
                  radius={[4, 4, 0, 0]}
                  cursor="pointer"
                  onClick={chartView === 'category' ? handleCategoryBarClick : handleVehicleBarClick}
                  name="FDMS Reading (L)"
                  isAnimationActive={false}
                />
                <Bar 
                  dataKey="sensorReading"
                  fill="#059669"
                  radius={[4, 4, 0, 0]}
                  cursor="pointer"
                  onClick={chartView === 'category' ? handleCategoryBarClick : handleVehicleBarClick}
                  name="Sensor Reading (L)"
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="mt-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-[#059669] rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-white text-xs font-bold">✓</span>
              </div>
              <div>
                <p className="text-sm font-medium text-green-900 mb-1">Matched Data Analytics</p>
                <p className="text-sm text-green-900">
                  This chart shows only records where vehicle names and dates match between FDMS and fuel incidents data. 
                  {chartView === 'category' ? 
                    ' Click on any bar to drill down and view the top 10 vehicles in that category.' :
                    ` Showing top 10 matched vehicles in ${selectedCategoryForDrillDown} category. The table below shows all matched transaction records in this category.`}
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
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search matched records..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full lg:w-64"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          
          {chartView === 'category' && (
            <>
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
            </>
          )}
          
          {chartView === 'vehicles' && (
            <div className="px-3 py-1 bg-green-100 text-green-900 rounded-full text-sm font-medium">
              Matched Records in {selectedCategoryForDrillDown}
            </div>
          )}
          
          {showAllIncidents && (
            <div className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
              All Matched Records
            </div>
          )}
          
          {(selectedVehicleCategory !== 'all' || selectedOwnership !== 'all') && chartView === 'category' && (
            <div className="px-3 py-1 bg-green-100 text-green-900 rounded-full text-sm font-medium">
              Filtered: {[
                selectedVehicleCategory !== 'all' ? selectedVehicleCategory : null,
                selectedOwnership !== 'all' ? selectedOwnership : null
              ].filter(Boolean).join(', ')}
            </div>
          )}

          {/* Match Status Indicator */}
          <div className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
            ✓ Matched Records Only: {matchedRecords}
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <button 
            onClick={handleViewAll}
            className="flex items-center space-x-1 px-4 py-2 text-blue-600 hover:text-blue-800 text-sm font-medium bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span>View All Matched ({allFilteredItems.length})</span>
          </button>
          
          <button 
            onClick={() => setShowExportModal(true)}
            disabled={allFilteredItems.length === 0}
            className="flex items-center space-x-2 px-4 py-2 bg-[#059669] hover:bg-green-800 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm font-medium"
          >
            <Download className="w-4 h-4" />
            <span>Export Matched ({allFilteredItems.length})</span>
          </button>
        </div>
      </div>

      {/* Records Per Page */}
      <div className="flex items-center space-x-2 mb-4">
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

      {/* Data Table */}
      <div id="data-table-comparison" className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        {allFilteredItems.length === 0 ? (
          <div className="p-12 text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Matched Data Found</h3>
            <p className="text-sm text-gray-500">No fuel comparison records with matching vehicle names and dates found. Try adjusting your date range or check if both FDMS and fuel incidents data exist for the selected period.</p>
            <button 
              onClick={handleViewAll}
              className="mt-4 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors"
            >
              View All Matched Records
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-full">
              <thead className="bg-gradient-to-r from-green-50 to-emerald-50 border-b border-green-200">
                <tr>
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('serialNumber')}
                      className="flex items-center space-x-1 text-xs font-bold text-green-700 uppercase tracking-wider hover:text-green-900"
                    >
                      <span>S.No</span>
                      {sortField === 'serialNumber' ? (
                        sortDirection === 'asc' ? (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7" /></svg>
                        ) : (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        )
                      ) : (
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7l5-5 5 5m0 10l-5 5-5-5" /></svg>
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('vehicleNumber')}
                      className="flex items-center space-x-1 text-xs font-bold text-green-700 uppercase tracking-wider hover:text-green-900"
                    >
                      <span>Vehicle Number</span>
                      {sortField === 'vehicleNumber' ? (
                        sortDirection === 'asc' ? (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7" /></svg>
                        ) : (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        )
                      ) : (
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7l5-5 5 5m0 10l-5 5-5-5" /></svg>
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('vehicleCategory')}
                      className="flex items-center space-x-1 text-xs font-bold text-green-700 uppercase tracking-wider hover:text-green-900"
                    >
                      <span>Vehicle Category</span>
                      {sortField === 'vehicleCategory' ? (
                        sortDirection === 'asc' ? (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7" /></svg>
                        ) : (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        )
                      ) : (
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7l5-5 5 5m0 10l-5 5-5-5" /></svg>
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('ownership')}
                      className="flex items-center space-x-1 text-xs font-bold text-green-700 uppercase tracking-wider hover:text-green-900"
                    >
                      <span>Ownership</span>
                      {sortField === 'ownership' ? (
                        sortDirection === 'asc' ? (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7" /></svg>
                        ) : (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        )
                      ) : (
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7l5-5 5 5m0 10l-5 5-5-5" /></svg>
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('fdmsReading')}
                      className="flex items-center space-x-1 text-xs font-bold text-green-700 uppercase tracking-wider hover:text-green-900"
                    >
                      <span>FDMS Reading (L)</span>
                      {sortField === 'fdmsReading' ? (
                        sortDirection === 'asc' ? (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7" /></svg>
                        ) : (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        )
                      ) : (
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7l5-5 5 5m0 10l-5 5-5-5" /></svg>
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('sensorReading')}
                      className="flex items-center space-x-1 text-xs font-bold text-green-900 uppercase tracking-wider hover:text-green-900"
                    >
                      <span>Sensor Reading (L)</span>
                      {sortField === 'sensorReading' ? (
                        sortDirection === 'asc' ? (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7" /></svg>
                        ) : (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        )
                      ) : (
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7l5-5 5 5m0 10l-5 5-5-5" /></svg>
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('difference')}
                      className="flex items-center space-x-1 text-xs font-bold text-green-700 uppercase tracking-wider hover:text-green-900"
                    >
                      <span>Difference (L)</span>
                      {sortField === 'difference' ? (
                        sortDirection === 'asc' ? (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7" /></svg>
                        ) : (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        )
                      ) : (
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7l5-5 5 5m0 10l-5 5-5-5" /></svg>
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('differencePercent')}
                      className="flex items-center space-x-1 text-xs font-bold text-green-700 uppercase tracking-wider hover:text-green-900"
                    >
                      <span>Difference %</span>
                      {sortField === 'differencePercent' ? (
                        sortDirection === 'asc' ? (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7" /></svg>
                        ) : (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        )
                      ) : (
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7l5-5 5 5m0 10l-5 5-5-5" /></svg>
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('location')}
                      className="flex items-center space-x-1 text-xs font-bold text-green-700 uppercase tracking-wider hover:text-green-900"
                    >
                      <span>Location</span>
                      {sortField === 'location' ? (
                        sortDirection === 'asc' ? (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7" /></svg>
                        ) : (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        )
                      ) : (
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7l5-5 5 5m0 10l-5 5-5-5" /></svg>
                      )}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('timestamp')}
                      className="flex items-center space-x-1 text-xs font-bold text-green-700 uppercase tracking-wider hover:text-green-900"
                    >
                      <span>Timestamp</span>
                      {sortField === 'timestamp' ? (
                        sortDirection === 'asc' ? (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 15l7-7 7 7" /></svg>
                        ) : (
                          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" /></svg>
                        )
                      ) : (
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7l5-5 5 5m0 10l-5 5-5-5" /></svg>
                      )}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {allFilteredItems.slice((currentPage - 1) * recordsPerPage, currentPage * recordsPerPage).map((item) => {
                  // Calculate difference percentage
                  const differencePercent = item.fdmsReading > 0 
                    ? ((Math.abs(item.difference) / item.fdmsReading) * 100) 
                    : 0;

                  return (
                    <tr key={`${item.id}-comparison`} className="hover:bg-gradient-to-r hover:from-green-25 hover:to-emerald-25 transition-all duration-200 bg-green-25 border-l-4 border-green-400">
                      <td className="px-6 py-5 whitespace-nowrap">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 rounded-lg flex items-center justify-center border-2 shadow-sm text-green-900 bg-green-50 border-green-200">
                            <BarChart3 className="w-4 h-4" />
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
                      <td className="px-6 py-5 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                          item.ownership === 'Hired' 
                            ? 'bg-orange-100 text-orange-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {item.ownership}
                        </span>
                      </td>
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
                        <div className="bg-red-50 rounded-lg p-3 border border-red-100">
                          <p className="text-sm font-bold text-red-700">{item.difference}L</p>
                        </div>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <div className={`rounded-lg p-3 border ${
                          differencePercent > 10 
                            ? 'bg-red-50 border-red-100' 
                            : differencePercent > 5 
                            ? 'bg-yellow-50 border-yellow-100' 
                            : 'bg-green-50 border-green-100'
                        }`}>
                          <p className={`text-sm font-bold ${
                            differencePercent > 10 
                              ? 'text-red-700' 
                              : differencePercent > 5 
                              ? 'text-yellow-700' 
                              : 'text-green-700'
                          }`}>
                            {differencePercent.toFixed(2)}%
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <div className="flex items-center space-x-1">
                          <MapPin className="w-4 h-4 text-gray-400" />
                          {getGoogleMapsUrl(item.location) ? (
                            <div className="flex items-center space-x-1">
                              <a
                                href={getGoogleMapsUrl(item.location)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm font-semibold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer max-w-xs truncate"
                                title="Click to view on Google Maps"
                              >
                                {item.location}
                              </a>
                              <ExternalLink className="w-3 h-3 text-blue-500" />
                            </div>
                          ) : (
                            <p className="text-sm font-semibold text-gray-900">{item.location}</p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-5 whitespace-nowrap">
                        <div className="flex items-center space-x-2 text-sm text-gray-900">
                          <Clock className="w-4 h-4 text-gray-500" />
                          <span className="font-medium">{formatTimestamp(item.timestamp)}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Pagination Component */}
      <Pagination
        currentPage={currentPage}
        pageSize={recordsPerPage}
        totalItems={allFilteredItems.length}
        onPageChange={setCurrentPage}
        itemName="matched fuel comparisons"
      />

      {/* Footer */}
      <div className="mt-6 pt-4 border-t border-gray-200 flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-2 lg:space-y-0">
        <p className="text-xs text-gray-500">
          Showing <span className="font-semibold">{allFilteredItems.slice((currentPage - 1) * recordsPerPage, currentPage * recordsPerPage).length}</span> of <span className="font-semibold">
            {allFilteredItems.length}
          </span> matched fuel comparisons
          {showAllIncidents && <span className="ml-2 text-blue-600 font-medium">(All matched records displayed)</span>}
          <span className="ml-2 text-green-900 font-medium">• Only matched records shown</span>
        </p>
        <div className="flex items-center space-x-4 text-xs text-gray-500">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-[#059669] rounded-full animate-pulse"></div>
            <span>Matched data monitoring active</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <span>Vehicle & date matching enabled</span>
          </div>
        </div>
      </div>

      {showExportModal && <ExportModal />}
    </>
  );
};

export default FuelIssueComparison;