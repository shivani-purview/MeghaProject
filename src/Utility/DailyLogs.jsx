"use client"

import React, { useState, useEffect } from "react"
import {
    Clock,
    Download,
    Filter,
    AlertTriangle,
    CheckCircle,
    Activity,
    ChevronLeft,
    ChevronRight,
} from "lucide-react"
import { fetchdailylogs } from "../Api/UtilityApi";

 const toDDMMYYYY = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
};

const DailyLogs = () => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    const formatDateForInput = (date) => {
        return date.toISOString().split('T')[0];
    };
    
    const [fromDate, setFromDate] = useState(formatDateForInput(yesterday));
    const [toDate, setToDate] = useState(formatDateForInput(today));
    const [ownedOrHiredFilter, setOwnedOrHiredFilter] = useState("Both");
    const [selectedEquipmentType, setSelectedEquipmentType] = useState("all");
    const [dailyLogs, setDailyLogs] = useState([]);
    const [allLogs, setAllLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [uniqueEquipmentTypes, setUniqueEquipmentTypes] = useState([]);

    const [currentPage, setCurrentPage] = useState(1);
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
            const formattedFromDate = toDDMMYYYY(fromDate);
            const formattedToDate = toDDMMYYYY(toDate);
            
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
                log.vehicleCategory.toLowerCase() === equipmentType.toLowerCase()
            );
        }
        
        setDailyLogs(filteredLogs);
        setCurrentPage(1); 
    };

    useEffect(() => {
        if (fromDate && toDate) {
            getDailyLogs();
        } else {
            setLoading(false);
            setDailyLogs([]);
            setAllLogs([]);
        }
    }, [fromDate, toDate, ownedOrHiredFilter]);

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
                    <p><strong>Date Range:</strong> ${formatDisplayDate(fromDate)} to ${formatDisplayDate(toDate)}</p>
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
                [`Date Range: ${formatDisplayDate(fromDate)} to ${formatDisplayDate(toDate)}`],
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
                                        className="text-blue-600 focus:ring-blue-500"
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
                            Date Range: ${formatDisplayDate(fromDate)} to ${formatDisplayDate(toDate)}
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
    const currentRecords = dailyLogs.slice(indexOfFirstRecord, indexOfLastRecord);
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

    const formatDisplayDate = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    };

    return (
        <div className="space-y-6 px-8 py-6">
           
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Daily Equipment Logs</h1>
                <p className="text-gray-600">Comprehensive daily operation logs for Own & Hire Equipment</p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-start space-x-1 bg-gray-100 rounded-lg p-1">
                <button
                    onClick={() => setOwnedOrHiredFilter('Both')}
                    className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${ownedOrHiredFilter === 'Both' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
                >
                    Both
                </button>
                <button
                    onClick={() => setOwnedOrHiredFilter('Own')}
                    className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${ownedOrHiredFilter === 'Own' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
                >
                    Own
                </button>
                <button
                    onClick={() => setOwnedOrHiredFilter('Hire')}
                    className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${ownedOrHiredFilter === 'Hire' ? 'bg-white text-orange-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
                >
                    Hire
                </button>
            </div>
            
            {loading && (
                <div className="text-center py-8 text-gray-600">
                    <p>Loading daily logs... ⏳</p>
                </div>
            )}

            {error && (
                <div className="text-center py-8 text-red-600">
                    <p>Error: {error} </p>
                </div>
            )}

            {!loading && !error && dailyLogs.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Total Working Hours</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {dailyLogs.reduce((sum, log) => sum + log.workingHours, 0).toFixed(1)}hrs
                                </p>
                            </div>
                            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                                <Clock className="w-6 h-6 text-green-600" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Total Idle Hours</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {dailyLogs.reduce((sum, log) => sum + log.idleHours, 0).toFixed(1)}hrs
                                </p>
                            </div>
                            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                                <Clock className="w-6 h-6 text-yellow-600" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Total KMs Driven</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {dailyLogs.reduce((sum, log) => {
                                        const kmValue = parseFloat(log.kmsDriven) || 0;
                                        return sum + kmValue;
                                    }, 0).toFixed(1)}km
                                </p>
                            </div>
                            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                                <Activity className="w-6 h-6 text-orange-600" />
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            <div className="flex flex-col md:flex-row items-stretch md:items-end justify-between space-y-4 md:space-y-0 md:space-x-4 p-6 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex flex-wrap items-end gap-4 w-full">
                    <div className="flex-1 min-w-[150px] max-w-[200px] space-y-1">
                        <label htmlFor="fromDateFilter" className="block text-xs font-medium text-gray-700">From Date</label>
                        <input
                            id="fromDateFilter"
                            type="date"
                            value={fromDate}
                            onChange={(e) => setFromDate(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        />
                    </div>
                    <div className="flex-1 min-w-[150px] max-w-[200px] space-y-1">
                        <label htmlFor="toDateFilter" className="block text-xs font-medium text-gray-700">To Date</label>
                        <input
                            id="toDateFilter"
                            type="date"
                            value={toDate}
                            onChange={(e) => setToDate(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        />
                    </div>          
                    <div className="flex-1 min-w-[150px] max-w-[200px] space-y-1">
                        <label htmlFor="equipmentTypeFilter" className="block text-xs font-medium text-gray-700">Equipment Type</label>
                        <select
                            id="equipmentTypeFilter"
                            value={selectedEquipmentType}
                            onChange={(e) => setSelectedEquipmentType(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        >
                            <option value="all">All Types</option>
                            {uniqueEquipmentTypes.map((type, index) => (
                                <option key={index} value={type.toLowerCase()}>{type}</option>
                            ))}
                        </select>
                    </div>
                </div>
                
                <div className="w-full md:w-auto">
                    <button
                        onClick={() => setShowExportModal(true)}
                        disabled={loading || dailyLogs.length === 0}
                        className="w-full flex items-center justify-center space-x-2 px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                        <Download className="w-4 h-4" />
                        <span>Export Logs ({dailyLogs.length})</span>
                    </button>
                </div>
            </div>

            {!loading && !error && dailyLogs.length === 0 && (
                <div className="text-center py-8 text-gray-600">
                    <p>No daily logs found for the selected filters. 🧐</p>
                </div>
            )}

            {!loading && !error && dailyLogs.length > 0 && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-900">Vehicle Tracking Summary - {formatDisplayDate(fromDate)} to {formatDisplayDate(toDate)}</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table id="vehicleTrackingTable" className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12">
                                        S.No.
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Vehicle No.
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Vehicle Type
                                    </th>
                                     <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        KMs Driven
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Working Hours
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Idle Hours
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Breakdown Hours
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                         No Work Front
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                         Operator Not Available
                                    </th>
                                   
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {currentRecords.map((log) => (
                                    <tr key={`${log.vehicleNo}-${log.sno}`} className="hover:bg-gray-50 transition-colors duration-150">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{log.sno}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{log.vehicleNo}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">{log.vehicleCategory}</div>
                                            <span
                                                className={`px-2 py-1 text-xs font-medium rounded-full border ${getCategoryColor(log.ownership)}`}
                                            >
                                                {log.ownership}
                                            </span>
                                        </td>
                                         <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-blue-600">
                                                {log.kmsDriven}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-green-600">{log.workingHours} hrs</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-yellow-600">{log.idleHours} hrs</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-red-600">{log.breakdownHours} hrs</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-red-600">{log.noFrontWorkHours} hrs</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-red-600">{log.operatorNotAvailableHours} hrs</div>
                                        </td>
                                       
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(log.status)}`}>
                                                {log.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-t border-gray-200">
                        <div className="text-sm text-gray-700">
                            Showing <span className="font-medium">{indexOfFirstRecord + 1}</span> to <span className="font-medium">{Math.min(indexOfLastRecord, dailyLogs.length)}</span> of <span className="font-medium">{dailyLogs.length}</span> records
                        </div>
                        <div className="flex items-center space-x-2">
                            {startPage > 1 && (
                                <button
                                    onClick={prevBlock}
                                    className="p-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <ChevronLeft className="w-5 h-5" />
                                </button>
                            )}
                            {pageNumbers.map(number => (
                                <button
                                    key={number}
                                    onClick={() => setCurrentPage(number)}
                                    className={`px-3 py-1 rounded-lg text-sm font-medium ${currentPage === number ? 'bg-orange-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                                >
                                    {number}
                                </button>
                            ))}
                            {endPage < nPages && (
                                <button
                                    onClick={nextBlock}
                                    className="p-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <ChevronRight className="w-5 h-5" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}
            {showExportModal && <ExportModal />}
        </div>
    );
};

export default DailyLogs;