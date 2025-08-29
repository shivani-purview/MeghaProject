import React, { useState, useEffect, useMemo } from "react"
import {
    Clock,
    Download,
    AlertTriangle,
    CheckCircle,
    Activity,
    ChevronLeft,
    ChevronRight,
    ArrowUpDown
} from "lucide-react"
import { fetchdailylogs } from "../Api/UtilityApi";
import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';

const toDDMMYYYY = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
};

const formatDateForDisplay = (date) => date.toISOString().split('T')[0];

const getDateRange = (period) => {
  const today = new Date();
  const fromDate = new Date(today);

  switch (period) {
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
    toDate: formatDateForDisplay(today),
  };
};

const DailyLogs = () => {
    const [dateRange, setDateRange] = useState('past7days');
    const [showCustomCalendar, setShowCustomCalendar] = useState(false);
    const [customFromDate, setCustomFromDate] = useState('');
    const [customToDate, setCustomToDate] = useState('');
    const [isDateFilterApplied, setIsDateFilterApplied] = useState(false);

    const onChangeDateRangeSelect = (val) => {
        setDateRange(val);
        if (val === 'custom') setShowCustomCalendar(true);
        else {
            setShowCustomCalendar(false);
            setIsDateFilterApplied(false);
        }
    };
    const handleDateRangeChange = (field, value) => {
        if (field === 'from') setCustomFromDate(value);
        if (field === 'to') setCustomToDate(value);
        setIsDateFilterApplied(false);
    };
    const applyDateFilter = () => {
        if (!customFromDate || !customToDate) return;
        if (new Date(customFromDate) > new Date(customToDate)) return;
        setIsDateFilterApplied(true);
        setShowCustomCalendar(false);
    };
    const clearDateFilter = () => {
        setCustomFromDate('');
        setCustomToDate('');
        setIsDateFilterApplied(false);
        setDateRange('past7days');
        setShowCustomCalendar(false);
    };

    const getEffectiveDateRange = () => {
        if (dateRange === 'custom' && isDateFilterApplied && customFromDate && customToDate) {
            return { fromDate: customFromDate, toDate: customToDate };
        }
        return getDateRange(dateRange);
    };

    const { fromDate: effectiveFrom, toDate: effectiveTo } = getEffectiveDateRange();

    const [ownedOrHiredFilter, setOwnedOrHiredFilter] = useState("Both");
    const [selectedEquipmentType, setSelectedEquipmentType] = useState("all");
    const [dailyLogs, setDailyLogs] = useState([]);
    const [allLogs, setAllLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [uniqueEquipmentTypes, setUniqueEquipmentTypes] = useState([]);

    const [currentPage, setCurrentPage] = useState(1);
    const [sortBy, setSortBy] = useState('kmsDriven');
    const [sortOrder, setSortOrder] = useState('desc');
    const recordsPerPage = 10; 
    const pageNumbersToShow = 5;

    const [showExportModal, setShowExportModal] = useState(false);
    const [selectedExportFormat, setSelectedExportFormat] = useState('csv');
    const [customExportCount, setCustomExportCount] = useState('');
    const [isExporting, setIsExporting] = useState(false);

    const getDailyLogs = async () => {
        setLoading(true);
        setError(null);
        try {
            const formattedFromDate = toDDMMYYYY(effectiveFrom);
            const formattedToDate = toDDMMYYYY(effectiveTo);
            
            const responseData = await fetchdailylogs({
                fromDate: formattedFromDate,
                toDate: formattedToDate,
                ownedOrHired: ownedOrHiredFilter === "Both" ? "" : ownedOrHiredFilter,
            });

            const transformedData = (Array.isArray(responseData) ? responseData : [])
                .map((log, index) => ({
                    sno: index + 1,
                    vehicleNo: log.vehicleNo ,
                    vehicleType: log.vehicleType ,
                    vehicleCategory: log.vehicleCategory ,
                    kmsDriven: log.kmsDriven || 0,
                    workingHours: parseFloat(log.workingHours) || 0,
                    idleHours: parseFloat(log.idleHours) || 0,
                    breakdownHours: parseFloat(log.breakdownHours) || 0,
                    noFrontWorkHours: parseFloat(log.noFrontWorkHours) || 0,
                    operatorNotAvailableHours: parseFloat(log.operatorNotAvailableHours) || 0,
                    status: log.status || 'Operational',
                    ownership: (log.vehicleType || '').toLowerCase() === "owned" ? "Own" : "Hire",
                }));

          
            const equipmentTypes = [...new Set(transformedData
                .map(log => log.vehicleCategory)
                .filter(Boolean))];
                
            setUniqueEquipmentTypes(equipmentTypes);
            setAllLogs(transformedData);
            
        
            applyEquipmentTypeFilter(transformedData, selectedEquipmentType);
            
        } catch (err) {
            console.error("Error fetching daily logs:", err);
            setError("Failed to load daily logs.");
            setDailyLogs([]);
            setAllLogs([]);
        } finally {
            setLoading(false);
        }
    };

    const applyEquipmentTypeFilter = (logs, equipmentType) => {
        let filteredLogs = logs;
               if (ownedOrHiredFilter !== "Both") {
            filteredLogs = filteredLogs.filter(log => 
                log.ownership.toLowerCase() === ownedOrHiredFilter.toLowerCase()
            );
        }
                if (equipmentType !== "all") {
            filteredLogs = filteredLogs.filter(log => 
                log.vehicleCategory?.toLowerCase() === equipmentType.toLowerCase()
            );
        }
        
        setDailyLogs(filteredLogs);
        setCurrentPage(1); 
    };

    useEffect(() => {
        getDailyLogs();
    }, [dateRange, ownedOrHiredFilter, isDateFilterApplied, customFromDate, customToDate]);

    useEffect(() => {
        if (allLogs.length > 0) {
            applyEquipmentTypeFilter(allLogs, selectedEquipmentType);
        }
    }, [selectedEquipmentType, ownedOrHiredFilter]);

    const getStatusColor = (status) => {
        return status.toLowerCase() !== "operational" ? 
            "text-red-600 bg-red-100 border-red-200" : 
            "text-green-600 bg-green-100 border-green-200";
    }

    const getCategoryColor = (category) => {
        return category === "Own"
            ? "text-green-600 bg-green-100 border-green-200"
            : "text-purple-600 bg-purple-100 border-purple-200";
    }

    const filteredSummaryData = useMemo(() => {
        let filtered = allLogs;
        if (ownedOrHiredFilter !== "Both") {
            filtered = filtered.filter(log => log.ownership.toLowerCase() === ownedOrHiredFilter.toLowerCase());
        }
        if (selectedEquipmentType !== "all") {
            filtered = filtered.filter(log => log.vehicleCategory?.toLowerCase() === selectedEquipmentType.toLowerCase());
        }
        return filtered;
    }, [allLogs, ownedOrHiredFilter, selectedEquipmentType]);

    const summaryTitle = selectedEquipmentType !== "all" ? `(${selectedEquipmentType.toUpperCase()})` : "";

    // Export functions
    const getExportData = () => {
        const maxExport = parseInt(customExportCount) || dailyLogs.length;
        return dailyLogs.slice(0, maxExport);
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
            'S.No.', 'Vehicle No.', 'Vehicle Type', 'Category', 'Working Hours', 
            'Idle Hours', 'Breakdown Hours', 'KMs Driven', 'Status', 'Ownership'
        ];

        const csvData = data.map(item => [
            item.sno,
            item.vehicleNo,
            item.vehicleType,
            item.vehicleCategory,
            `${item.workingHours} hrs`,
            `${item.idleHours} hrs`,
            `${item.breakdownHours} hrs`,
            `${item.kmsDriven} km`,
            item.status,
            item.ownership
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
                <td>${item.sno}</td>
                <td>${item.vehicleNo}</td>
                <td>${item.vehicleType}</td>
                <td>${item.vehicleCategory}</td>
                <td>${item.workingHours} hrs</td>
                <td>${item.idleHours} hrs</td>
                <td>${item.breakdownHours} hrs</td>
                <td>${item.noFrontWorkHours} hrs</td>
                <td>${item.operatorNotAvailableHours} hrs</td>
                <td>${item.kmsDriven} km</td>
                <td>${item.status}</td>
                <td>${item.ownership}</td>
            </tr>`).join('');

        const htmlContent = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Daily Equipment Logs Report</title>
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
                <h1>Daily Equipment Logs Report</h1>
                <div class="header-info">
                    <p><strong>Report Generated:</strong> ${new Date().toLocaleString()}</p>
                    <p><strong>Date Range:</strong> ${toDDMMYYYY(effectiveFrom)} to ${toDDMMYYYY(effectiveTo)}</p>
                    <p><strong>Total Records:</strong> ${data.length}</p>
                </div>
                <div class="summary">
                    <h3>Summary Statistics:</h3>
                    <p><strong>Total Working Hours:</strong> ${data.reduce((sum, item) => sum + item.workingHours, 0).toFixed(1)} hrs</p>
                    <p><strong>Total Idle Hours:</strong> ${data.reduce((sum, item) => sum + item.idleHours, 0).toFixed(1)} hrs</p>
                    <p><strong>Total Breakdown Hours:</strong> ${data.reduce((sum, item) => sum + item.breakdownHours, 0).toFixed(1)} hrs</p>
                    <p><strong>Total KMs Driven:</strong> ${data.reduce((sum, item) => {
                        const kmValue = parseFloat(item.kmsDriven) || 0;
                        return sum + kmValue;
                    }, 0).toFixed(1)} km</p>
                </div>
                <table>
                    <thead>
                        <tr>
                            <th>S.No.</th><th>Vehicle No.</th><th>Vehicle Type</th><th>Category</th>
                            <th>Working Hours</th><th>Idle Hours</th><th>Breakdown Hours</th>
                            <th>KMs Driven</th><th>Status</th><th>Ownership</th>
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
                ['Daily Equipment Logs Report'],
                [`Report Generated: ${new Date().toLocaleString()}`],
                [`Date Range: ${toDDMMYYYY(effectiveFrom)} to ${toDDMMYYYY(effectiveTo)}`],
                [`Total Records: ${data.length}`],
                [],
                ['Summary Statistics:'],
                [`Total KMs Driven: ${data.reduce((sum, item) => {
                    const kmValue = parseFloat(item.kmsDriven) || 0;
                    return sum + kmValue;
                }, 0).toFixed(1)} km`],
                [`Total Working Hours: ${data.reduce((sum, item) => sum + item.workingHours, 0).toFixed(1)} hrs`],
                [`Total Idle Hours: ${data.reduce((sum, item) => sum + item.idleHours, 0).toFixed(1)} hrs`],
                [`Total Breakdown Hours: ${data.reduce((sum, item) => sum + item.breakdownHours, 0).toFixed(1)} hrs`],
                [`Total noFrontWork Hours: ${data.reduce((sum, item) => sum + item.noFrontWorkHours, 0).toFixed(1)} hrs`],
                [`Total operatorNotAvailable Hours: ${data.reduce((sum, item) => sum + item.operatorNotAvailableHours, 0).toFixed(1)} hrs`],
                
                [],
                ['S.No.', 'Vehicle No.', 'Vehicle Type', 'Category', 'Working Hours', 
                 'Idle Hours', 'Breakdown Hours', 'KMs Driven', 'Status', 'Ownership'],
                ...data.map(item => [
                    item.sno,
                    item.vehicleNo,
                    item.vehicleType,
                    item.vehicleCategory,
                    `${item.kmsDriven} km`,
                    `${item.workingHours} hrs`,
                    `${item.idleHours} hrs`,
                    `${item.breakdownHours} hrs`,
                    `${item.noFrontWorkHours} hrs`,
                    `${item.operatorNotAvailableHours} hrs`,                    
                    item.status,
                    item.ownership
                ])
            ];

            const worksheet = XLSX.utils.aoa_to_sheet(worksheet_data);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Daily Logs');
            XLSX.writeFile(workbook, filename);
            
        } catch (error) {
            console.error('XLS export error:', error);
            alert('XLS export failed. Please install: npm install xlsx');
        }
    };

    const handleExport = async () => {
        const exportData = getExportData();
        
        if (exportData.length === 0) {
            alert('No data available to export.');
            return;
        }

        setIsExporting(true);
        
        try {
            const timestamp = new Date().toISOString().split('T')[0];
            let filename;
            
            switch (selectedExportFormat) {
                case 'csv':
                    filename = `daily-equipment-logs-${timestamp}.csv`;
                    exportToCSV(exportData, filename);
                    break;
                case 'html':
                    filename = `daily-equipment-logs-${timestamp}.html`;
                    exportToHTML(exportData, filename);
                    break;
                case 'xls':
                    filename = `daily-equipment-logs-${timestamp}.xlsx`;
                    await exportToXLS(exportData, filename);
                    break;
                default:
                    throw new Error('Invalid export format selected');
            }
            
            alert(`Export completed successfully! File: ${filename} (${exportData.length} records)`);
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
                            Export Count:
                        </label>
                        <input
                            type="number"
                            min="1"
                            max={dailyLogs.length}
                            placeholder={`Max: ${dailyLogs.length}`}
                            value={customExportCount}
                            onChange={(e) => setCustomExportCount(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                            Leave empty to export all {dailyLogs.length} records
                        </p>
                    </div>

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
                                        className="text-purple-600 focus:ring-purple-500"
                                    />
                                    <span className="text-sm">{format.icon} {format.label}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                    
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <p className="text-sm text-blue-700">
                            <strong>Records to export:</strong> {parseInt(customExportCount) || dailyLogs.length} vehicles
                        </p>
                        <p className="text-xs text-blue-600 mt-1">
                            Date Range: ${toDDMMYYYY(effectiveFrom)} to ${toDDMMYYYY(effectiveTo)}
                        </p>
                    </div>
                </div>
                
                <div className="flex space-x-3 mt-6">
                    <button
                        onClick={handleExport}
                        disabled={isExporting}
                        className="flex-1 px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm font-medium flex items-center justify-center space-x-2"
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
                        onClick={() => {
                            setShowExportModal(false);
                            setCustomExportCount('');
                        }}
                        disabled={isExporting}
                        className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors text-sm font-medium"
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );

    const indexOfLastRecord = currentPage * recordsPerPage;
    const indexOfFirstRecord = indexOfLastRecord - recordsPerPage;
    const sortedRecords = useMemo(() => {
        return [...dailyLogs].sort((a, b) => {
            const av = a[sortBy], bv = b[sortBy];
            return sortOrder === 'asc' ? av - bv : bv - av;
        });
    }, [dailyLogs, sortBy, sortOrder]);
    const currentRecords = sortedRecords.slice(indexOfFirstRecord, indexOfLastRecord);
    const nPages = Math.ceil(dailyLogs.length / recordsPerPage);

    const startPage = Math.floor((currentPage - 1) / pageNumbersToShow) * pageNumbersToShow + 1;
    const endPage = Math.min(startPage + pageNumbersToShow - 1, nPages);
    const pageNumbers = [...Array(endPage - startPage + 1).keys()].map(i => startPage + i);

    const nextPage = () => {
        if (currentPage < nPages) setCurrentPage(currentPage + 1);
    };

    const prevPage = () => {
        if (currentPage > 1) setCurrentPage(currentPage - 1);
    };

    const nextBlock = () => {
        const nextStart = startPage + pageNumbersToShow;
        if (nextStart <= nPages) setCurrentPage(nextStart);
    };

    const prevBlock = () => {
        const prevStart = startPage - pageNumbersToShow;
        if (prevStart > 0) setCurrentPage(prevStart);
        else setCurrentPage(1);
    };

    const handleSort = (field) => {
        if (sortBy === field) {
            setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
        } else {
            setSortBy(field);
            setSortOrder('desc');
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
           
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 space-y-4 sm:space-y-0">
                <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1 w-full sm:w-auto">
                    <button
                        onClick={() => setOwnedOrHiredFilter('Both')}
                        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${ownedOrHiredFilter === 'Both' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
                    >
                        Both
                    </button>
                    <button
                        onClick={() => setOwnedOrHiredFilter('Own')}
                        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${ownedOrHiredFilter === 'Own' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
                    >
                        Own
                    </button>
                    <button
                        onClick={() => setOwnedOrHiredFilter('Hire')}
                        className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${ownedOrHiredFilter === 'Hire' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
                    >
                        Hire
                    </button>
                </div>
                <select
                    value={dateRange}
                    onChange={(e) => onChangeDateRangeSelect(e.target.value)}
                    className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                    <option value="past7days">Past 7 days</option>
                    <option value="past30days">Past 30 days</option>
                    <option value="past90days">Past 90 days</option>
                    <option value="custom">Custom range…</option>
                </select>
            </div>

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
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
                            <input
                                type="date"
                                value={customToDate}
                                onChange={(e) => handleDateRangeChange('to', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            />
                        </div>
                    </div>
                    <div className="flex items-center justify-between">
                        <div className="flex space-x-3">
                            <button
                                onClick={applyDateFilter}
                                disabled={
                                    !customFromDate ||
                                    !customToDate ||
                                    new Date(customFromDate) > new Date(customToDate)
                                }
                                className="px-4 py-2 bg-purple-500 hover:bg-purple-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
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
                                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                                Filter Applied
                            </div>
                        )}
                    </div>
                </div>
            )}

            {loading && <LoadingSpinner label="Loading daily logs..." />}

            {error && (
                <div className="text-xs text-red-600">{error}</div>
            )}

            {!loading && !error && filteredSummaryData.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-4 sm:p-6 border border-purple-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <p className="text-sm font-medium text-purple-600 mb-2">Total Working Hours {summaryTitle}</p>
                                <p className="text-2xl sm:text-3xl font-bold text-purple-900">
                                    {filteredSummaryData.reduce((sum, log) => sum + log.workingHours, 0).toFixed(1)}hrs
                                </p>
                            </div>
                            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg ml-3">
                                <Clock className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-4 sm:p-6 border border-orange-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <p className="text-sm font-medium text-orange-600 mb-2">Total Idle Hours {summaryTitle}</p>
                                <p className="text-2xl sm:text-3xl font-bold text-orange-900">
                                    {filteredSummaryData.reduce((sum, log) => sum + log.idleHours, 0).toFixed(1)}hrs
                                </p>
                            </div>
                            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg ml-3">
                                <Clock className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-4 sm:p-6 border border-purple-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                        <div className="flex items-center justify-between">
                            <div className="flex-1">
                                <p className="text-sm font-medium text-purple-600 mb-2">Total KMs Driven {summaryTitle}</p>
                                <p className="text-2xl sm:text-3xl font-bold text-purple-900">
                                    {filteredSummaryData.reduce((sum, log) => {
                                        const kmValue = parseFloat(log.kmsDriven) || 0;
                                        return sum + kmValue;
                                    }, 0).toFixed(1)}km
                                </p>
                            </div>
                            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg ml-3">
                                <Activity className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            {!loading && !error && dailyLogs.length > 0 && (
                <div className="mb-8">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-xl font-semibold text-gray-900">Vehicle Tracking Summary</h3>
                        <div className="flex items-center space-x-3">
                            <select
                                value={selectedEquipmentType}
                                onChange={(e) => setSelectedEquipmentType(e.target.value)}
                                className="w-auto px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            >
                                <option value="all">All Types</option>
                                {uniqueEquipmentTypes.map((type, index) => (
                                    <option key={index} value={type.toLowerCase()}>{type}</option>
                                ))}
                            </select>
                            <button
                                onClick={() => setShowExportModal(true)}
                                disabled={loading || dailyLogs.length === 0}
                                className="flex items-center justify-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                            >
                                <Download className="w-4 h-4" />
                                <span className="text-sm font-medium">Export ({dailyLogs.length})</span>
                            </button>
                        </div>
                    </div>
                    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
                        <div className="overflow-x-auto">
                            <table id="vehicleTrackingTable" className="w-full">
                                <thead className="bg-gray-50 border-b border-gray-200">
                                    <tr>
                                        <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider w-12">
                                            S.No.
                                        </th>
                                        <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                            Vehicle No.
                                        </th>
                                        <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                            Vehicle Type
                                        </th>
                                         <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort('kmsDriven')}>
                                            KMs Driven
                                            <ArrowUpDown className="w-3 h-3 inline ml-1" />
                                        </th>
                                        <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort('workingHours')}>
                                            Working Hours
                                            <ArrowUpDown className="w-3 h-3 inline ml-1" />
                                        </th>
                                        <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort('idleHours')}>
                                            Idle Hours
                                            <ArrowUpDown className="w-3 h-3 inline ml-1" />
                                        </th>
                                        <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                            Breakdown Hours
                                        </th>
                                        <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                             No Work Front
                                        </th>
                                        <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                             Operator Not Available
                                        </th>
                                       
                                        <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                                            Status
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {currentRecords.map((log) => (
                                        <tr key={`${log.vehicleNo}-${log.sno}`} className="hover:bg-gray-50 transition-colors duration-150">
                                            <td className="px-3 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">{log.sno}</td>
                                            <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-gray-900">{log.vehicleNo}</div>
                                            </td>
                                            <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm text-gray-900">{log.vehicleCategory}</div>
                                                <span
                                                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getCategoryColor(log.ownership)}`}
                                                >
                                                    {log.ownership}
                                                </span>
                                            </td>
                                             <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-purple-900">
                                                    {log.kmsDriven}
                                                </div>
                                            </td>
                                            <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-purple-900">{log.workingHours} hrs</div>
                                            </td>
                                            <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-purple-900">{log.idleHours} hrs</div>
                                            </td>
                                            <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-purple-900">{log.breakdownHours} hrs</div>
                                            </td>
                                            <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-purple-900">{log.noFrontWorkHours} hrs</div>
                                            </td>
                                            <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-purple-900">{log.operatorNotAvailableHours} hrs</div>
                                            </td>
                                           
                                            <td className="px-3 sm:px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(log.status)}`}>
                                                    {log.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="flex items-center justify-between px-3 sm:px-6 py-3 border-t border-gray-100">
                            <div className="text-xs text-gray-600">
                                Showing {indexOfFirstRecord + 1}–{Math.min(indexOfLastRecord, dailyLogs.length)} of {dailyLogs.length}
                            </div>
                            <div className="flex items-center space-x-2">
                                {startPage > 1 && (
                                    <button
                                        onClick={prevBlock}
                                        className="px-3 py-1.5 text-sm rounded-md border bg-white hover:bg-gray-50 disabled:opacity-50"
                                    >
                                        Prev
                                    </button>
                                )}
                                {pageNumbers.map(number => (
                                    <button
                                        key={number}
                                        onClick={() => setCurrentPage(number)}
                                        className={`px-3 py-1.5 text-sm rounded-md border ${currentPage === number ? 'bg-purple-600 text-white' : 'bg-white hover:bg-gray-50'}`}
                                    >
                                        {number}
                                    </button>
                                ))}
                                {endPage < nPages && (
                                    <button
                                        onClick={nextBlock}
                                        className="px-3 py-1.5 text-sm rounded-md border bg-white hover:bg-gray-50 disabled:opacity-50"
                                    >
                                        Next
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {!loading && !error && dailyLogs.length === 0 && (
                <div className="text-center py-8 text-gray-600 text-sm">
                    No daily logs found for the selected filters.
                </div>
            )}
            {showExportModal && <ExportModal />}
        </div>
    );
};

export default DailyLogs;