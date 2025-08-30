import React, { useState, useEffect } from 'react';
import {
  Fuel, Activity, Shield, MapPin, Clock, TrendingUp,
  Download, Eye, Filter, ExternalLink, ArrowUpDown, Search, ChevronLeft, ChevronRight
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const CategoryTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-xl border-l-4 border-l-blue-500">
        <p className="font-semibold text-gray-900 mb-3 text-base">{`Vehicle Type: ${label}`}</p>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Total Fuel:</span>
            <span className="font-semibold text-blue-600">{data.totalFuel?.toLocaleString() || 'N/A'}L</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Transactions:</span>
            <span className="font-semibold text-green-600">{data.transactions || 'N/A'}</span>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-gray-200">
          <p className="text-xs text-blue-600 font-medium">📊 Click to view top 10 vehicles in this category</p>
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
      <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-xl border-l-4 border-l-green-500">
        <p className="font-semibold text-gray-900 mb-3 text-base">{`Vehicle: ${label}`}</p>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Fuel Consumed:</span>
            <span className="font-semibold text-green-600">{data.fuelConsumed?.toLocaleString() || 'N/A'}L</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Transactions:</span>
            <span className="font-semibold text-blue-600">{data.transactions || 'N/A'}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-600">Category:</span>
            <span className="font-semibold text-purple-600">{data.category || 'N/A'}</span>
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-gray-200">
          <p className="text-xs text-green-600 font-medium">🚗 Vehicle details shown in table below</p>
        </div>
      </div>
    );
  }
  return null;
};

