import React, { useState, useEffect } from "react"
import {
  Clock,
  Download,
  Filter,
  AlertTriangle,
  CheckCircle,
  Activity,
  ChevronDown,
  ChevronRight,
  MapPin,
  User,
  Fuel,
  Wrench,
} from "lucide-react"

// Assuming utilApi.js is in a sibling or parent directory, adjust path as needed
// For demonstration, I'm providing a mock apiService and toDDMMYYYY
// You should replace these with your actual imports.

// Mock for apiService (replace with your actual apiService import)
const apiService = {
  post: (url, data) => {
    console.log(`API Call: ${url} with data:`, data);
    return new Promise((resolve) => {
      setTimeout(() => {
        // This is mock data, replace with actual API response structure
        const mockResponseData = [
          {
            sno: 1,
            vehicleCategory: "Excavator",
            ownedOrHired: "Hire",
            engineHours: "9.2",
            idlingTime: "2.3",
            distanceTravelled: "0",
            breakdownHours: "0.5",
            equipmentNumber: "AP29CK9876",
            equipmentId: "EXC-001",
            operator: "Suresh Reddy",
            operatorPhone: "+91-9876543211",
            vendor: "L&T Construction Equipment",
            project: "Kaleshwaram Irrigation",
            shift: "Day Shift (06:00-18:00)",
            productionData: "150 cubic meters excavated",
            fuelConsumed: 115.2,
            location: "Dam Site - Section A",
            workDescription: "Foundation excavation for dam structure",
            issues: [],
            operatorRemarks: "Normal operation, completed target excavation",
            utilizationToday: 96.3, // Assuming utilizationToday is calculated or provided
            efficiency: 12.5,
          },
          {
            sno: 2,
            vehicleCategory: "Tipper",
            ownedOrHired: "Own",
            engineHours: "8.5",
            idlingTime: "3.0",
            distanceTravelled: "187",
            breakdownHours: "0.5",
            equipmentNumber: "TS09FA1234",
            equipmentId: "TIP-001",
            operator: "Rajesh Kumar",
            operatorPhone: "+91-9876543210",
            project: "Hyderabad Metro Phase-III",
            shift: "Day Shift (06:00-18:00)",
            trips: 12,
            productionData: "240 tons material transported",
            fuelConsumed: 95.5,
            location: "Site A to Dumping Yard",
            workDescription: "Material transportation from excavation site",
            issues: ["Minor hydraulic leak - repaired"],
            operatorRemarks: "Completed all assigned trips, minor maintenance required",
            utilizationToday: 88.5,
            efficiency: 4.2,
          },
          {
            sno: 3,
            vehicleCategory: "Loader",
            ownedOrHired: "Own",
            engineHours: "7.8",
            idlingTime: "3.7",
            distanceTravelled: "45",
            breakdownHours: "0.5",
            equipmentNumber: "TG12AB5678",
            equipmentId: "LDR-003",
            operator: "Venkat Rao",
            operatorPhone: "+91-9876543212",
            project: "Polavaram Dam",
            shift: "Day Shift (06:00-18:00)",
            trips: 8,
            productionData: "180 tons material loaded",
            fuelConsumed: 75.0,
            location: "Material Loading Area",
            workDescription: "Loading material for transportation",
            issues: [],
            operatorRemarks: "Smooth operation, all targets met",
            utilizationToday: 78.5,
            efficiency: 5.8,
          },
        ];
        resolve({ data: mockResponseData });
      }, 500);
    });
  },
};

// Mock for toDDMMYYYY (replace with your actual toDDMMYYYY import)
const toDDMMYYYY = (dateString) => {
  if (!dateString) return '';
  const [year, month, day] = dateString.split('-');
  return `${day}-${month}-${year}`;
};

// Your actual API call function
export function fetchdailylogs({ fromDate, toDate, ownedOrHired = 'Both' } = {}) {
  return apiService.post('/v1/daily-log', {
    fromDate: toDDMMYYYY(fromDate),
    toDate: toDDMMYYYY(toDate),
    ownedOrHired,
  });
}

