import React, { useState, useEffect, useMemo, useRef } from 'react';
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
import { Bar } from 'react-chartjs-2';
import { 
  TrendingUp, 
  Calendar, 
  BarChart3, 
  Activity, 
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
  CheckSquare,
  Square,
  ChevronLeft,
  ChevronRight,
  FilterX,
  ThumbsUp,
  ThumbsDown,
  Minus,
  Check
} from 'lucide-react';
import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';
import { getNormsConsumption, getVarianceForVehicle } from '../Api/FuelApi';
import ChartDataLabels from 'chartjs-plugin-datalabels';
import Pagination from '../CommonComponents/Pagination';

// Register Chart.js components + plugin
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  ChartDataLabels
);

// ---------- helpers: dynamic “nice” axis ----------

// Turn zeros (or near-zeros) into null so bars are not drawn
const toNullIfZero = (arr, eps = 1e-9) =>
  arr.map(v => {
    const n = Number(v);
    return !isFinite(n) || Math.abs(n) <= eps ? null : n;
  });


const niceStep = (maxVal) => {
  if (!isFinite(maxVal) || maxVal <= 0) return 1;
  const rough = maxVal / 5; // target ~5 ticks
  const pow10 = Math.pow(10, Math.floor(Math.log10(rough)));
  const candidates = [1, 2, 2.5, 5, 10].map((m) => m * pow10);
  return candidates.find((c) => c >= rough) ?? candidates[candidates.length - 1];
};

const niceMax = (maxVal) => {
  if (!isFinite(maxVal) || maxVal <= 0) return 1;
  const step = niceStep(maxVal);
  return Math.ceil(maxVal / step) * step;
};

const buildYAxis = (values) => {
  const nums = values.filter((v) => isFinite(v)).map((v) => Math.abs(Number(v)));
  const m = nums.length ? Math.max(...nums) : 1;
  const padded = m * 1.12; // a little headroom
  const ymax = Math.max(1, niceMax(padded)); // at least 1
  const step = niceStep(ymax);
  return {
    beginAtZero: true,
    suggestedMax: ymax,
    ticks: {
      stepSize: step,
      callback: (val) => {
        if (Math.abs(val) >= 1000000) return `${val / 1e6}M`;
        if (Math.abs(val) >= 1000) return `${val / 1e3}k`;
        return val;
      }
    },
    grid: { drawTicks: true },
    grace: '2%'
  };
};