const FuelFillings = ({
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
  const [sortField, setSortField] = useState('issuedQty');
  const [sortDirection, setSortDirection] = useState('desc');
  const [showAllIncidents, setShowAllIncidents] = useState(false);
  const [chartView, setChartView] = useState('category');
  const [selectedCategoryForDrillDown, setSelectedCategoryForDrillDown] = useState(null);
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedExportFormat, setSelectedExportFormat] = useState('csv');
  const [isExporting, setIsExporting] = useState(false);
  const [chartData, setChartData] = useState({ categoryData: [], vehicleData: [] });

  // Generate chart data from the transactions data
  useEffect(() => {
    if (!data.transactions || data.transactions.length === 0) {
      setChartData({ categoryData: [], vehicleData: [] });
      return;
    }

    // Generate category-wise data
    const categoryMap = {};
    data.transactions.forEach(transaction => {
      const category = transaction.vehicleCategory || 'UNKNOWN';
      if (!categoryMap[category]) {
        categoryMap[category] = {
          type: category,
          totalFuel: 0,
          transactions: 0
        };
      }
      categoryMap[category].totalFuel += transaction.issuedQty || 0;
      categoryMap[category].transactions += 1;
    });

    const categoryData = Object.values(categoryMap)
      .sort((a, b) => b.totalFuel - a.totalFuel)
      .filter(item => item.totalFuel > 0);

    setChartData({
      categoryData,
      vehicleData: []
    });
  }, [data.transactions]);

  const generateTopVehiclesData = (categoryName, transactionsData) => {
    if (!transactionsData || transactionsData.length === 0) return [];
    
    const vehicleStats = {};
    transactionsData
      .filter(transaction => transaction.vehicleCategory === categoryName)
      .forEach(transaction => {
        const vehicleName = transaction.vehicleNumber;
        if (!vehicleStats[vehicleName]) {
          vehicleStats[vehicleName] = {
            vehicleName,
            category: transaction.vehicleCategory,
            fuelConsumed: 0,
            transactions: 0,
            ownership: transaction.ownership,
            originalData: []
          };
        }
        vehicleStats[vehicleName].fuelConsumed += transaction.issuedQty || 0;
        vehicleStats[vehicleName].transactions += 1;
        vehicleStats[vehicleName].originalData.push(transaction);
      });

    return Object.values(vehicleStats)
      .sort((a, b) => b.fuelConsumed - a.fuelConsumed)
      .slice(0, 10);
  };

  const filterByDateRange = (items) => {
    return items;
  };

  const filteredAndSortedItems = () => {
    let items = chartView === 'vehicles' && selectedCategoryForDrillDown
      ? data.transactions.filter(item => item.vehicleCategory === selectedCategoryForDrillDown).slice(0, 10)
      : data.transactions;

    items = filterByDateRange(items);

    if (!showAllIncidents && chartView === 'category') {
      if (selectedVehicleCategory !== 'all') {
        items = items.filter(item => item.vehicleCategory === selectedVehicleCategory);
      }
      if (selectedOwnership !== 'all') {
        items = items.filter(item => item.ownership === selectedOwnership);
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
          if (aVal === 'NA' && bVal === 'NA') return 0;
          if (aVal === 'NA') return sortDirection === 'asc' ? 1 : -1;
          if (bVal === 'NA') return sortDirection === 'asc' ? -1 : 1;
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

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const handleCardClick = (cardType) => {
    setChartView('category');
    setSelectedCategoryForDrillDown(null);
    
    setTimeout(() => {
      const chartElement = document.getElementById('analytics-chart-filled');
      if (chartElement) {
        chartElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const handleCategoryBarClick = (clickedData) => {
    const categoryName = clickedData.type;
    setSelectedCategoryForDrillDown(categoryName);
    
    const topVehicles = generateTopVehiclesData(categoryName, data.transactions);
    
    // Update chart data for vehicle view
    setChartData(prev => ({
      ...prev,
      vehicleData: topVehicles
    }));
    
    setChartView('vehicles');
  };

  const handleVehicleBarClick = () => {
    setTimeout(() => {
      const tableElement = document.getElementById('data-table-filled');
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

  const exportToCSV = (data, filename) => {
    const headers = [
      'Serial No', 'Vehicle Name', 'Vehicle Category', 'Ownership',
      'Issued Qty (L)', 'Location', 'Timestamp', 'Transaction ID', 'Tag ID', 'Operator ID', 'Status'
    ];

    const csvData = data.map(item => [
      item.serialNumber, item.vehicleNumber, item.vehicleCategory, item.ownership,
      item.issuedQty, item.location, formatTimestamp(item.timestamp),
      item.transactionId, item.tagId, item.operatorId, item.status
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
        <td>${item.issuedQty}L</td>
        <td>${item.location}</td>
        <td>${formatTimestamp(item.timestamp)}</td>
        <td>${item.transactionId}</td>
        <td>${item.tagId}</td>
        <td>${item.operatorId}</td>
        <td>${item.status}</td>
      </tr>`).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Fuel Issue Report</title>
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
        <h1>Fuel Issue Report</h1>
        <div class="header-info">
          <p><strong>Report Generated:</strong> ${new Date().toLocaleString()}</p>
          <p><strong>Total Records:</strong> ${data.length}</p>
        </div>
        <div class="summary">
          <h3>Summary Statistics:</h3>
          <p><strong>Total Fuel Issued:</strong> ${data.reduce((sum, item) => sum + item.issuedQty, 0).toLocaleString()}L</p>
          <p><strong>Total Transactions:</strong> ${data.length}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>Serial No</th><th>Vehicle Name</th><th>Vehicle Category</th><th>Ownership</th>
              <th>Issued Qty (L)</th><th>Location</th><th>Timestamp</th><th>Transaction ID</th>
              <th>Tag ID</th><th>Operator ID</th><th>Status</th>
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
        ['Fuel Issue Report'],
        [`Report Generated: ${new Date().toLocaleString()}`],
        [`Total Records: ${data.length}`],
        [],
        ['Summary Statistics:'],
        [`Total Fuel Issued: ${data.reduce((sum, item) => sum + item.issuedQty, 0).toLocaleString()}L`],
        [`Total Transactions: ${data.length}`],
        [],
        ['Serial No', 'Vehicle Name', 'Vehicle Category', 'Ownership', 'Issued Qty (L)', 
        'Location', 'Timestamp', 'Transaction ID', 'Tag ID', 'Operator ID', 'Status'],
        ...data.map(item => [
          item.serialNumber, item.vehicleNumber, item.vehicleCategory, item.ownership,
          item.issuedQty, item.location, formatTimestamp(item.timestamp),
          item.transactionId, item.tagId, item.operatorId, item.status
        ])
      ];

      const worksheet = XLSX.utils.aoa_to_sheet(worksheet_data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Fuel Issue Report');
      XLSX.writeFile(workbook, filename);
      
    } catch (error) {
      console.error('XLS export error:', error);
      alert('XLS export failed. Please install: npm install xlsx');
    }
  };

  const handleExport = async () => {
    if (allFilteredItems.length === 0) {
      alert('No data available to export.');
      return;
    }

    setIsExporting(true);
    
    try {
      const exportData = allFilteredItems;
      const timestamp = new Date().toISOString().split('T')[0];
      const filename = `fuel-filled-report-${timestamp}.${selectedExportFormat}`;
      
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
              <strong>Records to export:</strong> {allFilteredItems.length} fuel transactions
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
  const totalPages = Math.ceil(allFilteredItems.length / recordsPerPage);
  const startIndex = (currentPage - 1) * recordsPerPage;
  const endIndex = startIndex + recordsPerPage;
  const currentItems = allFilteredItems.slice(startIndex, endIndex);

  // Get the current chart data based on view
  const currentChartData = chartView === 'category' ? chartData.categoryData : chartData.vehicleData;

  const validTransactionCount = data.transactions.filter(transaction => transaction.issuedQty != null && transaction.issuedQty > 0).length;

  return (
    <>
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div 
          onClick={() => handleCardClick('totalFuel')}
          className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600 mb-2">Total Fuel Filled</p>
              <p className="text-3xl font-bold text-blue-900">{data.totalFuelFilled.toLocaleString()}L</p>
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
              <p className="text-3xl font-bold text-green-900">{validTransactionCount}</p>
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
              <p className="text-3xl font-bold text-orange-900">{data.activeVehicles}</p>
              <p className="text-xs text-orange-600 mt-2">Unique vehicles served</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
              <Shield className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Chart */}
      <div id="analytics-chart-filled" className="mb-8">
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-lg">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {chartView === 'category' ? 'Fuel Distribution Analysis by Vehicle Type' : 
                 `Top 10 Vehicles in ${selectedCategoryForDrillDown} Category`}
              </h3>
              <p className="text-sm text-gray-600">
                {chartView === 'category' ? 'Total fuel dispensed across different vehicle categories' :
                 `Top 10 vehicles by fuel consumption in ${selectedCategoryForDrillDown} category - table shows detailed records`}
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
          
          {currentChartData && currentChartData.length > 0 ? (
            <div style={{ width: '100%', height: '450px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={currentChartData} 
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
                  <Bar 
                    dataKey={chartView === 'category' ? 'totalFuel' : 'fuelConsumed'}
                    fill={chartView === 'category' ? '#3b82f6' : '#10b981'}
                    radius={[4, 4, 0, 0]}
                    cursor="pointer"
                    onClick={chartView === 'category' ? handleCategoryBarClick : handleVehicleBarClick}
                    name={chartView === 'category' ? 'Total Fuel (L)' : 'Fuel Consumed (L)'}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex items-center justify-center h-64 bg-gray-50 rounded-lg">
              <div className="text-center">
                <p className="text-gray-600 mb-2">No chart data available</p>
                <p className="text-sm text-gray-500">Chart will appear when data is loaded</p>
              </div>
            </div>
          )}
          
          <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
            <div className="flex items-start space-x-3">
              <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-white text-xs font-bold">ℹ</span>
              </div>
              <div>
                <p className="text-sm font-medium text-blue-900 mb-1">Analytics Insights</p>
                <p className="text-sm text-blue-800">
                  {chartView === 'category' ? 
                    'This chart shows total fuel dispensed by vehicle category in descending order. Click on any bar to drill down and view the top 10 vehicles in that category.' :
                    `Showing top 10 vehicles in ${selectedCategoryForDrillDown} category by fuel consumption. The table below shows detailed transaction records for these vehicles.`}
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
              placeholder="Search fuel transactions..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full lg:w-64"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              disabled={chartView === 'vehicles'}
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
            <div className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
              Showing Top 10 in {selectedCategoryForDrillDown}
            </div>
          )}
          
          {showAllIncidents && (
            <div className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
              Showing All Transactions
            </div>
          )}
          
          {(selectedVehicleCategory !== 'all' || selectedOwnership !== 'all') && chartView === 'category' && (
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
            <Eye className="w-4 h-4" />
            <span>View All ({allFilteredItems.length})</span>
          </button>
          
          <button 
            onClick={() => setShowExportModal(true)}
            disabled={allFilteredItems.length === 0}
            className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm font-medium"
          >
            <Download className="w-4 h-4" />
            <span>Export ({Math.min(allFilteredItems.length, 1000)})</span>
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

      {/* Data Table */}
      <div id="data-table-filled" className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        {currentItems.length === 0 ? (
          <div className="p-12 text-center">
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Found</h3>
            <p className="text-sm text-gray-500">No fuel transactions match your current filter criteria. Try adjusting your filters or clearing them to see more results.</p>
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
                  <th className="px-6 py-4 text-left">
                    <button 
                      onClick={() => handleSort('ownership')}
                      className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                    >
                      <span>Ownership</span>
                      <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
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
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {currentItems.map((item) => (
                  <tr key={`${item.id}-filled`} className="hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-25 transition-all duration-200">
                    <td className="px-6 py-5 whitespace-nowrap">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center border-2 shadow-sm text-green-600 bg-green-50 border-green-200">
                          <Fuel className="w-4 h-4 text-green-500" />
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
                        <p className="text-sm font-bold text-blue-700">{item.issuedQty}L</p>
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
            {chartView === 'vehicles' ? `10 (Top vehicles in ${selectedCategoryForDrillDown})` : data.transactions.length}
          </span> fuel transactions
          {showAllIncidents && <span className="ml-2 text-blue-600 font-medium">(All transactions displayed)</span>}
        </p>
        <div className="flex items-center space-x-4 text-xs text-gray-500">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Real-time monitoring active</span>
          </div>
        </div>
      </div>

      {showExportModal && <ExportModal />}
    </>
  );
};

export default FuelFillings;