const DailyLogs = () => {
  const [selectedDate, setSelectedDate] = useState("2025-07-29")
  const [selectedShift, setSelectedShift] = useState("all")
  const [selectedEquipmentType, setSelectedEquipmentType] = useState("all")
  const [expandedRows, setExpandedRows] = useState(new Set())
  const [dailyLogs, setDailyLogs] = useState([]); // State to store fetched logs
  const [loading, setLoading] = useState(true); // Loading state
  const [error, setError] = useState(null); // Error state

  // Function to fetch data from the API
  const getDailyLogs = async () => {
    setLoading(true);
    setError(null);
    try {
      // Map filter values to what the API expects
      const ownedOrHiredParam = selectedEquipmentType === 'all' ? 'Both' : selectedEquipmentType;

      const response = await fetchdailylogs({
        fromDate: selectedDate,
        toDate: selectedDate, // Assuming fromDate and toDate are the same for daily logs
        ownedOrHired: ownedOrHiredParam,
      });

      // Transform API response to match your component's expected data structure
      const transformedData = response.data
        .filter(log => {
          // Client-side filtering for shift and equipment type if not handled by API
          const matchesShift = selectedShift === 'all' ||
            (selectedShift === 'day' && log.shift.toLowerCase().includes('day')) ||
            (selectedShift === 'night' && log.shift.toLowerCase().includes('night'));

          const matchesEquipmentType = selectedEquipmentType === 'all' ||
            log.vehicleCategory.toLowerCase() === selectedEquipmentType.toLowerCase();

          return matchesShift && matchesEquipmentType;
        })
        .map(log => ({
          equipmentId: log.equipmentId || `SNO-${log.sno}`, // Use existing ID or create one
          equipmentNumber: log.equipmentNumber,
          equipmentType: log.vehicleCategory,
          category: log.ownedOrHired,
          operator: log.operator,
          operatorPhone: log.operatorPhone,
          vendor: log.vendor, // Optional, might be missing for 'Own' vehicles
          project: log.project,
          shift: log.shift,
          workingHours: parseFloat(log.engineHours),
          idleHours: parseFloat(log.idlingTime),
          breakdownHours: parseFloat(log.breakdownHours),
          kmRun: parseInt(log.distanceTravelled),
          trips: log.trips, // Optional, only for tippers/loaders
          operatingHours: parseFloat(log.engineHours), // Assuming this maps to engineHours
          productionData: log.productionData,
          fuelConsumed: parseFloat(log.fuelConsumed),
          location: log.location,
          workDescription: log.workDescription,
          issues: log.issues || [], // Ensure issues is an array
          operatorRemarks: log.operatorRemarks,
          utilizationToday: log.utilizationToday, // Assuming API provides this
          efficiency: log.efficiency,
        }));

      setDailyLogs(transformedData);
    } catch (err) {
      console.error("Error fetching daily logs:", err);
      setError("Failed to load daily logs.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on initial mount and when filters change
  useEffect(() => {
    getDailyLogs();
  }, [selectedDate, selectedShift, selectedEquipmentType]); // Re-fetch when these change

  const toggleRowExpansion = (equipmentId) => {
    const newExpandedRows = new Set(expandedRows)
    if (newExpandedRows.has(equipmentId)) {
      newExpandedRows.delete(equipmentId)
    } else {
      newExpandedRows.add(equipmentId)
    }
    setExpandedRows(newExpandedRows)
  }

  const getStatusColor = (issues) => {
    return issues.length > 0 ? "text-red-600 bg-red-100 border-red-200" : "text-green-600 bg-green-100 border-green-200"
  }

  const getCategoryColor = (category) => {
    return category === "Own"
      ? "text-green-600 bg-green-100 border-green-200"
      : "text-purple-600 bg-purple-100 border-purple-200"
  }

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Daily Equipment Logs</h1>
          <p className="text-gray-600">Comprehensive daily operation logs for Own & Hire Equipment</p>
        </div>
        <div className="flex items-center space-x-4">
          <button className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700">
            <Download className="w-4 h-4" />
            <span>Export Logs</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Shift</label>
            <select
              value={selectedShift}
              onChange={(e) => setSelectedShift(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="all">All Shifts</option>
              <option value="day">Day Shift</option>
              <option value="night">Night Shift</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Equipment Type</label>
            <select
              value={selectedEquipmentType}
              onChange={(e) => setSelectedEquipmentType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              <option value="all">All Types</option>
              <option value="excavator">Excavators</option>
              <option value="tipper">Tippers</option>
              <option value="loader">Loaders</option>
              <option value="crane">Cranes</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={getDailyLogs} // Trigger fetch on click
              className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
            >
              <Filter className="w-4 h-4" />
              <span>Apply Filters</span>
            </button>
          </div>
        </div>
      </div>

      {/* Loading and Error States */}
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

      {!loading && !error && dailyLogs.length === 0 && (
        <div className="text-center py-8 text-gray-600">
          <p>No daily logs found for the selected filters. 🧐</p>
        </div>
      )}

      {/* Summary Cards */}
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

      {/* Vehicle Tracking Table */}
      {!loading && !error && dailyLogs.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Vehicle Tracking Summary - {selectedDate}</h3>
            <p className="text-sm text-gray-500 mt-1">Click on any row to view detailed information</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12"></th>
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
                {dailyLogs.map((log) => (
                  <React.Fragment key={log.equipmentId}>
                    <tr
                      className="hover:bg-gray-50 cursor-pointer transition-colors duration-150"
                      onClick={() => toggleRowExpansion(log.equipmentId)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button className="text-gray-400 hover:text-gray-600">
                          {expandedRows.has(log.equipmentId) ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </button>
                      </td>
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
                        {log.trips && <div className="text-xs text-gray-500">{log.trips} trips</div>}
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

                    {expandedRows.has(log.equipmentId) && (
                      <tr className="bg-gray-50">
                        <td colSpan={8} className="px-6 py-6">
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {/* Operator & Project Information */}
                            <div className="space-y-4">
                              <div className="bg-white rounded-lg p-4 border border-gray-200">
                                <div className="flex items-center mb-3">
                                  <User className="w-5 h-5 text-blue-600 mr-2" />
                                  <h4 className="text-sm font-semibold text-gray-900">Operator Information</h4>
                                </div>
                                <div className="space-y-2 text-sm">
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Name:</span>
                                    <span className="font-medium text-gray-900">{log.operator}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Phone:</span>
                                    <span className="font-medium text-gray-900">{log.operatorPhone}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Shift:</span>
                                    <span className="font-medium text-gray-900">{log.shift}</span>
                                  </div>
                                  {log.vendor && (
                                    <div className="flex justify-between">
                                      <span className="text-gray-600">Vendor:</span>
                                      <span className="font-medium text-gray-900">{log.vendor}</span>
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div className="bg-white rounded-lg p-4 border border-gray-200">
                                <div className="flex items-center mb-3">
                                  <MapPin className="w-5 h-5 text-green-600 mr-2" />
                                  <h4 className="text-sm font-semibold text-gray-900">Location & Project</h4>
                                </div>
                                <div className="space-y-2 text-sm">
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Project:</span>
                                    <span className="font-medium text-gray-900">{log.project}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Location:</span>
                                    <span className="font-medium text-gray-900">{log.location}</span>
                                  </div>
                                  <div className="mt-3">
                                    <span className="text-gray-600">Work Description:</span>
                                    <p className="font-medium text-gray-900 mt-1">{log.workDescription}</p>
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Performance & Fuel Information */}
                            <div className="space-y-4">
                              <div className="bg-white rounded-lg p-4 border border-gray-200">
                                <div className="flex items-center mb-3">
                                  <Fuel className="w-5 h-5 text-orange-600 mr-2" />
                                  <h4 className="text-sm font-semibold text-gray-900">Fuel & Performance</h4>
                                </div>
                                <div className="space-y-2 text-sm">
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Fuel Consumed:</span>
                                    <span className="font-medium text-gray-900">{log.fuelConsumed}L</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Efficiency:</span>
                                    <span className="font-medium text-gray-900">{log.efficiency}L/Hr</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Production:</span>
                                    <span className="font-medium text-gray-900">{log.productionData}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span className="text-gray-600">Utilization:</span>
                                    <span className="font-medium text-orange-600">
                                      {log.utilizationToday?.toFixed(1) || 'N/A'}%
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="bg-white rounded-lg p-4 border border-gray-200">
                                <div className="flex items-center mb-3">
                                  <Wrench className="w-5 h-5 text-purple-600 mr-2" />
                                  <h4 className="text-sm font-semibold text-gray-900">Status & Remarks</h4>
                                </div>
                                <div className="space-y-2 text-sm">
                                  {log.issues?.length > 0 ? (
                                    <div>
                                      <span className="text-gray-600">Issues:</span>
                                      <ul className="mt-1 space-y-1">
                                        {log.issues.map((issue, index) => (
                                          <li key={index} className="text-red-600 font-medium">
                                            • {issue}
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  ) : (
                                    <div className="flex items-center text-green-600">
                                      <CheckCircle className="w-4 h-4 mr-2" />
                                      <span className="font-medium">No Issues Reported</span>
                                    </div>
                                  )}
                                  <div className="mt-3">
                                    <span className="text-gray-600">Operator Remarks:</span>
                                    <p className="font-medium text-gray-900 mt-1">{log.operatorRemarks}</p>
                                  </div>
                                </div>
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

          <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-600">Total Vehicles: </span>
                <span className="font-bold text-gray-900">{dailyLogs.length}</span>
              </div>
              <div>
                <span className="font-medium text-gray-600">Total Working: </span>
                <span className="font-bold text-green-600">
                  {dailyLogs.reduce((sum, log) => sum + log.workingHours, 0).toFixed(1)} hrs
                </span>
              </div>
              <div>
                <span className="font-medium text-gray-600">Total Idle: </span>
                <span className="font-bold text-yellow-600">
                  {dailyLogs.reduce((sum, log) => sum + log.idleHours, 0).toFixed(1)} hrs
                </span>
              </div>
              <div>
                <span className="font-medium text-gray-600">Total Breakdown: </span>
                <span className="font-bold text-red-600">
                  {dailyLogs.reduce((sum, log) => sum + log.breakdownHours, 0).toFixed(1)} hrs
                </span>
              </div>
              <div>
                <span className="font-medium text-gray-600">Total Distance: </span>
                <span className="font-bold text-blue-600">
                  {dailyLogs.reduce((sum, log) => sum + log.kmRun, 0)} km
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DailyLogs;