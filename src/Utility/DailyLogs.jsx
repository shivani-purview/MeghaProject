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
import { fetchdailylogs } from '../Api/UtilityApi';


const DailyLogs = () => {
    const [fromDate, setFromDate] = useState("2025-08-06");
    const [toDate, setToDate] = useState("2025-08-18");
    const [ownedOrHiredFilter, setOwnedOrHiredFilter] = useState("Both");
    const [selectedEquipmentType, setSelectedEquipmentType] = useState("all");
    const [dailyLogs, setDailyLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const recordsPerPage = 10; // Fixed records per page
    const pageNumbersToShow = 5;

    // Helper function to format date
    const toDDMMYYYY = (dateString) => {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}-${month}-${year}`;
    };

    const getDailyLogs = async () => {
        setLoading(true);
        setError(null);
        try {
            const responseData = await fetchdailylogs({
                fromDate: fromDate,
                toDate: toDate,
                ownedOrHired: ownedOrHiredFilter,
            });

            const filteredAndTransformedData = (Array.isArray(responseData) ? responseData : [])
                .filter(log => {
                    const logEquipmentType = log.vehicleCategory || '';
                    const matchesEquipmentType = selectedEquipmentType === 'all' || logEquipmentType.toLowerCase() === selectedEquipmentType.toLowerCase();
                    return matchesEquipmentType;
                })
                .map(log => ({
                    sno: log.sno || 'N/A',
                    equipmentId: log.equipmentId || `SNO-${log.sno || Math.random().toString(36).substring(7)}`,
                    equipmentNumber: log.equipmentNumber || 'N/A',
                    equipmentType: log.vehicleCategory || 'N/A',
                    category: log.ownedOrHired || 'N/A',
                    operator: log.operator || 'N/A',
                    operatorPhone: log.operatorPhone || 'N/A',
                    vendor: log.vendor || 'N/A',
                    project: log.project || 'N/A',
                    shift: log.shift || 'N/A',
                    workingHours: parseFloat(log.engineHours) || 0,
                    idleHours: parseFloat(log.idlingTime) || 0,
                    breakdownHours: parseFloat(log.breakdownHours) || 0,
                    kmRun: parseInt(log.distanceTravelled) || 0,
                    trips: log.trips || 0,
                    operatingHours: parseFloat(log.engineHours) || 0,
                    productionData: log.productionData || 'N/A',
                    fuelConsumed: parseFloat(log.fuelConsumed) || 0,
                    location: log.location || 'N/A',
                    workDescription: log.workDescription || 'N/A',
                    issues: log.issues || [],
                    efficiency: parseFloat(log.efficiency) || 0,
                }));

            setDailyLogs(filteredAndTransformedData);
            setCurrentPage(1); // Reset to first page on new filter
        } catch (err) {
            console.error("Error fetching daily logs:", err);
            setError("Failed to load daily logs. Please check your network connection or try again.");
            setDailyLogs([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (fromDate && toDate) {
            getDailyLogs();
        } else {
            setLoading(false);
            setDailyLogs([]);
        }
    }, [fromDate, toDate, ownedOrHiredFilter, selectedEquipmentType]);

    const getStatusColor = (issues) => {
        return issues.length > 0 ? "text-red-600 bg-red-100 border-red-200" : "text-green-600 bg-green-100 border-green-200"
    }

    const getCategoryColor = (category) => {
        return category === "Own"
            ? "text-green-600 bg-green-100 border-green-200"
            : "text-purple-600 bg-purple-100 border-purple-200"
    }

    const exportReport = () => {
        // Implement export logic here (e.g., to CSV or Excel)
        console.log("Exporting report...");
    };

    // Extract unique equipment types for the dropdown
    const uniqueEquipmentTypes = [...new Set(dailyLogs.map(log => log.equipmentType))].filter(Boolean);

    // Pagination logic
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

    return (
        <div className="space-y-6 px-8 py-6">
            {/* Header with title and description */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Daily Equipment Logs</h1>
                <p className="text-gray-600">Comprehensive daily operation logs for Own & Hire Equipment</p>
            </div>

            {/* Data Tabs for Owned/Hired/Both */}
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
            
            {/* Loading, Error, and Summary Cards */}
            {loading && (
                <div className="text-center py-8 text-gray-600">
                    <p>Loading daily logs... ⏳</p>
                </div>
            )}

            {error && (
                <div className="text-center py-8 text-red-600">
                    <p>Error: {error} 🙁</p>
                </div>
            )}

            {!loading && !error && dailyLogs.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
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
                                <p className="text-sm font-medium text-gray-600">Breakdown Hours</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {dailyLogs.reduce((sum, log) => sum + log.breakdownHours, 0).toFixed(1)}hrs
                                </p>
                            </div>
                            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                                <AlertTriangle className="w-6 h-6 text-red-600" />
                            </div>
                        </div>
                    </div>
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600">Avg Utilization</p>
                                <p className="text-2xl font-bold text-gray-900">
                                    {(dailyLogs.reduce((sum, log) => sum + log.utilizationToday, 0) / dailyLogs.length).toFixed(1)}%
                                </p>
                            </div>
                            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                                <Activity className="w-6 h-6 text-orange-600" />
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Filter Controls and Export Button */}
            <div className="flex flex-col md:flex-row items-stretch md:items-end justify-between space-y-4 md:space-y-0 md:space-x-4 p-6 bg-gray-50 rounded-lg border border-gray-200">
                <div className="flex flex-wrap items-end gap-4 w-full">
                    {/* Date Filters */}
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
                    {/* Equipment Type Filter */}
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
                
                {/* Export Button */}
                <div className="w-full md:w-auto">
                    <button
                        onClick={exportReport}
                        className="w-full flex items-center justify-center space-x-2 px-6 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                    >
                        <Download className="w-4 h-4" />
                        <span>Export Logs</span>
                    </button>
                </div>
            </div>

            {/* Empty State */}
            {!loading && !error && dailyLogs.length === 0 && (
                <div className="text-center py-8 text-gray-600">
                    <p>No daily logs found for the selected filters. 🧐</p>
                </div>
            )}

            {/* Vehicle Tracking Table */}
            {!loading && !error && dailyLogs.length > 0 && (
                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200">
                        <h3 className="text-lg font-semibold text-gray-900">Vehicle Tracking Summary - {toDDMMYYYY(fromDate)} to {toDDMMYYYY(toDate)}</h3>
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
                                        Working Hours
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Idle Hours
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Breakdown Hours
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        KMs Driven
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Status
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {currentRecords.map((log) => (
                                    <tr key={log.equipmentId} className="hover:bg-gray-50 transition-colors duration-150">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{log.sno}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-medium text-gray-900">{log.equipmentNumber}</div>
                                            <div className="text-xs text-gray-500">ID: {log.equipmentId}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900">{log.equipmentType}</div>
                                            <span
                                                className={`px-2 py-1 text-xs font-medium rounded-full border ${getCategoryColor(log.category)}`}
                                            >
                                                {log.category}
                                            </span>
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
                                            <div className="text-sm font-medium text-blue-600">
                                                {log.kmRun > 0 ? `${log.kmRun} km` : "N/A"}
                                            </div>
                                            {log.trips && log.trips > 0 && <div className="text-xs text-gray-500">{log.trips} trips</div>}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {log.issues.length > 0 ? (
                                                <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-100 text-red-800 border border-red-200">
                                                    Issues ({log.issues.length})
                                                </span>
                                            ) : (
                                                <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800 border border-green-200">
                                                    Operational
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {/* Pagination Controls with Page Numbers */}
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
        </div>
    );
};

export default DailyLogs;