const NormsVsConsumption = () => {
  const [dateRange, setDateRange] = useState('past7days');
  const [customFromDate, setCustomFromDate] = useState('');
  const [customToDate, setCustomToDate] = useState('');
  const [varianceData, setVarianceData] = useState({ kmpl: [], lph: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isDateFilterApplied, setIsDateFilterApplied] = useState(false);
  const [expandedRow, setExpandedRow] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [sortField, setSortField] = useState('');
  const [sortDirection, setSortDirection] = useState('asc');

  // Drill-down
  const [chartType, setChartType] = useState('both');
  const [selectedCategoryForDrillDown, setSelectedCategoryForDrillDown] = useState(null);
  const [drillDownType, setDrillDownType] = useState('');
  const [selectedVehicleForFilter, setSelectedVehicleForFilter] = useState(null);
  const [showTopPerformers, setShowTopPerformers] = useState(false);

  // Selection & pagination
  const [selectedRowsForExport, setSelectedRowsForExport] = useState(new Set());
  const [selectAllRows, setSelectAllRows] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);

  // Date range display
  const [currentDateRange, setCurrentDateRange] = useState({ from: '', to: '' });

  // Export
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedExportFormat, setSelectedExportFormat] = useState('csv');
  const [isExporting, setIsExporting] = useState(false);

  // Performance filter
  const [selectedPerformance, setSelectedPerformance] = useState('all');

  // Refs for scrolling
  const overviewChartsRef = useRef(null);
  const drilldownChartsRef = useRef(null);
  const tableRef = useRef(null);

  // Helpers
  const formatDateForInput = (date) => date.toISOString().split('T')[0];
  const getYesterdayISO = () => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return formatDateForInput(d);
  };
  const yesterdayISO = getYesterdayISO();

  const formatDateForDisplay = (dateStr) => {
    if (!dateStr || dateStr === 'NA') return 'NA';
    try {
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

const scrollToKMPLChart = () => {
    if (chartType !== 'kmpl' && chartType !== 'both') {
      setChartType('both'); // Ensure both charts are visible to find KMPL
    }
    setTimeout(() => {
      const kmplChart = document.querySelector('#kmpl-chart');
      if (kmplChart) {
        kmplChart.scrollIntoView({ behavior: 'smooth' });
      } else {
        overviewChartsRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const scrollToLPHChart = () => {
    if (chartType !== 'lph' && chartType !== 'both') {
      setChartType('both'); // Ensure both charts are visible to find LPH
    }
    setTimeout(() => {
      const lphChart = document.querySelector('#lph-chart');
      if (lphChart) {
        lphChart.scrollIntoView({ behavior: 'smooth' });
      } else {
        overviewChartsRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  // Inclusive “days” count for banner
  const daysBetweenInclusive = (from, to) => {
    if (!from || !to) return '';
    const start = new Date(from);
    const end = new Date(to);
    const ms = end.setHours(0,0,0,0) - start.setHours(0,0,0,0);
    if (ms < 0) return '';
    return Math.floor(ms / (1000 * 60 * 60 * 24)) + 1;
  };

  // Date range util: toDate = yesterday; fromDate = inclusive span: 7/30/90 days
  const getDateRange = (period) => {
    const today = new Date();
    const toDate = new Date(today);
    toDate.setDate(today.getDate() - 1); // yesterday

    const fromDate = new Date(toDate);
    switch(period) {
      case 'past7days':
        fromDate.setDate(toDate.getDate() - 6); // inclusive 7 days
        break;
      case 'past30days':
        fromDate.setDate(toDate.getDate() - 29); // inclusive 30 days
        break;
      case 'past90days':
        fromDate.setDate(toDate.getDate() - 89); // inclusive 90 days
        break;
      default:
        fromDate.setDate(toDate.getDate() - 6);
    }

    return {
      fromDate: formatDateForInput(fromDate),
      toDate: formatDateForInput(toDate)
    };
  };

  const getEffectiveDateRange = () => {
    if (dateRange === 'custom' && isDateFilterApplied && customFromDate && customToDate) {
      return { fromDate: customFromDate, toDate: customToDate };
    }
    return getDateRange(dateRange);
  };

  // Prefill custom range with last 7 days (up to yesterday) when switching to custom
  useEffect(() => {
    if (dateRange === 'custom') {
      const { fromDate, toDate } = getDateRange('past7days');
      setCustomFromDate(fromDate);
      setCustomToDate(toDate);
      setIsDateFilterApplied(false);
    }
    // eslint-disable-next-line
  }, [dateRange]);

  // Fetch data — do NOT fetch when switching to 'custom' until filter applied
  const fetchVarianceData = async () => {
    try {
      setLoading(true);
      setError(null);

      const { fromDate, toDate } = getEffectiveDateRange();
      setCurrentDateRange({ from: fromDate, to: toDate });

      if (!fromDate || !toDate) {
        setError('Please select valid from and to dates');
        return;
      }

      const tableData = await getVarianceForVehicle(fromDate, toDate);
      let chartData = {};
      try {
        chartData = await getNormsConsumption(fromDate, toDate);
      } catch {
        chartData = {};
      }

      setVarianceData({
        kmpl: tableData.kmpl || [],
        lph: tableData.lph || [],
        chartKmpl: chartData.kmpl || [],
        chartLph: chartData.lph || [],
      });
    } catch (err) {
      console.error('❌ Error fetching data:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Only fetch when:
  // - dateRange is NOT custom (preset quick filters), or
  // - custom range has been applied
  useEffect(() => {
    if (dateRange !== 'custom' || (dateRange === 'custom' && isDateFilterApplied)) {
      fetchVarianceData();
    }
    // eslint-disable-next-line
  }, [dateRange, isDateFilterApplied]);

  // Charts prep
  const processKMPLData = () => {
    const data = varianceData.chartKmpl || [];
    if (!data.length) return null;
    const categories = data.map(item => item.name);
    const normsData = data.map(item => parseFloat(item.norms) || 0);
    const consumedData = data.map(item => parseFloat(item.consumption) || 0);
    if (normsData.every(val => !val) && consumedData.every(val => !val)) return null;
    return {
      labels: categories,
      datasets: [
        {
          label: 'Norms Value',
          data: toNullIfZero(normsData),
          backgroundColor: 'rgba(5, 150, 105)',
          borderColor: 'rgba(5, 150, 105)',
          borderWidth: 1,
          categoryPercentage: 0.6,
          barPercentage: 0.7,
          maxBarThickness: 36,
          minBarLength: 10   // ✅ ensure tiny values remain visible/clickable
        },
        {
          label: 'Consumed Value',
          data: toNullIfZero(consumedData),
          backgroundColor: 'rgba(239, 68, 68, 0.8)',
          borderColor: 'rgba(239, 68, 68, 1)',
          borderWidth: 1,
          categoryPercentage: 0.6,
          barPercentage: 0.7,
          maxBarThickness: 36,
          minBarLength: 10   // ✅
        }
      ]
    };
  };

  const processLPHData = () => {
    const data = varianceData.chartLph || [];
    if (!data.length) return null;
    const categories = data.map(item => item.name);
    const normsData = data.map(item => parseFloat(item.norms) || 0);
    const consumedData = data.map(item => parseFloat(item.consumption) || 0);
    if (normsData.every(val => !val) && consumedData.every(val => !val)) return null;
    return {
      labels: categories,
      datasets: [
        {
          label: 'Norms Value (LPH)',
          data: toNullIfZero(normsData),
          backgroundColor: 'rgba(5, 150, 105)',
          borderColor: 'rgba(5, 150, 105)',
          borderWidth: 1,
          categoryPercentage: 0.6,
          barPercentage: 0.7,
          maxBarThickness: 36,
          minBarLength: 10   // ✅
        },
        {
          label: 'Consumed Value (LPH)',
          data: toNullIfZero(consumedData),
          backgroundColor: 'rgba(239, 68, 68, 0.8)',
          borderColor: 'rgba(239, 68, 68, 1)',
          borderWidth: 1,
          categoryPercentage: 0.6,
          barPercentage: 0.7,
          maxBarThickness: 36,
          minBarLength: 10   // ✅
        }
      ]
    };
  };

  const getDrillDownData = (category, type) => {
    const dataSource = type === 'kmpl' ? varianceData.kmpl : varianceData.lph;
    const categoryData = dataSource?.filter(item => item.vehicleCategory === category) || [];
    const sortedData = [...categoryData].sort((a, b) => parseFloat(a.varianceValue) - parseFloat(b.varianceValue));
    const underPerforming = sortedData.filter(item => parseFloat(item.varianceValue) > 0).slice(0, 5);
    const overPerforming = sortedData.filter(item => parseFloat(item.varianceValue) < 0).slice(-5).reverse();

    const createChartData = (vehicles, label) => ({
      labels: vehicles.map(v => v.vehicleName),
      datasets: [{
        label: `${label} - Variance`,
        data: toNullIfZero(vehicles.map(v => parseFloat(v.varianceValue))),
        backgroundColor: vehicles.map(v => 
          parseFloat(v.varianceValue) < 0 ? 'rgba(239, 68, 68, 0.8)' : 'rgba(34, 197, 94, 0.8)'
        ),
        borderColor: vehicles.map(v => 
          parseFloat(v.varianceValue) < 0 ? 'rgba(239, 68, 68, 1)' : 'rgba(34, 197, 94, 1)'
        ),
        borderWidth: 1,
        categoryPercentage: 0.6,
        barPercentage: 0.7,
        maxBarThickness: 36,
        minBarLength: 10   // ✅ keep drilldown bars clickable too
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

  const getPerformanceMetrics = () => {
    let dataToAnalyze = [];
    if (chartType === 'both') dataToAnalyze = [...(varianceData.kmpl || []), ...(varianceData.lph || [])];
    else if (chartType === 'kmpl') dataToAnalyze = varianceData.kmpl || [];
    else if (chartType === 'lph') dataToAnalyze = varianceData.lph || [];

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
      kmplTotal: varianceData.kmpl?.length || 0,
      lphTotal: varianceData.lph?.length || 0,
      filteredTotal: dataToAnalyze.length
    };
  };

  // Filters/search/sort/pagination
  const getFilteredData = () => {
    let allData = [...(varianceData.kmpl || []), ...(varianceData.lph || [])];

    if (selectedVehicleForFilter) {
      allData = allData.filter(item => item.vehicleName === selectedVehicleForFilter);
    } else if (selectedCategoryForDrillDown && showTopPerformers) {
      const drillDownData = getDrillDownData(selectedCategoryForDrillDown, drillDownType);
      const topPerformers = [...drillDownData.underPerformingData, ...drillDownData.overPerformingData];
      allData = allData.filter(item => 
        topPerformers.some(topItem => topItem.vehicleName === item.vehicleName)
      );
    }

    if (selectedCategory !== 'all') {
      allData = allData.filter(item => item.vehicleCategory === selectedCategory);
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      allData = allData.filter(item => 
        item.vehicleName?.toLowerCase().includes(q) || item.vehicleCategory?.toLowerCase().includes(q)
      );
    }

    if (selectedPerformance !== 'all') {
      const threshold = 0.5;
      allData = allData.filter(item => {
        const variance = parseFloat(item.varianceValue);
        if (selectedPerformance === 'under') return variance < -threshold;
        if (selectedPerformance === 'well') return Math.abs(variance) <= threshold;
        if (selectedPerformance === 'over') return variance > threshold;
      });
    }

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

  const paginatedData = useMemo(() => {
    const filtered = getFilteredData();
    const startIndex = (currentPage - 1) * recordsPerPage;
    const endIndex = startIndex + recordsPerPage;
    return filtered.slice(startIndex, endIndex);
  }, [varianceData, selectedCategory, searchQuery, sortField, sortDirection, currentPage, recordsPerPage, selectedCategoryForDrillDown, showTopPerformers, selectedVehicleForFilter, selectedPerformance]);

  const totalPages = Math.ceil(getFilteredData().length / recordsPerPage);

  // ---------- safer click helpers (work even if bar is tiny) ----------
  const chartClickToCategory = (evt, chart, type) => {
    const els = chart.getElementsAtEventForMode(evt, 'index', { intersect: false }, true);
    if (!els.length) return;
    const idx = els[0].index;
    const chartData = type === 'kmpl' ? processKMPLData() : processLPHData();
    if (!chartData) return;
    const category = chartData.labels[idx];
    setSelectedCategoryForDrillDown(category);
    setDrillDownType(type);
    setShowTopPerformers(true);
    setSelectedVehicleForFilter(null);
    setCurrentPage(1);
    setTimeout(() => drilldownChartsRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const chartClickToVehicle = (evt, chart) => {
    const els = chart.getElementsAtEventForMode(evt, 'index', { intersect: false }, true);
    if (!els.length) return;
    const idx = els[0].index;
    const label = chart.data?.labels?.[idx];
    if (!label) return;
    setSelectedVehicleForFilter(label);
    setShowTopPerformers(false);
    setSearchQuery('');
    setCurrentPage(1);
    setTimeout(() => tableRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  };

  const backToCategoryView = () => {
    setSelectedVehicleForFilter(null);
    setShowTopPerformers(true);
    setCurrentPage(1);
  };

  const backToOverview = () => {
    setSelectedCategoryForDrillDown(null);
    setDrillDownType('');
    setShowTopPerformers(false);
    setSelectedVehicleForFilter(null);
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setSelectedCategoryForDrillDown(null);
    setDrillDownType('');
    setShowTopPerformers(false);
    setSelectedVehicleForFilter(null);
    setSelectedCategory('all');
    setSearchQuery('');
    setSelectedPerformance('all');
    setCurrentPage(1);
  };

  const clearTableFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setCurrentPage(1);
  };

  // Row selection
  const handleRowSelect = (vehicleName, isSelected) => {
    const newSelection = new Set(selectedRowsForExport);
    if (isSelected) newSelection.add(vehicleName);
    else newSelection.delete(vehicleName);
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

  // Sorting
  const handleSort = (field) => {
    if (sortField === field) setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDirection('asc'); }
  };

  // Custom date handlers
  const handleDateRangeChange = (field, value) => {
    if (!value) return;
    // Prevent selecting future/today
    if (value > yesterdayISO) return;
    if (field === 'from') {
      setCustomFromDate(value);
      if (customToDate && value > customToDate) {
        setCustomToDate(value);
      }
    }
    if (field === 'to') {
      setCustomToDate(value);
    }
    setIsDateFilterApplied(false);
  };

  const applyDateFilter = (e) => {
    e?.preventDefault?.();
    // validate
    if (!customFromDate || !customToDate) return;
    if (customFromDate > customToDate) {
      alert('From Date cannot be after To Date.');
      return;
    }
    setIsDateFilterApplied(true); // triggers fetch via effect
  };


useEffect(() => {
  const total = getFilteredData().length;
  const pages = Math.max(1, Math.ceil(total / recordsPerPage));
  if (currentPage > pages) setCurrentPage(pages);
  if (currentPage < 1) setCurrentPage(1);
}, [
  recordsPerPage,
  varianceData,
  selectedCategory,
  searchQuery,
  sortField,
  sortDirection,
  selectedCategoryForDrillDown,
  showTopPerformers,
  selectedVehicleForFilter,
  selectedPerformance
]);

  const clearDateFilter = (e) => {
    e?.preventDefault?.();
    setCustomFromDate('');
    setCustomToDate('');
    setIsDateFilterApplied(false);
    setDateRange('past7days'); // switches back to preset (auto-fetch)
  };

  // Export helpers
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
          <p><strong>Date Range:</strong> ${formatDateForDisplay(currentDateRange.from)} to ${formatDateForDisplay(currentDateRange.to)}</p>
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
        [`Date Range: ${formatDateForDisplay(currentDateRange.from)} to ${formatDateForDisplay(currentDateRange.to)}`],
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

  // ✨ Datalabels config (prevents overlap) + base options
  const baseDatalabels = {
  display: (ctx) => {
    const raw = ctx.dataset.data?.[ctx.dataIndex];
    if (raw == null) return false;                // ← ignore null (hidden bars)
    const v = Number(raw);
    if (!isFinite(v) || Math.abs(v) < 1e-6) return false;
    const totalBars = ctx.chart.data?.labels?.length ?? 0;
    if (totalBars > 16) return false;
    if (ctx.datasetIndex === 1 && ctx.chart.data.datasets?.[0]) {
      const v0raw = ctx.chart.data.datasets[0].data?.[ctx.dataIndex];
      const v0 = v0raw == null ? NaN : Number(v0raw);
      const denom = Math.max(Math.abs(v), isFinite(v0) ? Math.abs(v0) : 1, 1);
      if (isFinite(v0) && Math.abs(v - v0) <= 0.05 * denom) return false;
    }
    return true;
  },
    anchor: 'end',
    align: 'top',
    offset: (ctx) => (ctx.datasetIndex === 0 ? 6 : 18),
    clamp: true,
    clip: true,
    formatter: (v) => {
      const n = Number(v);
      if (!isFinite(n)) return '';
      if (Math.abs(n) >= 100) return n.toFixed(0);
      if (Math.abs(n) >= 10) return n.toFixed(1);
      return n.toFixed(2);
    },
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderColor: 'rgba(0,0,0,0.12)',
    borderWidth: 1,
    borderRadius: 6,
    padding: { top: 2, bottom: 2, left: 6, right: 6 },
    color: (ctx) => {
      const bc = ctx.dataset?.borderColor;
      return typeof bc === 'string' ? bc : 'rgba(31,41,55,1)';
    },
    font: { weight: '600', size: 10 }
  };

  const baseOptions = {
    responsive: true,
    maintainAspectRatio: false,
    layout: { padding: { top: 12, right: 8, left: 8, bottom: 4 } },
    plugins: {
      legend: { position: 'top' },
      title: { display: true, text: 'Norms vs Consumption Analysis' },
      datalabels: baseDatalabels,
      tooltip: { mode: 'index', intersect: false }
    },
    interaction: { mode: 'nearest', axis: 'x', intersect: false },
    onHover: (evt, activeEls) => {
      // pointer even when you're over the x category area
      if (evt?.native?.target) {
        evt.native.target.style.cursor = activeEls?.length ? 'pointer' : 'crosshair';
      }
    }
  };

  // Build per-chart y axis so small values are visible
  const kmplChartData = processKMPLData();
  const lphChartData = processLPHData();

  const kmplValues = kmplChartData
    ? [...kmplChartData.datasets[0].data, ...kmplChartData.datasets[1].data].map(Number)
    : [1];
  const lphValues = lphChartData
    ? [...lphChartData.datasets[0].data, ...lphChartData.datasets[1].data].map(Number)
    : [1];

  const kmplOptions = {
    ...baseOptions,
    scales: {
      x: { stacked: false, grid: { display: false } },
      y: { ...buildYAxis(kmplValues) }
    }
  };

  const lphOptions = {
    ...baseOptions,
    plugins: { ...baseOptions.plugins, title: { display: true, text: 'LPH Analysis' } },
    scales: {
      x: { stacked: false, grid: { display: false } },
      y: { ...buildYAxis(lphValues) }
    }
  };

  const filteredData = getFilteredData();
  const performanceMetrics = getPerformanceMetrics();

  const allCategories = [...new Set([...(varianceData.kmpl || []), ...(varianceData.lph || [])]
    .map(item => item.vehicleCategory).filter(Boolean))];

  // Days label for the banner (match Consumption page style)
  const daysLabel = (() => {
    const { from, to } = currentDateRange;
    const n = daysBetweenInclusive(from, to);
    return n ? `(${n} days)` : '';
  })();

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 space-y-4 lg:space-y-0">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Norms vs Consumption Dashboard</h2>
            <div className="text-sm text-gray-500 flex items-center">
              <span>Real-time fuel efficiency monitoring</span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Chart Type */}
          <select 
            value={chartType}
            onChange={(e) => {
              setChartType(e.target.value);
              clearAllFilters();
            }}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="both">Both Charts (stacked)</option>
            <option value="kmpl">KMPL Only</option>
            <option value="lph">LPH Only</option>
          </select>

          {/* Date Range Selector */}
          <select 
            value={dateRange}
            onChange={(e) => {
              const val = e.target.value;
              setDateRange(val);
              if (val !== 'custom') {
                setIsDateFilterApplied(false); // preset fetch handled by effect
              }
            }}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="past7days">Past 7 days</option>
            <option value="past30days">Past 30 days</option>
            <option value="past90days">Past 90 days</option>
            <option value="custom">Custom Range</option>
          </select>
        </div>
      </div>

      {/* Date Range Banner (match Consumption page style) */}
      {currentDateRange.from && currentDateRange.to && (
        <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center justify-between text-sm">
            <span className="text-blue-700 font-medium">
              📅 Current Range: {currentDateRange.from} to {currentDateRange.to}
            </span>
          </div>
        </div>
      )}

      {/* Custom Date Range Picker — visible immediately when 'custom' */}
      {dateRange === 'custom' && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
              <input
                type="date"
                value={customFromDate}
                max={customToDate || yesterdayISO}      // cannot go beyond 'to' or yesterday
                onChange={(e) => handleDateRangeChange('from', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
              <input
                type="date"
                value={customToDate}
                min={customFromDate || undefined}        // cannot be before 'from'
                max={yesterdayISO}                       // up to yesterday only
                onChange={(e) => handleDateRangeChange('to', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex space-x-3">
              <button
                type="button"
                onClick={applyDateFilter}
                disabled={!customFromDate || !customToDate}
                className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
              >
                Apply Filter
              </button>
              <button
                type="button"
                onClick={clearDateFilter}
                className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white text-sm font-medium rounded-lg transition-colors"
              >
                Clear
              </button>
            </div>
            {isDateFilterApplied && (
              <div className="flex items-center text-sm text-green-900 font-medium">
                <Check className="w-4 h-4 mr-1" />
                Filter Applied
              </div>
            )}
          </div>
        </div>
      )}

      {/* Loading & Error */}
      {loading && (
        <div className="py-10">
          <LoadingSpinner label="Loading variance data..." /> {/* common spinner */}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
          <div className="flex items-center justify-between">
            <span>❌ Error: {error}</span>
            <button 
              type="button"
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
          {/* Summary Cards - Always show all cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {/* KMPL Records Card */}
            <div 
              onClick={scrollToKMPLChart}
              className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm font-medium text-blue-600 mb-2">KMPL Records</p>
                  <p className="text-3xl font-bold text-blue-900">{performanceMetrics.kmplTotal}</p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Truck className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>

            {/* LPH Records Card */}
            <div 
              onClick={scrollToLPHChart}
              className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
            >
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm font-medium text-green-900 mb-2">LPH Records</p>
                  <p className="text-3xl font-bold text-green-900">{performanceMetrics.lphTotal}</p>
                </div>
                <div className="w-14 h-14 bg-[#059669] rounded-xl flex items-center justify-center shadow-lg">
                  <Activity className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>

            {/* Current View Card */}
            <div 
              onClick={() => tableRef.current?.scrollIntoView({ behavior: 'smooth' })}
              className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-6 border border-orange-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
            >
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

            {/* Performance Metrics Card */}
            <div className="bg-yellow-50 rounded-xl p-6 border border-green-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="space-y-2">
                <button 
                  onClick={() => {
                    setSelectedPerformance('under');
                    setShowTopPerformers(false);
                    setSelectedCategoryForDrillDown(null);
                    setSelectedVehicleForFilter(null);
                    setTimeout(() => tableRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
                  }}
                  className="w-full flex items-center justify-between text-sm font-medium hover:bg-red-100 rounded p-1 transition-colors"
                >
                  <span className="flex items-center text-red-600">
                    <ThumbsDown className="w-4 h-4 mr-1" />
                    Under Performing
                  </span>
                  <span className="font-semibold text-red-700">
                    {performanceMetrics.underPerforming}
                  </span>
                </button>
                <button 
                  onClick={() => {
                    setSelectedPerformance('well');
                    setShowTopPerformers(false);
                    setSelectedCategoryForDrillDown(null);
                    setSelectedVehicleForFilter(null);
                    setTimeout(() => tableRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
                  }}
                  className="w-full flex items-center justify-between text-sm font-medium hover:bg-gray-100 rounded p-1 transition-colors"
                >
                  <span className="flex items-center text-gray-600">
                    <Minus className="w-4 h-4 m-1" />
                    Well Performing
                  </span>
                  <span className="font-semibold text-gray-700">
                    {performanceMetrics.wellPerforming}
                  </span>
                </button>
                <button 
                  onClick={() => {
                    setSelectedPerformance('over');
                    setShowTopPerformers(false);
                    setSelectedCategoryForDrillDown(null);
                    setSelectedVehicleForFilter(null);
                    setTimeout(() => tableRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
                  }}
                  className="w-full flex items-center justify-between text-sm font-medium hover:bg-green-100 rounded p-1 transition-colors"
                >
                  <span className="flex items-center text-green-900">
                    <ThumbsUp className="w-4 h-4 m-1" />
                    Over Performing
                  </span>
                  <span className="font-semibold text-green-700">
                    {performanceMetrics.overPerforming}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Filters Banner - Unchanged */}
          {(selectedCategoryForDrillDown || selectedVehicleForFilter || searchQuery || selectedCategory !== 'all' || selectedPerformance !== 'all') && (
            <div className="mb-6 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 border border-indigo-200 rounded-lg">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="text-lg font-semibold text-indigo-800">🔍 Current View:</div>
                  <div className="flex flex-wrap items-center gap-2">
                    {selectedVehicleForFilter && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[#059669] text-green-900">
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
                    {selectedPerformance !== 'all' && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        📊 Performance: {selectedPerformance.charAt(0).toUpperCase() + selectedPerformance.slice(1)} Performing
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {selectedVehicleForFilter && selectedCategoryForDrillDown && (
                    <button 
                      type="button"
                      onClick={backToCategoryView}
                      className="flex items-center space-x-1 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back to Top 5</span>
                    </button>
                  )}
                  {selectedCategoryForDrillDown && (
                    <button 
                      type="button"
                      onClick={backToOverview}
                      className="flex items-center space-x-1 px-3 py-2 bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      <span>Back to Overview</span>
                    </button>
                  )}
                  <button 
                    type="button"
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

          {/* Charts - Add IDs for specific navigation */}
          {!selectedCategoryForDrillDown ? (
            <div ref={overviewChartsRef} className="grid grid-cols-1 gap-8 mb-8">
              {(chartType === 'both' || chartType === 'kmpl') && kmplChartData && (
                <div id="kmpl-chart" className="bg-white p-6 rounded-xl border border-gray-200 shadow-lg">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Truck className="w-5 h-5 mr-2 text-blue-600" />
                    KMPL Analysis
                    <span className="text-sm font-normal text-gray-500 ml-2">(Click bars to drill down)</span>
                  </h3>
                  <div className="h-[460px]">
                    <Bar 
                      data={kmplChartData} 
                      options={{
                        ...kmplOptions,
                        onClick: (evt, elements, chart) => chartClickToCategory(evt, chart, 'kmpl')
                      }} 
                    />
                  </div>
                </div>
              )}

              {(chartType === 'both' || chartType === 'lph') && lphChartData && (
                <div id="lph-chart" className="bg-white p-6 rounded-xl border border-gray-200 shadow-lg">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <Activity className="w-5 h-5 mr-2 text-green-900" />
                    LPH Analysis
                    <span className="text-sm font-normal text-gray-500 ml-2">(Click bars to drill down)</span>
                  </h3>
                  <div className="h-[460px]">
                    <Bar 
                      data={lphChartData} 
                      options={{
                        ...lphOptions,
                        onClick: (evt, elements, chart) => chartClickToCategory(evt, chart, 'lph')
                      }} 
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div ref={drilldownChartsRef} className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              {(() => {
                const drillDownData = getDrillDownData(selectedCategoryForDrillDown, drillDownType);
                // dynamic y-axes for drilldowns
                const overVals = drillDownData.overPerforming.datasets[0].data.map(Number);
                const underVals = drillDownData.underPerforming.datasets[0].data.map(Number);

                const drillDownChartOptionsBase = {
                  responsive: true,
                  maintainAspectRatio: false,
                  layout: { padding: { top: 12, right: 8, left: 8, bottom: 4 } },
                  plugins: {
                    legend: { position: 'top' },
                    title: { display: true, text: `Top 5 Vehicles Performance - ${selectedCategoryForDrillDown}` },
                    datalabels: {
                      display: true,
                      anchor: 'end',
                      align: 'top',
                      offset: 8,
                      clamp: true,
                      clip: true,
                      formatter: (v) => {
                        const n = Number(v);
                        if (Math.abs(n) >= 100) return n.toFixed(0);
                        if (Math.abs(n) >= 10) return n.toFixed(1);
                        return n.toFixed(2);
                      },
                      backgroundColor: 'rgba(255,255,255,0.95)',
                      borderColor: 'rgba(0,0,0,0.12)',
                      borderWidth: 1,
                      borderRadius: 6,
                      padding: { top: 2, bottom: 2, left: 6, right: 6 },
                      color: (ctx) => {
                        const val = Number(ctx.dataset.data?.[ctx.dataIndex]);
                        return isFinite(val) && val < 0 ? 'rgba(239,68,68,1)' : 'rgba(34,197,94,1)';
                      },
                      font: { weight: '600', size: 11 }
                    },
                    tooltip: { mode: 'index', intersect: false }
                  },
                  interaction: { mode: 'nearest', axis: 'x', intersect: false },
                  onHover: (evt, activeEls) => {
                    if (evt?.native?.target) {
                      evt.native.target.style.cursor = activeEls?.length ? 'pointer' : 'crosshair';
                    }
                  },
                  scales: {
                    x: { grid: { display: false } }
                  }
                };

                return (
                  <>
                    <div className="bg-white p-6 rounded-xl border border-green-200 shadow-lg">
                      <h3 className="text-lg font-semibold text-green-900 mb-4 flex items-center">
                        <TrendingUp className="w-5 h-5 mr-2 text-green-900" />
                        Top 5 Over Performing
                        <span className="text-sm font-normal text-gray-500 ml-2">(Click bars to filter vehicle)</span>
                      </h3>
                      <div className="h-[420px]">
                        <Bar 
                          data={drillDownData.overPerforming} 
                          options={{
                            ...drillDownChartOptionsBase,
                            scales: { 
                              ...drillDownChartOptionsBase.scales, 
                              y: buildYAxis(overVals) 
                            },
                            onClick: (evt, elements, chart) => chartClickToVehicle(evt, chart)
                          }} 
                        />
                      </div>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-red-200 shadow-lg">
                      <h3 className="text-lg font-semibold text-red-800 mb-4 flex items-center">
                        <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
                        Top 5 Under Performing
                        <span className="text-sm font-normal text-gray-500 ml-2">(Click bars to filter vehicle)</span>
                      </h3>
                      <div className="h-[420px]">
                        <Bar 
                          data={drillDownData.underPerforming} 
                          options={{
                            ...drillDownChartOptionsBase,
                            scales: { 
                              ...drillDownChartOptionsBase.scales, 
                              y: buildYAxis(underVals) 
                            },
                            onClick: (evt, elements, chart) => chartClickToVehicle(evt, chart)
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

              {(selectedCategory !== 'all' || searchQuery) && (
                <button 
                  type="button"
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
                type="button"
                onClick={() => setShowExportModal(true)}
                disabled={loading || filteredData.length === 0}
                className="flex items-center space-x-2 px-4 py-2 bg-[#059669] hover:bg-green-800 disabled:bg-gray-400 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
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
          <div ref={tableRef} className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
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
                          type="button"
                          onClick={handleSelectAll}
                          className="flex items-center space-x-2 hover:text-gray-800"
                        >
                          {selectAllRows ? <CheckSquare className="w-4 h-4" /> : <Square className="w-4 h-4" />}
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button 
                          type="button"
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
                          type="button"
                          onClick={() => handleSort('normsValue')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span>Norms Value</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button 
                          type="button"
                          onClick={() => handleSort('consumedValue')}
                          className="flex items-center space-x-1 text-xs font-bold text-gray-600 uppercase tracking-wider hover:text-gray-800"
                        >
                          <span>Consumed Value</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                      <th className="px-6 py-4 text-left">
                        <button 
                          type="button"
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
                              type="button"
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
                                  ? 'bg-[#059669] text-green-900'
                                  : 'bg-gray-100 text-gray-800'
                            }`}>
                              {item.varianceValue}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <button 
                              type="button"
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
                                          ? 'text-green-900'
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

            <Pagination
    currentPage={currentPage}
    pageSize={recordsPerPage}
    totalItems={filteredData.length}
    onPageChange={setCurrentPage}
    itemName="records"
  />

          {/* Export Modal */}
          {showExportModal && (
            <div className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50`}>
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
                      Date Range: {formatDateForDisplay(currentDateRange.from)} to {formatDateForDisplay(currentDateRange.to)}
                    </p>
                  </div>
                </div>
                
                <div className="flex space-x-3 mt-6">
                  <button
                    type="button"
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
                    type="button"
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