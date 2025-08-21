import React, { useState, useEffect, useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Bar, Pie } from 'react-chartjs-2';
import { 
  TrendingUp, 
  Calendar, 
  DollarSign, 
  BarChart3, 
  Activity, 
  Fuel, 
  Truck, 
  AlertTriangle,
  RefreshCw,
  Download,
  Filter,
  Search,
  ArrowUpDown,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  FileText,
  CheckSquare,
  Square,
  ChevronLeft,
  ChevronRight,
  X,
  FilterX,
  ThumbsUp,
  ThumbsDown,
  Minus
} from 'lucide-react';
import { getVarianceForVehicle } from '../Api/FuelApi';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const NormsVsConsumption = () => {
  const [dateRange, setDateRange] = useState('past7days');
  const [customFromDate, setCustomFromDate] = useState('');
  const [customToDate, setCustomToDate] = useState('');
  const [varianceData, setVarianceData] = useState({ kmpl: [], lph: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showCustomCalendar, setShowCustomCalendar] = useState(false);
  const [isDateFilterApplied, setIsDateFilterApplied] = useState(false);
  const [expandedRow, setExpandedRow] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortField, setSortField] = useState('');
  const [sortDirection, setSortDirection] = useState('asc');
  
  // Enhanced states for drill-down functionality
  const [chartType, setChartType] = useState('both');
  const [selectedCategoryForDrillDown, setSelectedCategoryForDrillDown] = useState(null);
  const [drillDownType, setDrillDownType] = useState('');
  const [selectedVehicleForFilter, setSelectedVehicleForFilter] = useState(null);
  const [showTopPerformers, setShowTopPerformers] = useState(false);
  const [selectedRowsForExport, setSelectedRowsForExport] = useState(new Set());
  const [selectAllRows, setSelectAllRows] = useState(false);
  
  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);

  // Date range display
  const [currentDateRange, setCurrentDateRange] = useState({ from: '', to: '' });

  // Export states (following Theft page pattern)
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedExportFormat, setSelectedExportFormat] = useState('csv');
  const [isExporting, setIsExporting] = useState(false);

  // Utility function to calculate date ranges
  const getDateRange = (period) => {
    const today = new Date();
    const fromDate = new Date();
    
    switch(period) {
      case 'past7days':
        fromDate.setDate(today.getDate() - 7);
        break;
      case 'past30days':
        fromDate.setDate(today.getDate() - 30);
        break;
      case 'past90days':
        fromDate.setDate(today.getDate() - 90);
        break;
      default:
        fromDate.setDate(today.getDate() - 7);
    }
    
    return {
      fromDate: formatDateForDisplay(fromDate),
      toDate: formatDateForDisplay(today)
    };
  };

  const formatDateForDisplay = (date) => {
    return date.toISOString().split('T')[0];
  };

  const formatDate = (dateStr) => {
    if (!dateStr || dateStr === 'NA') return 'NA';
    try {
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

  const getEffectiveDateRange = () => {
    if (dateRange === 'custom' && isDateFilterApplied && customFromDate && customToDate) {
      return {
        fromDate: customFromDate,
        toDate: customToDate
      };
    }
    return getDateRange(dateRange);
  };

  // Export helper functions (following Theft page pattern)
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
      'Vehicle Name', 'Category', 'Norms Value', 'Consumed Value',
      'Variance', 'Performance Status'
    ];

    const csvData = data.map(item => [
      item.vehicleName, item.vehicleCategory, item.normsValue, item.consumedValue,
      item.varianceValue,
      parseFloat(item.varianceValue) < -0.5 ? 'Under-performing' :
      parseFloat(item.varianceValue) > 0.5 ? 'Over-performing' : 'Well-performing'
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
        <td>${item.vehicleName}</td>
        <td>${item.vehicleCategory}</td>
        <td>${item.normsValue}</td>
        <td>${item.consumedValue}</td>
        <td class="${parseFloat(item.varianceValue) < 0 ? 'negative' : 'positive'}">${item.varianceValue}</td>
        <td class="${parseFloat(item.varianceValue) < -0.5 ? 'negative' : parseFloat(item.varianceValue) > 0.5 ? 'positive' : 'neutral'}">
          ${parseFloat(item.varianceValue) < -0.5 ? 'Under-performing' :
            parseFloat(item.varianceValue) > 0.5 ? 'Over-performing' : 'Well-performing'}
        </td>
      </tr>`).join('');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Norms vs Consumption Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #2563eb; text-align: center; }
          .header-info { background: #f3f4f6; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #2563eb; color: white; }
          tr:nth-child(even) { background-color: #f9f9f9; }
          .positive { color: #059669; font-weight: bold; }
          .negative { color: #dc2626; font-weight: bold; }
          .neutral { color: #6b7280; font-weight: bold; }
          .summary { background: #ecfdf5; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
        </style>
      </head>
      <body>
        <h1>Norms vs Consumption Report</h1>
        <div class="header-info">
          <p><strong>Report Generated:</strong> ${new Date().toLocaleString()}</p>
          <p><strong>Date Range:</strong> ${formatDate(currentDateRange.from)} to ${formatDate(currentDateRange.to)}</p>
          <p><strong>Total Records:</strong> ${data.length}</p>
          <p><strong>KMPL Records:</strong> ${varianceData.kmpl?.length || 0}</p>
          <p><strong>LPH Records:</strong> ${varianceData.lph?.length || 0}</p>
        </div>
        <div class="summary">
          <h3>Summary Statistics:</h3>
          <p><strong>Under Performing:</strong> ${data.filter(item => parseFloat(item.varianceValue) < -0.5).length}</p>
          <p><strong>Well Performing:</strong> ${data.filter(item => parseFloat(item.varianceValue) >= -0.5 && parseFloat(item.varianceValue) <= 0.5).length}</p>
          <p><strong>Over Performing:</strong> ${data.filter(item => parseFloat(item.varianceValue) > 0.5).length}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>Vehicle Name</th><th>Category</th><th>Norms Value</th><th>Consumed Value</th>
              <th>Variance</th><th>Performance Status</th>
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
        ['Norms vs Consumption Report'],
        [`Report Generated: ${new Date().toLocaleString()}`],
        [`Date Range: ${formatDate(currentDateRange.from)} to ${formatDate(currentDateRange.to)}`],
        [`Total Records: ${data.length}`],
        [`KMPL Records: ${varianceData.kmpl?.length || 0}`],
        [`LPH Records: ${varianceData.lph?.length || 0}`],
        [],
        ['Summary Statistics:'],
        [`Under Performing: ${data.filter(item => parseFloat(item.varianceValue) < -0.5).length}`],
        [`Well Performing: ${data.filter(item => parseFloat(item.varianceValue) >= -0.5 && parseFloat(item.varianceValue) <= 0.5).length}`],
        [`Over Performing: ${data.filter(item => parseFloat(item.varianceValue) > 0.5).length}`],
        [],
        ['Vehicle Name', 'Category', 'Norms Value', 'Consumed Value', 'Variance', 'Performance Status'],
        ...data.map(item => [
          item.vehicleName, item.vehicleCategory, item.normsValue, item.consumedValue,
          item.varianceValue,
          parseFloat(item.varianceValue) < -0.5 ? 'Under-performing' :
          parseFloat(item.varianceValue) > 0.5 ? 'Over-performing' : 'Well-performing'
        ])
      ];

      const worksheet = XLSX.utils.aoa_to_sheet(worksheet_data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Norms vs Consumption');
      XLSX.writeFile(workbook, filename);
      
    } catch (error) {
      console.error('XLS export error:', error);
      alert('XLS export failed. Please install: npm install xlsx');
    }
  };

  const handleExport = async () => {
    if (getFilteredData().length === 0) {
      alert('No data available to export.');
      return;
    }

    setIsExporting(true);
    
    try {
      const exportData = getFilteredData();
      const timestamp = new Date().toISOString().split('T')[0];
      
      let filename;
      
      switch (selectedExportFormat) {
        case 'csv':
          filename = `norms-vs-consumption-${timestamp}.csv`;
          exportToCSV(exportData, filename);
          break;
        case 'html':
          filename = `norms-vs-consumption-${timestamp}.html`;
          exportToHTML(exportData, filename);
          break;
        case 'xls':
          filename = `norms-vs-consumption-${timestamp}.xlsx`;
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

  // Enhanced chart data processing
  const processKMPLData = () => {
    if (!varianceData.kmpl || varianceData.kmpl.length === 0) return null;

    const categoryTotals = {};
    
    varianceData.kmpl.forEach(item => {
      const category = item.vehicleCategory;
      if (!categoryTotals[category]) {
        categoryTotals[category] = {
          norms: 0,
          consumed: 0,
          count: 0,
          vehicles: []
        };
      }
      
      categoryTotals[category].norms += parseFloat(item.normsValue || 0);
      categoryTotals[category].consumed += parseFloat(item.consumedValue || 0);
      categoryTotals[category].count += 1;
      categoryTotals[category].vehicles.push(item);
    });

    const categories = Object.keys(categoryTotals);
    const normsData = categories.map(cat => categoryTotals[cat].norms);
    const consumedData = categories.map(cat => categoryTotals[cat].consumed);

    return {
      labels: categories,
      datasets: [
        {
          label: 'Norms Value',
          data: normsData,
          backgroundColor: 'rgba(34, 197, 94, 0.8)',
          borderColor: 'rgba(34, 197, 94, 1)',
          borderWidth: 1,
        },
        {
          label: 'Consumed Value',
          data: consumedData,
          backgroundColor: 'rgba(239, 68, 68, 0.8)',
          borderColor: 'rgba(239, 68, 68, 1)',
          borderWidth: 1,
        }
      ],
      categoryTotals
    };
  };

  const processLPHData = () => {
    if (!varianceData.lph || varianceData.lph.length === 0) return null;

    const categoryTotals = {};
    
    varianceData.lph.forEach(item => {
      const category = item.vehicleCategory;
      if (!categoryTotals[category]) {
        categoryTotals[category] = {
          norms: 0,
          consumed: 0,
          vehicles: []
        };
      }
      
      categoryTotals[category].norms += parseFloat(item.normsValue || 0);
      categoryTotals[category].consumed += parseFloat(item.consumedValue || 0);
      categoryTotals[category].vehicles.push(item);
    });

    const categories = Object.keys(categoryTotals);
    const normsData = categories.map(cat => categoryTotals[cat].norms);
    const consumedData = categories.map(cat => categoryTotals[cat].consumed);

    return {
      labels: categories,
      datasets: [
        {
          label: 'Norms Value (LPH)',
          data: normsData,
          backgroundColor: 'rgba(59, 130, 246, 0.8)',
          borderColor: 'rgba(59, 130, 246, 1)',
          borderWidth: 1,
        },
        {
          label: 'Consumed Value (LPH)',
          data: consumedData,
          backgroundColor: 'rgba(245, 158, 11, 0.8)',
          borderColor: 'rgba(245, 158, 11, 1)',
          borderWidth: 1,
        }
      ],
      categoryTotals
    };
  };

  // Enhanced drill-down data processing
  const getDrillDownData = (category, type) => {
    const dataSource = type === 'kmpl' ? varianceData.kmpl : varianceData.lph;
    const categoryData = dataSource?.filter(item => item.vehicleCategory === category) || [];
    
    // Sort by variance
    const sortedData = [...categoryData].sort((a, b) => {
      return parseFloat(a.varianceValue) - parseFloat(b.varianceValue);
    });
    
    const underPerforming = sortedData.slice(0, 5);
    const overPerforming = sortedData.slice(-5).reverse();
    
    const createChartData = (vehicles, label) => ({
      labels: vehicles.map(v => v.vehicleName),
      datasets: [{
        label: `${label} - Variance`,
        data: vehicles.map(v => parseFloat(v.varianceValue)),
        backgroundColor: vehicles.map(v => 
          parseFloat(v.varianceValue) < 0 ? 'rgba(239, 68, 68, 0.8)' : 'rgba(34, 197, 94, 0.8)'
        ),
        borderColor: vehicles.map(v => 
          parseFloat(v.varianceValue) < 0 ? 'rgba(239, 68, 68, 1)' : 'rgba(34, 197, 94, 1)'
        ),
        borderWidth: 1,
      }]
    });

    return {
      underPerforming: createChartData(underPerforming, 'Under Performing'),
      overPerforming: createChartData(overPerforming, 'Over Performing'),
      underPerformingData: underPerforming,
      overPerformingData: overPerforming,
      allCategoryData: categoryData
    };
  };

  // Calculate performance metrics for dynamic cards
  const getPerformanceMetrics = () => {
    let dataToAnalyze = [];
    
    // Get the appropriate data based on chart type
    if (chartType === 'both') {
      dataToAnalyze = [...(varianceData.kmpl || []), ...(varianceData.lph || [])];
    } else if (chartType === 'kmpl') {
      dataToAnalyze = varianceData.kmpl || [];
    } else if (chartType === 'lph') {
      dataToAnalyze = varianceData.lph || [];
    }

    // Categorize performance based on the filtered data
    const underPerforming = dataToAnalyze.filter(item => parseFloat(item.varianceValue) < -0.5);
    const overPerforming = dataToAnalyze.filter(item => parseFloat(item.varianceValue) > 0.5);
    const wellPerforming = dataToAnalyze.filter(item => 
      parseFloat(item.varianceValue) >= -0.5 && parseFloat(item.varianceValue) <= 0.5
    );

    return {
      total: dataToAnalyze.length,
      underPerforming: underPerforming.length,
      overPerforming: overPerforming.length,
      wellPerforming: wellPerforming.length,
      // These should show individual totals regardless of chart type selection
      kmplTotal: varianceData.kmpl?.length || 0,
      lphTotal: varianceData.lph?.length || 0,
      // For the performance breakdown in cards, use the filtered data
      filteredTotal: dataToAnalyze.length
    };
  };

  const fetchVarianceData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { fromDate, toDate } = getEffectiveDateRange();
      
      // Update current date range for display
      setCurrentDateRange({ from: fromDate, to: toDate });
      
      if (!fromDate || !toDate) {
        setError('Please select valid from and to dates');
        return;
      }

      console.log('📅 Fetching variance data for:', { fromDate, toDate, dateRange });
      
      const data = await getVarianceForVehicle(fromDate, toDate);
      
      console.log('📊 API Response:', data);
      
      // Only keep KMPL and LPH data, remove other
      setVarianceData({
        kmpl: data.kmpl || [],
        lph: data.lph || []
      });
    } catch (err) {
      console.error('❌ Error fetching variance data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const { fromDate, toDate } = getEffectiveDateRange();
    if (fromDate && toDate) {
      fetchVarianceData();
    }
  }, [dateRange, customFromDate, customToDate, isDateFilterApplied]);

  // Enhanced filter and search data with drill-down support
  const getFilteredData = () => {
    // Only use KMPL and LPH data, exclude other
    let allData = [...(varianceData.kmpl || []), ...(varianceData.lph || [])];
    
    // Apply drill-down filters first
    if (selectedVehicleForFilter) {
      // If a specific vehicle is selected, show only that vehicle
      allData = allData.filter(item => item.vehicleName === selectedVehicleForFilter);
    } else if (selectedCategoryForDrillDown && showTopPerformers) {
      // If showing top performers, show top 5 under and over performing vehicles
      const drillDownData = getDrillDownData(selectedCategoryForDrillDown, drillDownType);
      const topPerformers = [...drillDownData.underPerformingData, ...drillDownData.overPerformingData];
      allData = allData.filter(item => 
        topPerformers.some(topItem => topItem.vehicleName === item.vehicleName)
      );
    }
    
    // Apply category filter (this should work independently)
    if (selectedCategory !== 'all') {
      allData = allData.filter(item => item.vehicleCategory === selectedCategory);
    }
    
    // Apply search filter
    if (searchQuery) {
      allData = allData.filter(item => 
        item.vehicleName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.vehicleCategory?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply sorting
    if (sortField) {
      allData.sort((a, b) => {
        let aVal = a[sortField];
        let bVal = b[sortField];
        
        if (typeof aVal === 'string') {
          aVal = aVal.toLowerCase();
          bVal = bVal.toLowerCase();
        } else {
          aVal = parseFloat(aVal) || 0;
          bVal = parseFloat(bVal) || 0;
        }
        
        if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return allData;
  };

  // Pagination logic
  const paginatedData = useMemo(() => {
    const filtered = getFilteredData();
    const startIndex = (currentPage - 1) * recordsPerPage;
    const endIndex = startIndex + recordsPerPage;
    return filtered.slice(startIndex, endIndex);
  }, [varianceData, selectedCategory, searchQuery, sortField, sortDirection, currentPage, recordsPerPage, selectedCategoryForDrillDown, showTopPerformers, selectedVehicleForFilter]);

  const totalPages = Math.ceil(getFilteredData().length / recordsPerPage);

  // Enhanced chart click handlers
  const handleChartClick = (event, elements, type) => {
    if (elements.length > 0) {
      const clickedIndex = elements[0].index;
      const chartData = type === 'kmpl' ? processKMPLData() : processLPHData();
      const category = chartData.labels[clickedIndex];
      
      setSelectedCategoryForDrillDown(category);
      setDrillDownType(type);
      setShowTopPerformers(true);
      setSelectedVehicleForFilter(null);
      setCurrentPage(1);
    }
  };

  // Handle vehicle selection from drill-down charts
  const handleVehicleClick = (event, elements, performanceData) => {
    if (elements.length > 0) {
      const clickedIndex = elements[0].index;
      const vehicleName = event.chart.data.labels[clickedIndex];
      
      setSelectedVehicleForFilter(vehicleName);
      setShowTopPerformers(false);
      setSearchQuery('');
      setCurrentPage(1);
    }
  };

  // Navigate back to category view from vehicle view
  const backToCategoryView = () => {
    setSelectedVehicleForFilter(null);
    setShowTopPerformers(true);
    setCurrentPage(1);
  };

  // Navigate back to overview from drill-down
  const backToOverview = () => {
    setSelectedCategoryForDrillDown(null);
    setDrillDownType('');
    setShowTopPerformers(false);
    setSelectedVehicleForFilter(null);
    setCurrentPage(1);
  };

  // Clear all filters
  const clearAllFilters = () => {
    setSelectedCategoryForDrillDown(null);
    setDrillDownType('');
    setShowTopPerformers(false);
    setSelectedVehicleForFilter(null);
    setSelectedCategory('all');
    setSearchQuery('');
    setCurrentPage(1);
  };

  // Clear table filters only (keep chart drill-down state)
  const clearTableFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setCurrentPage(1);
  };

  // Row selection handlers
  const handleRowSelect = (vehicleName, isSelected) => {
    const newSelection = new Set(selectedRowsForExport);
    if (isSelected) {
      newSelection.add(vehicleName);
    } else {
      newSelection.delete(vehicleName);
    }
    setSelectedRowsForExport(newSelection);
    setSelectAllRows(false);
  };

  const handleSelectAll = () => {
    if (selectAllRows) {
      setSelectedRowsForExport(new Set());
    } else {
      const allVehicleNames = new Set(paginatedData.map(item => item.vehicleName));
      setSelectedRowsForExport(allVehicleNames);
    }
    setSelectAllRows(!selectAllRows);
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
    if (field === 'from') setCustomFromDate(value);
    if (field === 'to') setCustomToDate(value);
    setIsDateFilterApplied(false);
  };

  const applyDateFilter = () => {
    if (customFromDate && customToDate) {
      setIsDateFilterApplied(true);
      setShowCustomCalendar(false);
    }
  };

  const clearDateFilter = () => {
    setCustomFromDate('');
    setCustomToDate('');
    setIsDateFilterApplied(false);
    setDateRange('past7days');
    setShowCustomCalendar(false);
  };

  // Export Modal Component (following Theft page pattern)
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
              <strong>Records to export:</strong> {getFilteredData().length} variance records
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

  const kmplChartData = processKMPLData();
  const lphChartData = processLPHData();
  const filteredData = getFilteredData();
  const performanceMetrics = getPerformanceMetrics();
  
  // All categories for dropdown (only from KMPL and LPH data)
  const allCategories = [...new Set([...(varianceData.kmpl || []), ...(varianceData.lph || [])]
    .map(item => item.vehicleCategory).filter(Boolean))];

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: 'Norms vs Consumption Analysis'
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    }
  };

  const drillDownChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
      },
      title: {
        display: true,
        text: `Top 5 Vehicles Performance - ${selectedCategoryForDrillDown}`
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 space-y-4 lg:space-y-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
            <BarChart3 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Norms vs Consumption Dashboard</h2>
            <div className="text-sm text-gray-500 flex items-center">
              <span>Real-time fuel efficiency monitoring</span>
              <span className="ml-2 inline-flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-1 inline-block"></span>
                <span>Live</span>
              </span>
            </div>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          {/* Chart Type Selector */}
          <select 
            value={chartType}
            onChange={(e) => {
              setChartType(e.target.value);
              clearAllFilters();
            }}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="both">Both Charts</option>
            <option value="kmpl">KMPL Only</option>
            <option value="lph">LPH Only</option>
          </select>

          <select 
            value={dateRange}
            onChange={(e) => {
              setDateRange(e.target.value);
              if (e.target.value !== 'custom') {
                setShowCustomCalendar(false);
                setIsDateFilterApplied(false);
              }
            }}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="past7days">Past 7 days</option>
            <option value="past30days">Past 30 days</option>
            <option value="past90days">Past 90 days</option>
            <option value="custom">Custom Range</option>
          </select>
          
          {dateRange === 'custom' && (
            <button 
              onClick={() => setShowCustomCalendar(!showCustomCalendar)}
              className="flex items-center space-x-1 px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 transition-colors"
            >
              <Calendar className="w-4 h-4" />
              <span>Select Dates</span>
            </button>
          )}
          
          <button 
            onClick={fetchVarianceData}
            disabled={loading}
            className="flex items-center space-x-1 px-3 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white rounded-lg text-sm font-medium transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Date Range Display (following Theft page pattern) */}
      {currentDateRange.from && currentDateRange.to && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-700">Date Range:</span>
            <span className="text-sm font-bold text-blue-900">
              {formatDate(currentDateRange.from)} to {formatDate(currentDateRange.to)}
            </span>
            <span className="text-xs text-blue-600">
              ({dateRange === 'custom' ? 'Custom Range' : dateRange.replace('past', '').replace('days', ' days')})
            </span>
          </div>
        </div>
      )}

      {/* Custom Date Range Picker */}
      {showCustomCalendar && dateRange === 'custom' && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
              <input
                type="date"
                value={customFromDate}
                onChange={(e) => handleDateRangeChange('from', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
              <input
                type="date"
                value={customToDate}
                onChange={(e) => handleDateRangeChange('to', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex space-x-3">
              <button
                onClick={applyDateFilter}
                disabled={!customFromDate || !customToDate}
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

      {/* Loading and Error States */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Loading variance data...</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          <div className="flex items-center justify-between">
            <span>❌ Error: {error}</span>
            <button 
              onClick={fetchVarianceData}
              className="ml-4 px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600 transition-colors"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {!loading && !error && (
        <>
          {/* Dynamic Responsive Summary Cards - Only KMPL, LPH, and Current View */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {/* KMPL Records Card */}
            {(chartType === 'both' || chartType === 'kmpl') && (
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm font-medium text-blue-600 mb-2">KMPL Records</p>
                    <p className="text-3xl font-bold text-blue-900">{performanceMetrics.kmplTotal}</p>
                  </div>
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                    <Truck className="w-7 h-7 text-white" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center text-red-600">
                      <ThumbsDown className="w-3 h-3 mr-1" />
                      Under Performing
                    </span>
                    <span className="font-semibold text-red-700">
                      {chartType === 'kmpl' ? 
                        (varianceData.kmpl || []).filter(item => parseFloat(item.varianceValue) < -0.5).length :
                        performanceMetrics.underPerforming}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center text-gray-600">
                      <Minus className="w-3 h-3 mr-1" />
                      Well Performing
                    </span>
                    <span className="font-semibold text-gray-700">
                      {chartType === 'kmpl' ? 
                        (varianceData.kmpl || []).filter(item => parseFloat(item.varianceValue) >= -0.5 && parseFloat(item.varianceValue) <= 0.5).length :
                        performanceMetrics.wellPerforming}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center text-green-600">
                      <ThumbsUp className="w-3 h-3 mr-1" />
                      Over Performing
                    </span>
                    <span className="font-semibold text-green-700">
                      {chartType === 'kmpl' ? 
                        (varianceData.kmpl || []).filter(item => parseFloat(item.varianceValue) > 0.5).length :
                        performanceMetrics.overPerforming}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* LPH Records Card */}
            {(chartType === 'both' || chartType === 'lph') && (
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm font-medium text-green-600 mb-2">LPH Records</p>
                    <p className="text-3xl font-bold text-green-900">{performanceMetrics.lphTotal}</p>
                  </div>
                  <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                    <Activity className="w-7 h-7 text-white" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center text-red-600">
                      <ThumbsDown className="w-3 h-3 mr-1" />
                      Under Performing
                    </span>
                    <span className="font-semibold text-red-700">
                      {chartType === 'lph' ? 
                        (varianceData.lph || []).filter(item => parseFloat(item.varianceValue) < -0.5).length :
                        performanceMetrics.underPerforming}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center text-gray-600">
                      <Minus className="w-3 h-3 mr-1" />
                      Well Performing
                    </span>
                    <span className="font-semibold text-gray-700">
                      {chartType === 'lph' ? 
                        (varianceData.lph || []).filter(item => parseFloat(item.varianceValue) >= -0.5 && parseFloat(item.varianceValue) <= 0.5).length :
                        performanceMetrics.wellPerforming}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center text-green-600">
                      <ThumbsUp className="w-3 h-3 mr-1" />
                      Over Performing
                    </span>
                    <span className="font-semibold text-green-700">
                      {chartType === 'lph' ? 
                        (varianceData.lph || []).filter(item => parseFloat(item.varianceValue) > 0.5).length :
                        performanceMetrics.overPerforming}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Current View Card */}
            <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-6 border border-orange-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-orange-600 mb-2">Current View</p>
                  <p className="text-3xl font-bold text-orange-900">{filteredData.length}</p>
                  <p className="text-xs text-orange-600 mt-2 flex items-center">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    Filtered results
                  </p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                  <BarChart3 className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>
          </div>

          {/* Enhanced Navigation and Filter Status - Moved after cards */}
          {(selectedCategoryForDrillDown || selectedVehicleForFilter || searchQuery || selectedCategory !== 'all') && (
            <div className="mb-6 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="text-lg font-semibold text-indigo-800">
                    🔍 Current View:
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedVehicleForFilter && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        🚛 Vehicle: {selectedVehicleForFilter}
                      </span>
                    )}
                    {selectedCategoryForDrillDown && showTopPerformers && !selectedVehicleForFilter && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        📊 Top Performers: {selectedCategoryForDrillDown} ({drillDownType?.toUpperCase()})
                      </span>
                    )}
                    {selectedCategory !== 'all' && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                        🏷️ Category: {selectedCategory}
                      </span>
                    )}
                    {searchQuery && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        🔍 Search: "{searchQuery}"
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {/* Navigation buttons */}
                  {selectedVehicleForFilter && selectedCategoryForDrillDown && (
                    <button 
                      onClick={backToCategoryView}
                      className="flex items-center space-x-1 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back to Top 5</span>
                    </button>
                  )}
                  {selectedCategoryForDrillDown && (
                    <button 
                      onClick={backToOverview}
                      className="flex items-center space-x-1 px-3 py-2 bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back to Overview</span>
                    </button>
                  )}
                  <button 
                    onClick={clearAllFilters}
                    className="flex items-center space-x-1 px-3 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-colors"
                  >
                    <FilterX className="w-4 h-4" />
                    <span>Clear All</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Charts Section */}
          {!selectedCategoryForDrillDown ? (
            <div className={`grid grid-cols-1 ${(chartType === 'both' && kmplChartData && lphChartData) ? 'lg:grid-cols-2' : ''} gap-8 mb-8`}>
              {/* KMPL Chart */}
              {(chartType === 'both' || chartType === 'kmpl') && kmplChartData && (
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-lg">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Truck className="w-5 h-5 mr-2 text-blue-600" />
                    KMPL Analysis
                    <span className="text-sm font-normal text-gray-500 ml-2">(Click bars to drill down)</span>
                  </h3>
                  <div className="h-80">
                    <Bar 
                      data={kmplChartData} 
                      options={{
                        ...chartOptions,
                        onClick: (event, elements) => handleChartClick(event, elements, 'kmpl')
                      }} 
                    />
                  </div>
                </div>
              )}

              {/* LPH Chart */}
              {(chartType === 'both' || chartType === 'lph') && lphChartData && (
                <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-lg">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Activity className="w-5 h-5 mr-2 text-green-600" />
                    LPH Analysis
                    <span className="text-sm font-normal text-gray-500 ml-2">(Click bars to drill down)</span>
                  </h3>
                  <div className="h-80">
                    <Bar 
                      data={lphChartData} 
                      options={{
                        ...chartOptions,
                        onClick: (event, elements) => handleChartClick(event, elements, 'lph')
                      }} 
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Drill-down Charts */
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              {(() => {
                const drillDownData = getDrillDownData(selectedCategoryForDrillDown, drillDownType);
                return (
                  <>
                    {/* Under Performing Chart */}
                    <div className="bg-white p-6 rounded-xl border border-red-200 shadow-lg">
                      <h3 className="text-lg font-semibold text-red-800 mb-4 flex items-center">
                        <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
                        Top 5 Under Performing
                        <span className="text-sm font-normal text-gray-500 ml-2">(Click bars to filter vehicle)</span>
                      </h3>
                      <div className="h-80">
                        <Bar 
                          data={drillDownData.underPerforming} 
                          options={{
                            ...drillDownChartOptions,
                            onClick: (event, elements) => handleVehicleClick(event, elements, drillDownData.underPerformingData)
                          }} 
                        />
                      </div>
                    </div>

                    {/* Over Performing Chart */}
                    <div className="bg-white p-6 rounded-xl border border-green-200 shadow-lg">
                      <h3 className="text-lg font-semibold text-green-800 mb-4 flex items-center">
                        <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
                        Top 5 Over Performing
                        <span className="text-sm font-normal text-gray-500 ml-2">(Click bars to filter vehicle)</span>
                      </h3>
                      <div className="h-80">
                        <Bar 
                          data={drillDownData.overPerforming} 
                          options={{
                            ...drillDownChartOptions,
                            onClick: (event, elements) => handleVehicleClick(event, elements, drillDownData.overPerformingData)
                          }} 
                        />
                      </div>
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {/* No Charts Message */}
          {!kmplChartData && !lphChartData && (
            <div className="bg-gray-50 rounded-xl p-12 text-center mb-8">
              <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Chart Data Available</h3>
              <p className="text-sm text-gray-500">
                No data available for the selected date range. Try selecting a different date range or check if vehicles were active during this period.
              </p>
            </div>
          )}

          {/* Table Controls */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 space-y-4 lg:space-y-0">
            <div className="flex flex-wrap items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search vehicles..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full lg:w-64"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>
              
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Category:</span>
                <select 
                  value={selectedCategory}
                  onChange={(e) => {
                    setSelectedCategory(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="all">All Categories</option>
                  {allCategories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700">Per page:</span>
                <select 
                  value={recordsPerPage}
                  onChange={(e) => {
                    setRecordsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                </select>
              </div>

              {/* Clear Table Filters Button */}
              {(selectedCategory !== 'all' || searchQuery) && (
                <button 
                  onClick={clearTableFilters}
                  className="flex items-center space-x-1 px-3 py-2 bg-orange-500 hover:bg-orange-600 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  <FilterX className="w-4 h-4" />
                  <span>Clear Table Filters</span>
                </button>
              )}
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowExportModal(true)}
                disabled={loading || filteredData.length === 0}
                className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Export ({Math.min(filteredData.length, 1000)})</span>
              </button>
              
              <div className="text-sm text-gray-600">
                Showing {paginatedData.length} of {filteredData.length} records
              </div>
            </div>
          </div>

          {/* Data Table */}
          <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
            {filteredData.length === 0 ? (
              <div className="p-12 text-center">
                <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Found</h3>
                <p className="text-sm text-gray-500">
                  No records match your current filters. Try adjusting your search criteria or date range.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-full">
                  <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left">
                        <button
                          onClick={handleSelectAll}
                          className="flex items-center space-x-2 hover:text-gray-800"
                        >
                          {selectAllRows ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button 
                          onClick={() => handleSort('vehicleName')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span>Vehicle Name</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Category</span>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button 
                          onClick={() => handleSort('normsValue')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span>Norms Value</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button 
                          onClick={() => handleSort('consumedValue')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span>Consumed Value</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button 
                          onClick={() => handleSort('varianceValue')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span>Variance</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {paginatedData.map((item, index) => (
                      <React.Fragment key={`${item.vehicleName}-${index}`}>
                        <tr className={`hover:bg-gradient-to-r hover:from-gray-50 hover:to-gray-25 transition-all duration-200 ${
                          selectedVehicleForFilter === item.vehicleName ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                        }`}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <button
                              onClick={() => handleRowSelect(item.vehicleName, !selectedRowsForExport.has(item.vehicleName))}
                              className="hover:text-gray-800"
                            >
                              {selectedRowsForExport.has(item.vehicleName) ? 
                                <CheckSquare className="w-4 h-4 text-blue-600" /> : 
                                <Square className="w-4 h-4" />
                              }
                            </button>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                                <Truck className="w-5 h-5 text-blue-600" />
                              </div>
                              <div>
                                <p className={`text-sm font-semibold ${
                                  selectedVehicleForFilter === item.vehicleName ? 'text-blue-900' : 'text-gray-900'
                                }`}>
                                  {item.vehicleName}
                                </p>
                                {selectedVehicleForFilter === item.vehicleName && (
                                  <p className="text-xs text-blue-600 font-medium">🎯 Selected Vehicle</p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              selectedVehicleForFilter === item.vehicleName 
                                ? 'bg-blue-200 text-blue-900' 
                                : 'bg-blue-100 text-blue-800'
                            }`}>
                              {item.vehicleCategory}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-semibold text-gray-900">{item.normsValue}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm font-semibold text-gray-900">{item.consumedValue}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              parseFloat(item.varianceValue) < -0.5 
                                ? 'bg-red-100 text-red-800' 
                                : parseFloat(item.varianceValue) > 0.5 
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-100 text-gray-800'
                            }`}>
                              {item.varianceValue}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <button 
                              onClick={() => setExpandedRow(expandedRow === index ? null : index)}
                              className="text-gray-500 hover:text-gray-700 transition-colors"
                            >
                              {expandedRow === index ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                            </button>
                          </td>
                        </tr>
                        {expandedRow === index && (
                          <tr className="bg-gray-50">
                            <td colSpan="7" className="px-6 py-6">
                              <div className="bg-white rounded-lg p-4 border border-gray-200">
                                <h4 className="text-sm font-semibold text-gray-800 mb-3">Vehicle Details</h4>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                  <div>
                                    <span className="font-medium text-gray-600">Vehicle Name:</span>
                                    <p className="text-gray-900">{item.vehicleName}</p>
                                  </div>
                                  <div>
                                    <span className="font-medium text-gray-600">Category:</span>
                                    <p className="text-gray-900">{item.vehicleCategory}</p>
                                  </div>
                                  <div>
                                    <span className="font-medium text-gray-600">Efficiency Status:</span>
                                    <p className={`font-semibold ${
                                      parseFloat(item.varianceValue) < -0.5 
                                        ? 'text-red-600' 
                                        : parseFloat(item.varianceValue) > 0.5 
                                          ? 'text-green-600'
                                          : 'text-gray-600'
                                    }`}>
                                      {parseFloat(item.varianceValue) < -0.5 
                                        ? 'Under-performing' 
                                        : parseFloat(item.varianceValue) > 0.5 
                                          ? 'Over-performing'
                                          : 'Well-performing'}
                                    </p>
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
              <div className="text-sm text-gray-600">
                Showing {((currentPage - 1) * recordsPerPage) + 1} to {Math.min(currentPage * recordsPerPage, filteredData.length)} of {filteredData.length} results
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  Previous
                </button>
                
                <div className="flex items-center space-x-1">
                  {[...Array(Math.min(5, totalPages))].map((_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`px-3 py-2 text-sm rounded-lg transition-colors ${
                          currentPage === pageNum
                            ? 'bg-blue-500 text-white'
                            : 'border border-gray-300 hover:bg-gray-50'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>
                
                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-1" />
                </button>
              </div>
            </div>
          )}

          {/* Export Modal */}
          {showExportModal && <ExportModal />}

          {/* Footer */}
          <div className="mt-6 pt-4 border-t border-gray-200 flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-2 lg:space-y-0">
            <p className="text-xs text-gray-500">
              Last updated: {new Date().toLocaleString('en-IN')} • 
              Showing {paginatedData.length} of {filteredData.length} records ({selectedRowsForExport.size} selected)
            </p>
            <div className="flex items-center space-x-4 text-xs text-gray-500">
              <div className="flex items-center space-x-1">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse inline-block"></span>
                <span>Real-time monitoring</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NormsVsConsumption;