import React, { useState, useMemo, useEffect } from 'react';
import { RefreshCw, Search, Download, BarChart3, AlertTriangle } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend, LabelList
} from 'recharts';
import {
  getUtilizationOverall,
  getUtilizationAvailabilityRange,
} from '../Api/UtilityApi';
import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';

/* Date helpers */
const formatDateForDisplay = (date) => date.toISOString().split('T')[0];

// Add this new function
const getYesterday = () => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return formatDateForDisplay(yesterday);
};

const getDateRange = (period) => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1); // Set to yesterday
  
  const fromDate = new Date(yesterday);
  switch (period) {
    case 'past7days': fromDate.setDate(yesterday.getDate() - 7); break;
    case 'past30days': fromDate.setDate(yesterday.getDate() - 30); break;
    case 'past90days': fromDate.setDate(yesterday.getDate() - 90); break;
    default: fromDate.setDate(yesterday.getDate() - 7);
  }
  return { 
    fromDate: formatDateForDisplay(fromDate), 
    toDate: formatDateForDisplay(yesterday) // Use yesterday instead of today
  };
};

/* Simple helpers */
const toNum = (x) => {
  if (x == null) return 0;
  const n = typeof x === 'string' ? parseFloat(x) : x;
  return Number.isFinite(n) ? n : 0;
};

// Helper function to format raw values
const formatRawValue = (rawValue, unit) => {
  const value = toNum(rawValue);
  if (value < 0) {
    return `0 ${unit}`;
  }
  return `${value.toFixed(1)} ${unit}`;
};

const OWN = 'Own';
const HIRED = 'Hired';
const SHIFTS = ['Single Shift', 'Double Shift'];
const DRIVERS = [
  "-- None --",
];

/* Pie Smart Label (adapted from consumption) */
const RAD = Math.PI / 180;
/* Pie Smart Label - FIXED: Remove arrows, keep labels outside for small segments */
/* Pie Smart Label - COMPLETELY REMOVED arrows */
const PieSmartLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, value, name }) => {
  const v = Number(value);
  const labelText = `${name} ${Math.round(v)}%`;

  // Position the label outside for both small and large segments
  const r1 = outerRadius + 30; // Distance from the center (outside the pie)
  const ex = cx + r1 * Math.cos(-midAngle * RAD);
  const ey = cy + r1 * Math.sin(-midAngle * RAD);
  const rightSide = Math.cos(-midAngle * RAD) >= 0;
  const tx = ex + (rightSide ? 5 : -5); // Adjust for label positioning
  const ty = ey;
  const anchor = rightSide ? 'start' : 'end';

  return (
    <text 
      x={tx} 
      y={ty} 
      textAnchor={anchor} 
      dominantBaseline="central" 
      fill="#111827" 
      fontSize={12} 
      fontWeight="bold"
    >
      {labelText}
    </text>
  );
};

/* Bar Smart Label (adapted from consumption) */
const BarSmartLabel = ({ x, y, width, height, value }) => {
  const v = Number(value);
  if (!Number.isFinite(v) || v === 0) return null;
  const cx = x + width / 2;
  const isTall = height >= 26;
  if (isTall) {
    return (
      <text x={cx} y={y + 14} textAnchor="middle" dominantBaseline="middle" fill="#ffffff" fontSize={12} fontWeight="bold">
        {Math.round(v)}%
      </text>
    );
  }
  const ty = Math.max(y - 6, 12);
  return (
    <text x={cx} y={ty} textAnchor="middle" fill="#111827" fontSize={12} fontWeight="bold">
      {Math.round(v)}%
    </text>
  );
};

/* FIXED: Default Pie Charts Component with Click Tracking */
const DefaultPieCharts = ({ unitMode, summary, onClick }) => {
  const createPieData = (utilized, available) => [
    { name: 'Utilized', value: parseFloat(utilized.toFixed(1)), fill: '#059669' },
    { name: 'Available', value: parseFloat(available.toFixed(1)), fill: '#3b82f6' }
  ];

  // FIXED: Handle clicks on specific pie charts
  const handleHoursClick = () => {
    onClick('hrs'); // Pass the unit type
  };

  const handleKilometersClick = () => {
    onClick('km'); // Pass the unit type
  };

  if (unitMode === 'both') {
    const hoursData = createPieData(summary.utilizationTimeData.utilized, summary.utilizationTimeData.available);
    const kmData = createPieData(summary.utilizationKmData.utilized, summary.utilizationKmData.available);
    
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center mb-6 text-center">
            <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />
            Hours-based Equipment
          </h3>
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={hoursData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={120}
                paddingAngle={5}
                dataKey="value"
                onClick={handleHoursClick}
                style={{ cursor: 'pointer' }}
                label={<PieSmartLabel />}
              >
                {hoursData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
                <LabelList content={<PieSmartLabel />} />
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          <p className="text-sm text-gray-500 mt-4 text-center">Click to drill down by ownership →</p>
        </div>
        
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center mb-6 text-center">
            <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />
            Distance-based Equipment
          </h3>
          <ResponsiveContainer width="100%" height={350}>
            <PieChart>
              <Pie
                data={kmData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={120}
                paddingAngle={5}
                dataKey="value"
                onClick={handleKilometersClick}
                style={{ cursor: 'pointer' }}
                label={<PieSmartLabel />}
              >
                {kmData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
                <LabelList content={<PieSmartLabel />} />
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          <p className="text-sm text-gray-500 mt-4 text-center">Click to drill down by ownership →</p>
        </div>
      </div>
    );
  } else {
    const data = unitMode === 'hour' ? summary.utilizationTimeData : summary.utilizationKmData;
    const pieData = createPieData(data.utilized, data.available);
    const title = unitMode === 'hour' ? 'Hours-based Equipment' : 'Distance-based Equipment';
    
    const handleSinglePieClick = () => {
      onClick(unitMode === 'hour' ? 'hrs' : 'km');
    };
    
    return (
      <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center mb-6 text-center">
          <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />
          {title}
        </h3>
        <ResponsiveContainer width="100%" height={350}>
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={80}
              outerRadius={150}
              paddingAngle={5}
              dataKey="value"
              onClick={handleSinglePieClick}
              style={{ cursor: 'pointer' }}
              label={<PieSmartLabel />}
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
              <LabelList content={<PieSmartLabel />} />
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
        <p className="text-sm text-gray-500 mt-4 text-center">Click to drill down by ownership →</p>
      </div>
    );
  }
};

/* Utilization Card */
const UtilizationCard = ({ unitMode, summary, onClick }) => {
  const renderUtilizationData = () => {
    if (unitMode === 'both') {
      return (
        <div className="space-y-3">
          <div className="flex items-center justify-between p-3 bg-white rounded-lg">
            <div>
              <span className="text-2xl sm:text-3xl font-bold text-purple-900">
                {summary.utilizationTimeData.utilized.toFixed(1)}%
              </span>
              <div className="text-xs text-purple-600">Utilized (Hours)</div>
            </div>
            <div>
              <span className="text-2xl sm:text-3xl font-bold text-purple-900">
                {summary.utilizationTimeData.available.toFixed(1)}%
              </span>
              <div className="text-xs text-purple-600">Available (Hours)</div>
            </div>
          </div>
          <div className="flex items-center justify-between p-3 bg-white rounded-lg">
            <div>
              <span className="text-2xl sm:text-3xl font-bold text-purple-900">
                {summary.utilizationKmData.utilized.toFixed(1)}%
              </span>
              <div className="text-xs text-purple-600">Utilized (KM)</div>
            </div>
            <div>
              <span className="text-2xl sm:text-3xl font-bold text-purple-900">
                {summary.utilizationKmData.available.toFixed(1)}%
              </span>
              <div className="text-xs text-purple-600">Available (KM)</div>
            </div>
          </div>
        </div>
      );
    } else {
      const data = unitMode === 'hour' ? summary.utilizationTimeData : summary.utilizationKmData;
      const unit = unitMode === 'hour' ? 'Hours' : 'Kilometers';
      return (
        <div>
          <p className="text-2xl sm:text-3xl font-bold text-purple-900 mt-1">{data.utilized.toFixed(1)}%</p>
          <p className="text-sm text-gray-500">Fleet utilization ({unit})</p>
          <div className="text-sm text-gray-500 mt-2">
            Available: <span className="font-bold">{data.available.toFixed(1)}%</span>
          </div>
        </div>
      );
    }
  };

  return (
    <div 
      className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-4 sm:p-6 border border-purple-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
      onClick={onClick}
    >
      <p className="text-sm font-medium text-purple-600">Fleet Utilization</p>
      {renderUtilizationData()}
      <p className="text-xs text-purple-600 mt-3 flex items-center gap-1">
        <span>Click for detailed analytics</span>
        <span className="text-purple-600">→</span>
      </p>
    </div>
  );
};

/* FIXED: Separate Ownership Charts with Proper Unit Detection */
const SeparateOwnershipCharts = ({ ownData, hiredData, onOwnClick, onHiredClick, selectedUnit, selectedUnitType }) => {
  // FIXED: Use selectedUnitType when available (from pie chart clicks), otherwise use selectedUnit
  const getUnitLabel = () => {
    if (selectedUnitType) {
      return selectedUnitType === 'hrs' ? ' (Hours)' : ' (Kilometers)';
    }
    if (selectedUnit === 'hour') return ' (Hours)';
    if (selectedUnit === 'km') return ' (Kilometers)';
    return '';
  };

  const unitLabel = getUnitLabel();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center mb-6 text-center">
          <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />
          Own Equipment Utilization{unitLabel}
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={[ownData]} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Bar dataKey="utilized" name="Utilized %" fill="#1e40af" onClick={onOwnClick} cursor="pointer">
              <LabelList dataKey="utilized" content={<BarSmartLabel />} />
            </Bar>
            <Bar dataKey="available" name="Available %" fill="#60a5fa" onClick={onOwnClick} cursor="pointer">
              <LabelList dataKey="available" content={<BarSmartLabel />} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <p className="text-sm text-gray-500 mt-2 text-center">Click to drill down by categories →</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center mb-6 text-center">
          <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />
          Hired Equipment Utilization{unitLabel}
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={[hiredData]} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Bar dataKey="utilized" name="Utilized %" fill="#7c3aed" onClick={onHiredClick} cursor="pointer">
              <LabelList dataKey="utilized" content={<BarSmartLabel />} />
            </Bar>
            <Bar dataKey="available" name="Available %" fill="#a78bfa" onClick={onHiredClick} cursor="pointer">
              <LabelList dataKey="available" content={<BarSmartLabel />} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <p className="text-sm text-gray-500 mt-2 text-center">Click to drill down by categories →</p>
      </div>
    </div>
  );
};

/* FIXED: Category-wise Chart with Proper Unit Detection */
const CategoryChart = ({ data, selectedOwnership, onClick, title, selectedUnit, selectedUnitType }) => {
  // FIXED: Use selectedUnitType when available, otherwise use selectedUnit
  const getUnitLabel = () => {
    if (selectedUnitType) {
      return selectedUnitType === 'hrs' ? ' (Hours)' : ' (Kilometers)';
    }
    if (selectedUnit === 'hour') return ' (Hours)';
    if (selectedUnit === 'km') return ' (Kilometers)';
    return '';
  };

  const unitLabel = getUnitLabel();

  const chartData = data.map(item => ({
    name: item.name,
    unit: item.unit,
    utilized: selectedOwnership === 'Own' ? item.ownUtilized : 
               selectedOwnership === 'Hired' ? item.hiredUtilized : 
               (item.ownUtilized + item.hiredUtilized) / 2,
    available: selectedOwnership === 'Own' ? item.ownAvailable : 
               selectedOwnership === 'Hired' ? item.hiredAvailable : 
               (item.ownAvailable + item.hiredAvailable) / 2,
    count: selectedOwnership === 'Own' ? item.ownCount : 
           selectedOwnership === 'Hired' ? item.hiredCount : 
           item.ownCount + item.hiredCount
  }));

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <h3 className="text-lg font-semibold text-gray-900 flex items-center mb-6 text-center">
        <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />
        {title}{unitLabel}
      </h3>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="name" 
            angle={-45} 
            textAnchor="end" 
            height={80}
            interval={0}
            fontSize={11}
          />
          <YAxis domain={[0, 100]} label={{ value: 'Percentage (%)', angle: -90, position: 'insideLeft' }} />
          <Tooltip />
          <Legend />
          <Bar 
            dataKey="utilized" 
            name="Utilized %" 
            fill="#059669"
            onClick={onClick}
            cursor="pointer"
          >
            <LabelList dataKey="utilized" content={<BarSmartLabel />} />
          </Bar>
          <Bar 
            dataKey="available" 
            name="Available %" 
            fill="#3b82f6"
            onClick={onClick}
            cursor="pointer"
          >
            <LabelList dataKey="available" content={<BarSmartLabel />} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="text-sm text-gray-500 mt-4 text-center">Click on category bars to see top/bottom performers →</p>
    </div>
  );
};

/* FIXED: Side by Side Top 5 and Bottom 5 Charts with Proper Unit Detection */
const TopBottomCharts = ({ data, selectedCategory, selectedOwnership, onClick, selectedUnit, selectedUnitType }) => {
  // FIXED: Use selectedUnitType when available, otherwise use selectedUnit
  const getUnitLabel = () => {
    if (selectedUnitType) {
      return selectedUnitType === 'hrs' ? ' - Hours' : ' - Kilometers';
    }
    if (selectedUnit === 'hour') return ' - Hours';
    if (selectedUnit === 'km') return ' - Kilometers';
    return '';
  };

  const unitLabel = getUnitLabel();
  const sortedVehicles = [...data].sort((a, b) => b.utilized - a.utilized);
  const top5 = sortedVehicles.slice(0, 5);
  const bottom5 = sortedVehicles.slice(-5).reverse();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Top 5 Chart */}
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center mb-6 text-center">
          <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />
          Top 5 Performers - {selectedCategory} ({selectedOwnership}{unitLabel})
        </h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={top5} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="name" 
              angle={-45} 
              textAnchor="end" 
              height={100}
              interval={0}
              fontSize={10}
            />
            <YAxis domain={[0, 100]} label={{ value: 'Utilization (%)', angle: -90, position: 'insideLeft' }} />
            <Tooltip />
            <Bar 
              dataKey="utilized" 
              name="Utilization %" 
              fill="#059669"
              onClick={onClick}
              cursor="pointer"
            >
              <LabelList dataKey="utilized" content={<BarSmartLabel />} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <p className="text-sm text-gray-500 mt-4 text-center">Click on bars to filter table →</p>
      </div>

      {/* Bottom 5 Chart */}
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center mb-6 text-center">
          <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
          Bottom 5 Performers - {selectedCategory} ({selectedOwnership}{unitLabel})
        </h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={bottom5} margin={{ top: 20, right: 30, left: 20, bottom: 80 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="name" 
              angle={-45} 
              textAnchor="end" 
              height={100}
              interval={0}
              fontSize={10}
            />
            <YAxis domain={[0, 100]} label={{ value: 'Utilization (%)', angle: -90, position: 'insideLeft' }} />
            <Tooltip />
            <Bar 
              dataKey="utilized" 
              name="Utilization %" 
              fill="#dc2626"
              onClick={onClick}
              cursor="pointer"
            >
              <LabelList dataKey="utilized" content={<BarSmartLabel />} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        <p className="text-sm text-gray-500 mt-4 text-center">Click on bars to filter table →</p>
      </div>
    </div>
  );
};

/* Enhanced Export Modal */
const ExportModal = ({ show, onClose, onExport, filteredDataLength, dateRange, isExporting }) => {
  const [selectedFormat, setSelectedFormat] = useState('csv');

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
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
                    checked={selectedFormat === format.value}
                    onChange={(e) => setSelectedFormat(e.target.value)}
                    className="text-purple-600 focus:ring-purple-500"
                  />
                  <span className="text-sm">{format.icon} {format.label}</span>
                </label>
              ))}
            </div>
          </div>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-sm text-blue-700">
              <strong>Records to export:</strong> {filteredDataLength} utilization records
            </p>
            <p className="text-xs text-blue-600 mt-1">
              Date Range: {dateRange.fromDate} to {dateRange.toDate}
            </p>
          </div>
        </div>
        
        <div className="flex space-x-3 mt-6">
          <button
            onClick={() => onExport(selectedFormat)}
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
            onClick={onClose}
            disabled={isExporting}
            className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors text-sm font-medium"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

/* Enhanced Table with Shift and Driver Dropdowns */
const EnhancedVehicleTable = ({ 
  vehicles, 
  searchTerm, 
  onSearchChange, 
  onExport, 
  unitMode,
  activeFilters = {},
  shifts,
  drivers
}) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [vehicleAssignments, setVehicleAssignments] = useState({});

  const filteredVehicles = useMemo(() => {
    let filtered = [...vehicles];

    if (activeFilters.ownership) {
      filtered = filtered.filter(v => v.ownership === activeFilters.ownership);
    }
    if (activeFilters.category) {
      filtered = filtered.filter(v => v.category === activeFilters.category);
    }
    if (activeFilters.unit) {
      filtered = filtered.filter(v => v.unit === activeFilters.unit);
    }
    if (activeFilters.vehicleIds) {
      filtered = filtered.filter(v => activeFilters.vehicleIds.includes(v.id));
    }

    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(v => 
        v.name.toLowerCase().includes(search) ||
        v.category.toLowerCase().includes(search) ||
        v.ownership.toLowerCase().includes(search)
      );
    }

    filtered.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      
      if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }
      
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [vehicles, activeFilters, searchTerm, sortField, sortDirection]);

  const totalPages = Math.ceil(filteredVehicles.length / pageSize);
  const currentVehicles = filteredVehicles.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleAssignmentChange = (vehicleId, field, value) => {
    setVehicleAssignments(prev => ({
      ...prev,
      [vehicleId]: {
        ...prev[vehicleId],
        [field]: value
      }
    }));
  };

  const getVehicleAssignment = (vehicleId, field, defaultValue) => {
    return vehicleAssignments[vehicleId]?.[field] || defaultValue;
  };

  return (
    <div className="mb-8">
      {/* Header and Controls - UPDATED SECTION */}
      <div className="flex items-center justify-between mb-6">
        {/* Left side - Vehicle Details + Search Bar */}
        <div className="flex items-center gap-4">
          <h3 className="text-xl font-semibold text-gray-900">Vehicle Details</h3>
          
          {/* Search Bar */}
          <div className="w-64">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search vehicles..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Right side - Records Filter + Export Button */}
        <div className="flex items-center gap-4">
          {/* Page Size Selector */}
          <select 
            value={pageSize} 
            onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            {[10, 20, 30].map(size => <option key={size} value={size}>{size} Records</option>)}
          </select>

          {/* Export Button */}
          <button 
            onClick={onExport}
            className="flex items-center justify-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" />
            <span className="text-sm font-medium">Export ({filteredVehicles.length})</span>
          </button>
        </div>
      </div>

        {/* Active Filters Display - REMOVED unit filter */}
        {(activeFilters.ownership || activeFilters.category || activeFilters.vehicleIds) && (
          <div className="flex flex-wrap gap-2 mb-6">
            <span className="text-sm text-gray-500">Active Filters:</span>
            {activeFilters.ownership && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-800">
                ownership: {activeFilters.ownership}
              </span>
            )}
            {activeFilters.category && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-800">
                category: {activeFilters.category}
              </span>
            )}
            {activeFilters.vehicleIds && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-800">
                Selected: {activeFilters.vehicleIds.length} vehicles
              </span>
            )}
          </div>
        )}

      {/* Table Container - REMOVED background styling */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th 
                  className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100" 
                  onClick={() => handleSort('name')}
                >
                  Vehicle Name {sortField === 'name' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100" 
                  onClick={() => handleSort('category')}
                >
                  Category {sortField === 'category' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100" 
                  onClick={() => handleSort('ownership')}
                >
                  Ownership {sortField === 'ownership' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Measuring Unit
                </th>
                <th 
                  className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100" 
                  onClick={() => handleSort('utilized')}
                >
                  Utilization {sortField === 'utilized' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th 
                  className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100" 
                  onClick={() => handleSort('available')}
                >
                  Availability {sortField === 'available' && (sortDirection === 'asc' ? '↑' : '↓')}
                </th>
                <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Shift
                </th>
                <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                  Driver Assignment
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {currentVehicles.map((vehicle, idx) => (
                <tr key={vehicle.id} className="hover:bg-gray-50 transition-colors duration-150">
                  <td className="px-3 sm:px-6 py-4 text-sm font-semibold text-gray-900">{vehicle.name}</td>
                  <td className="px-3 sm:px-6 py-4 text-sm text-gray-900">{vehicle.category}</td>
                  <td className="px-3 sm:px-6 py-4 text-sm">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                      vehicle.ownership === 'Own' ? 'bg-purple-100 text-purple-800' : 'bg-cyan-100 text-cyan-800'
                    }`}>
                      {vehicle.ownership}
                    </span>
                  </td>
                  <td className="px-3 sm:px-6 py-4 text-sm font-mono text-gray-900">{unitMode === 'both' ? vehicle.unit : (unitMode === 'hour' ? 'hrs' : 'km')}</td>
                  <td className="px-3 sm:px-6 py-4 text-sm">
                    <span className="font-bold text-purple-900">{vehicle.utilized.toFixed(1)}%</span>
                    <div className="text-xs text-gray-500">
                      {vehicle.unit === 'hrs' 
                        ? formatRawValue(vehicle.utilizationRaw, 'hrs')
                        : formatRawValue(vehicle.utilizationRaw, 'km')
                      }
                    </div>
                  </td>
                  <td className="px-3 sm:px-6 py-4 text-sm">
                    <span className="font-bold text-purple-900">{vehicle.available.toFixed(1)}%</span>
                    <div className="text-xs text-gray-500">
                      {vehicle.unit === 'hrs' 
                        ? formatRawValue(vehicle.availabilityRaw, 'hrs')
                        : formatRawValue(vehicle.availabilityRaw, 'km')
                      }
                    </div>
                  </td>
                  <td className="px-3 sm:px-6 py-4 text-sm">
                    <select
                      value={getVehicleAssignment(vehicle.id, 'shift', vehicle.shift)}
                      onChange={(e) => handleAssignmentChange(vehicle.id, 'shift', e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent w-full"
                    >
                      {shifts.map(shift => (
                        <option key={shift} value={shift}>{shift}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 sm:px-6 py-4 text-sm">
                    <select
                      value={getVehicleAssignment(vehicle.id, 'driver', vehicle.driver)}
                      onChange={(e) => handleAssignmentChange(vehicle.id, 'driver', e.target.value)}
                      className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent w-full"
                    >
                      {drivers.map(driver => (
                        <option key={driver} value={driver}>{driver}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <div className="text-xs text-gray-600">
              Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, filteredVehicles.length)} of {filteredVehicles.length} vehicles
            </div>
            <div className="flex items-center space-x-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(currentPage - 1)}
                className="px-3 py-1.5 text-sm rounded-md border disabled:opacity-50 bg-white hover:bg-gray-50"
              >
                Prev
              </button>
              
              <span className="text-sm text-gray-700">
                Page {currentPage} of {totalPages}
              </span>
              
              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(currentPage + 1)}
                className="px-3 py-1.5 text-sm rounded-md border disabled:opacity-50 bg-white hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* Main Component */
/** ================== Main Component ================== **/
const UtilVsAvail = () => {
  // drilled UI state (keep your existing defaults)
  const [selectedUnit, setSelectedUnit] = useState('hour');
  const [selectedPeriod, setSelectedPeriod] = useState('past7days');
  const [showCustomDatePicker, setShowCustomDatePicker] = useState(false);
  const [customFromDate, setCustomFromDate] = useState('');
  const [customToDate, setCustomToDate] = useState('');
  const [isDateFilterApplied, setIsDateFilterApplied] = useState(false);

  const [drilldownLevel, setDrilldownLevel] = useState(0);
  const [selectedOwnership, setSelectedOwnership] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showExportModal, setShowExportModal] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [selectedUnitType, setSelectedUnitType] = useState(null); // 'hrs' | 'km' from pie clicks

  // NEW: API data state
  const [apiData, setApiData] = useState(null); // mapped data ready for UI
  const [loadingApi, setLoadingApi] = useState(false);
  const [apiError, setApiError] = useState('');

  const onChangeDateRangeSelect = (val) => {
    setSelectedPeriod(val);
    if (val === 'custom') {
      setShowCustomDatePicker(true);
      // Set default custom dates to last 7 days if not set, but ensure they don't exceed yesterday
      if (!customFromDate || !customToDate) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const weekAgo = new Date(yesterday);
        weekAgo.setDate(yesterday.getDate() - 7);
        setCustomFromDate(formatDateForDisplay(weekAgo));
        setCustomToDate(formatDateForDisplay(yesterday)); // Use yesterday instead of today
      }
    } else {
      setShowCustomDatePicker(false);
      setIsDateFilterApplied(false);
    }
  };

  const handleDateRangeChange = (field, value) => {
    const selectedDate = new Date(value);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    
    // Prevent selection of dates after yesterday
    if (selectedDate > yesterday) {
      alert('Please select a date up to yesterday only.');
      return;
    }
    
    if (field === 'from') setCustomFromDate(value);
    if (field === 'to') setCustomToDate(value);
    setIsDateFilterApplied(false);
  };

  const applyDateFilter = () => {
    if (!customFromDate || !customToDate) return;
    if (new Date(customFromDate) > new Date(customToDate)) return;
    setIsDateFilterApplied(true);
    setShowCustomDatePicker(false);
  };

  const clearDateFilter = () => {
    setCustomFromDate('');
    setCustomToDate('');
    setIsDateFilterApplied(false);
    setSelectedPeriod('past7days');
    setShowCustomDatePicker(false);
  };

  // REPLACE the existing getDateRange usage with this:
  const getEffectiveDateRange = () => {
    if (selectedPeriod === 'custom' && isDateFilterApplied && customFromDate && customToDate) {
      return { fromDate: customFromDate, toDate: customToDate };
    }
    return getDateRange(selectedPeriod);
  };

  const { fromDate: effectiveFrom, toDate: effectiveTo } = getEffectiveDateRange();

  /** ---------- map backend -> UI shapes your charts expect ---------- **/
  const mapApiToUi = (overall, range) => {
    // summary from overall
    const summary = {
      totalEquipment: toNum(overall?.totalDistinct),
      ownEquipment: toNum(overall?.ownedDistinct),
      hireEquipment: toNum(overall?.hiredDistinct),
      utilizationTimeData: {
        utilized: toNum(range?.hours?.overallUtilization),
        available: toNum(range?.hours?.overallAvailability),
      },
      utilizationKmData: {
        utilized: toNum(range?.kms?.overallUtilization),
        available: toNum(range?.kms?.overallAvailability),
      },
    };

    // breakdown bars (Own/Hired) for hours & kms
    const pickGroup = (unitKey, name) =>
      (range?.[unitKey]?.groups || []).find(g => (g?.name || '').toLowerCase() === name);

    const ownedHrs = pickGroup('hours', 'owned') || {};
    const hiredHrs = pickGroup('hours', 'hired') || {};
    const ownedKm  = pickGroup('kms',   'owned') || {};
    const hiredKm  = pickGroup('kms',   'hired') || {};

    const breakdownBar = {
      hrs: [
        { name: OWN,   utilized: toNum(ownedHrs.utilization), available: toNum(ownedHrs.availability) },
        { name: HIRED, utilized: toNum(hiredHrs.utilization), available: toNum(hiredHrs.availability) },
      ],
      km: [
        { name: OWN,   utilized: toNum(ownedKm.utilization), available: toNum(ownedKm.availability) },
        { name: HIRED, utilized: toNum(hiredKm.utilization), available: toNum(hiredKm.availability) },
      ],
    };

    // category-level aggregation per unit
    const mergeCategories = (groupOwned, groupHired) => {
      const catMap = new Map();

      const addFromGroup = (grp, isOwned) => {
        (grp?.categories || []).forEach(c => {
          const cat = c?.categoryName?.trim() || 'UNCATEGORIZED';
          const prev = catMap.get(cat) || {
            name: cat,
            unit: '', // we fill outside
            ownUtilized: 0, ownAvailable: 0, hiredUtilized: 0, hiredAvailable: 0,
            ownCount: 0, hiredCount: 0,
          };
          if (isOwned) {
            prev.ownUtilized  = toNum(c.categoryUtilization);
            prev.ownAvailable = toNum(c.categoryAvailability);
            prev.ownCount     = (c.vehicles || []).length;
          } else {
            prev.hiredUtilized  = toNum(c.categoryUtilization);
            prev.hiredAvailable = toNum(c.categoryAvailability);
            prev.hiredCount     = (c.vehicles || []).length;
          }
          catMap.set(cat, prev);
        });
      };

      addFromGroup(groupOwned, true);
      addFromGroup(groupHired, false);
      return Array.from(catMap.values());
    };

    const equipHrs = mergeCategories(ownedHrs, hiredHrs).map(x => ({ ...x, unit: 'hrs' }));
    const equipKm  = mergeCategories(ownedKm,  hiredKm ).map(x => ({ ...x, unit: 'km'  }));

    // vehicle rows per unit for table
    let seq = 1000;
    const vehiclesFromGroup = (grp, unit) => {
      const ownership = grp?.name?.toLowerCase() === 'owned' ? OWN : HIRED;
      const out = [];
      (grp?.categories || []).forEach(cat => {
        const category = cat?.categoryName?.trim() || 'UNCATEGORIZED';
        (cat?.vehicles || []).forEach(v => {
          out.push({
            id: `V${seq++}`,
            name: v.vehicleName || 'Unknown',
            category,
            ownership,
            unit, // 'hrs' | 'km'
            utilized: toNum(v.vehicleUtilization),
            available: toNum(v.vehicleAvailability),
            // Use raw values from API instead of synthetic data
            utilizationRaw: toNum(v.utilizationRaw),
            availabilityRaw: toNum(v.availabilityRaw),
            shift: SHIFTS[Math.floor(Math.random() * SHIFTS.length)],
            driver: DRIVERS[Math.floor(Math.random() * DRIVERS.length)],
            totalAvailability: 100,
            count: 1,
          });
        });
      });
      return out;
    };

    const hrsVehicles = [
      ...vehiclesFromGroup(ownedHrs, 'hrs'),
      ...vehiclesFromGroup(hiredHrs, 'hrs'),
    ];
    const kmVehicles = [
      ...vehiclesFromGroup(ownedKm, 'km'),
      ...vehiclesFromGroup(hiredKm,  'km'),
    ];

    return {
      summary,
      breakdownBar,                   // { hrs: [...], km: [...] }
      equipmentData: { hrs: equipHrs, km: equipKm },
      allVehicles:   { hrs: hrsVehicles, km: kmVehicles },
    };
  };

  /** ---------- load on period change ---------- **/
  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoadingApi(true);
      setApiError('');
      try {
        const { fromDate, toDate } = getEffectiveDateRange(); // CHANGED THIS LINE
        const [overall, range] = await Promise.all([
          getUtilizationOverall(fromDate, toDate),
          getUtilizationAvailabilityRange(fromDate, toDate),
        ]);
        if (!mounted) return;
        setApiData(mapApiToUi(overall, range));
      } catch (e) {
        if (mounted) setApiError(e?.message || 'Failed to load utilization data');
      } finally {
        if (mounted) setLoadingApi(false);
      }
    })();
    return () => { mounted = false; };
  }, [selectedPeriod, isDateFilterApplied, customFromDate, customToDate]); // UPDATED DEPENDENCIES

  /** ---------- pick "active" data for charts & table ---------- **/
  const activeSummary = apiData?.summary ?? {
    totalEquipment: 0, ownEquipment: 0, hireEquipment: 0,
    utilizationTimeData: { utilized: 0, available: 0 },
    utilizationKmData:   { utilized: 0, available: 0 },
  };

  // vehicles for table
  const computedData = useMemo(() => {
    if (!apiData) return [];
    if (selectedUnitType) return apiData.allVehicles[selectedUnitType] || [];
    if (selectedUnit === 'hour') return apiData.allVehicles.hrs || [];
    if (selectedUnit === 'km')   return apiData.allVehicles.km  || [];
    // both
    return [...(apiData.allVehicles.hrs || []), ...(apiData.allVehicles.km || [])];
  }, [apiData, selectedUnit, selectedUnitType]);

  // filters for table (unchanged behavior)
  const activeTableFilters = useMemo(() => {
    const filters = {};
    if (selectedOwnership) filters.ownership = selectedOwnership;
    if (selectedCategory)  filters.category  = selectedCategory;
    if (selectedUnitType)  filters.unit = selectedUnitType;
    else if (selectedUnit !== 'both') filters.unit = (selectedUnit === 'hour' ? 'hrs' : 'km');

    if (drilldownLevel === 4 && selectedCategory && selectedOwnership) {
      const categoryVehicles = computedData.filter(v =>
        v.category === selectedCategory && v.ownership === selectedOwnership
      );
      const sorted = [...categoryVehicles].sort((a, b) => b.utilized - a.utilized);
      const top5 = sorted.slice(0, 5);
      const bottom5 = sorted.slice(-5);
      const combined = [...top5, ...bottom5];
      const uniqueVehicles = combined.filter((vehicle, index, self) =>
        index === self.findIndex(v => v.id === vehicle.id)
      );
      filters.vehicleIds = uniqueVehicles.map(v => v.id);
    }
    return filters;
  }, [selectedOwnership, selectedCategory, selectedUnit, selectedUnitType, drilldownLevel, computedData]);

  /** ---------- drill handlers (same as yours) ---------- **/
  const handleUtilizationCardClick = () => { setDrilldownLevel(1); scrollToChart(); };
  const handlePieChartClick = (unitType = null) => { if (unitType) setSelectedUnitType(unitType); setDrilldownLevel(2); };
  const handleOwnershipClick = (ownership) => { setSelectedOwnership(ownership); setDrilldownLevel(3); };
  const handleCategoryClick  = (category) => { setSelectedCategory(category); setDrilldownLevel(4); };
  const handleTopBottomClick = () => { scrollToTable(); };

  const handleUnitChange = (newUnit) => {
    setSelectedUnit(newUnit);
    setSelectedUnitType(null);
    setDrilldownLevel(0);
    setSelectedOwnership(null);
    setSelectedCategory(null);
  };

  const scrollToChart = () => setTimeout(() => {
    document.getElementById('analytics-chart')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);

  const scrollToTable = () => setTimeout(() => {
    document.getElementById('vehicles-table')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 100);

  const handleBackClick = () => {
    if (drilldownLevel === 4) { setSelectedCategory(null); setDrilldownLevel(3); }
    else if (drilldownLevel === 3) { setSelectedOwnership(null); setDrilldownLevel(2); }
    else if (drilldownLevel === 2) { setDrilldownLevel(1); }
    else if (drilldownLevel === 1) { setDrilldownLevel(0); }
  };

  const resetDrilldown = () => {
    setDrilldownLevel(0);
    setSelectedOwnership(null);
    setSelectedCategory(null);
    setSelectedUnitType(null);
  };

  /** ---------- pick chart props from API data ---------- **/
  const getChartProps = () => {
    if (!apiData) return null;

    const pickUnit = () => {
      if (selectedUnitType) return selectedUnitType;            // 'hrs' | 'km'
      if (selectedUnit === 'hour') return 'hrs';
      if (selectedUnit === 'km')   return 'km';
      // default; for "both" ownership/category views, we'll default to hours
      return 'hrs';
    };

    const unit = pickUnit();

    switch (drilldownLevel) {
      case 1:
        return {
          component: 'overall',
          title: `Overall Fleet Utilization - ${
            selectedUnit === 'both' ? 'Combined' : selectedUnit === 'hour' ? 'Hours' : 'Kilometers'
          }`,
        };
      case 2:
        return {
          component: 'ownership',
          ownData:   apiData.breakdownBar[unit][0],
          hiredData: apiData.breakdownBar[unit][1],
        };
      case 3:
        return {
          component: 'category',
          data: apiData.equipmentData[unit],
          title: selectedOwnership ? `${selectedOwnership} Equipment Categories` : 'All Equipment Categories',
        };
      case 4:
        const categoryVehicles = computedData.filter(v =>
          v.category === selectedCategory && v.ownership === selectedOwnership
        );
        return {
          component: 'topbottom',
          data: categoryVehicles,
          selectedCategory,
          selectedOwnership,
        };
      default:
        return null;
    }
  };

  const chartProps = getChartProps();

  /** ---------- export handlers (updated with raw values) ---------- **/
  const handleExportClick = () => setShowExportModal(true);

  const handleExport = async (format) => {
    const vehicles = computedData;
    const timestamp = new Date().toISOString().split('T')[0];
    setIsExporting(true);
    try {
      let filename;
      if (format === 'csv') {
        filename = `utilization-report-${timestamp}.csv`;
        const headers = [
          'Vehicle Name', 'Category', 'Ownership', 'Unit', 
          'Utilization %', 'Utilization Raw', 'Available %', 'Availability Raw', 
          'Shift', 'Driver'
        ];
        const rows = vehicles.map(v => [
          v.name, v.category, v.ownership, v.unit, 
          v.utilized.toFixed(1), v.utilizationRaw.toFixed(1), 
          v.available.toFixed(1), v.availabilityRaw.toFixed(1),
          v.shift, v.driver
        ]);
        const csvContent = [headers, ...rows].map(row => row.map(f => `"${f}"`).join(',')).join('\n');
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob); 
        const a = document.createElement('a');
        a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
      } else if (format === 'html') {
        filename = `utilization-report-${timestamp}.html`;
        const htmlContent = generateHTMLReport(vehicles, { fromDate: effectiveFrom, toDate: effectiveTo });
        const blob = new Blob([htmlContent], { type: 'text/html' });
        const url = URL.createObjectURL(blob); 
        const a = document.createElement('a');
        a.href = url; a.download = filename; a.click(); URL.revokeObjectURL(url);
      } else if (format === 'xls') {
        alert('XLS export requires an additional library. Exporting as CSV instead.');
        await handleExport('csv'); return;
      } else {
        throw new Error('Invalid export format');
      }
      setShowExportModal(false);
    } catch (e) {
      console.error(e); alert('Export failed: ' + e.message);
    } finally {
      setIsExporting(false);
    }
  };

  const generateHTMLReport = (data, dateRange) => {
    const rows = data.map(v => `
      <tr>
        <td>${v.name}</td><td>${v.category}</td><td>${v.ownership}</td><td>${v.unit}</td>
        <td>${v.utilized.toFixed(1)}%</td><td>${v.utilizationRaw.toFixed(1)}</td>
        <td>${v.available.toFixed(1)}%</td><td>${v.availabilityRaw.toFixed(1)}</td>
        <td>${v.shift}</td><td>${v.driver}</td>
      </tr>
    `).join('');
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Fleet Utilization Report</title>
      <style>
        body{font-family:Arial,sans-serif;margin:20px}h1{color:#2563eb;text-align:center}
        .header-info{background:#f3f4f6;padding:15px;border-radius:5px;margin-bottom:20px}
        table{width:100%;border-collapse:collapse;margin-top:20px}
        th,td{border:1px solid #ddd;padding:8px;text-align:left}
        th{background:#2563eb;color:#fff}tr:nth-child(even){background:#f9f9f9}
      </style></head><body>
      <h1>Fleet Utilization Report</h1>
      <div class="header-info">
        <p><strong>Report Generated:</strong> ${new Date().toLocaleString()}</p>
        <p><strong>Date Range:</strong> ${dateRange.fromDate} to ${dateRange.toDate}</p>
        <p><strong>Total Records:</strong> ${data.length}</p>
      </div>
      <table><thead><tr>
        <th>Vehicle Name</th><th>Category</th><th>Ownership</th><th>Unit</th>
        <th>Utilization %</th><th>Utilization Raw</th><th>Availability %</th><th>Availability Raw</th>
        <th>Shift</th><th>Driver</th>
      </tr></thead><tbody>${rows}</tbody></table></body></html>`;
  };

  /** ================== RENDER ================== **/
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Fleet Utilization Analytics</h2>
            <p className="text-sm text-gray-500">Comprehensive vehicle performance and utilization insights</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select value={selectedUnit} onChange={(e) => handleUnitChange(e.target.value)} className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent">
            <option value="hour">Hours Only</option>
            <option value="km">Kilometers Only</option>
            <option value="both">Both (Hours & KM)</option>
          </select>

          <select
            value={selectedPeriod}
            onChange={(e) => onChangeDateRangeSelect(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="past7days">Past 7 days</option>
            <option value="past30days">Past 30 days</option>
            <option value="past90days">Past 90 days</option>
            <option value="custom">Custom range…</option>
          </select>
          {selectedPeriod === 'custom' && (
            <button
              onClick={() => setShowCustomDatePicker((s) => !s)}
              className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
            >
              {showCustomDatePicker ? 'Hide calendar' : (isDateFilterApplied ? 'Edit dates' : 'Pick dates')}
            </button>
          )}
        </div>
      </div>

      {/* Custom Date Range Picker - Updated with max date restriction */}
      {showCustomDatePicker && selectedPeriod === 'custom' && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
              <input
                type="date"
                value={customFromDate}
                max={getYesterday()} // Restrict to yesterday
                onChange={(e) => handleDateRangeChange('from', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
              <input
                type="date"
                value={customToDate}
                max={getYesterday()} // Restrict to yesterday
                onChange={(e) => handleDateRangeChange('to', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                Filter Applied
              </div>
            )}
          </div>
        </div>
      )}

      {/* Date Range */}
      <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-center justify-between text-sm">
          <span className="text-blue-700 font-medium">
            📅 Current Range: {effectiveFrom} to {effectiveTo}
          </span>
        </div>
      </div>

      {/* Loading / Error */}
      {loadingApi && <LoadingSpinner label="Loading utilization data..." />}
      {apiError && (
        <div className="mb-6 text-xs text-red-600">{apiError}</div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-4 sm:p-6 border border-purple-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <p className="text-sm font-medium text-purple-600">Fleet Overview</p>
          <p className="text-2xl sm:text-3xl font-bold text-purple-900 mt-1">{activeSummary.totalEquipment}</p>
          <p className="text-sm text-gray-500">Total vehicles in fleet</p>
          <div className="text-sm text-gray-500 mt-2">
            Own: <span className="font-bold">{activeSummary.ownEquipment}</span> •
            Hired: <span className="font-bold">{activeSummary.hireEquipment}</span>
          </div>
        </div>

        <UtilizationCard
          unitMode={selectedUnit}
          summary={activeSummary}
          onClick={handleUtilizationCardClick}
        />
      </div>

      {/* Default Pie Charts */}
      {drilldownLevel === 0 && (
        <DefaultPieCharts
          unitMode={selectedUnit}
          summary={activeSummary}
          onClick={handlePieChartClick}
        />
      )}

      {/* Analytics Section */}
      {drilldownLevel > 0 && (
        <div id="analytics-chart" className="mb-8">
          {/* Breadcrumb / Back */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              {drilldownLevel > 1 && (
                <button onClick={handleBackClick} className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200">
                  ← Back
                </button>
              )}
              <nav className="flex items-center gap-2 text-sm">
                <button onClick={resetDrilldown} className="text-purple-600 hover:underline">Fleet Overview</button>
                {drilldownLevel >= 2 && (<><span className="text-gray-400">/</span><span className="text-gray-600">Ownership Analysis</span></>)}
                {drilldownLevel >= 3 && (<><span className="text-gray-400">/</span><span className="text-gray-600">{selectedOwnership || 'All'} Categories</span></>)}
                {drilldownLevel >= 4 && (<><span className="text-gray-400">/</span><span className="font-semibold">{selectedCategory} Performance</span></>)}
              </nav>
            </div>
          </div>

          {chartProps?.component === 'overall' && (
            <DefaultPieCharts unitMode={selectedUnit} summary={activeSummary} onClick={handlePieChartClick} />
          )}

          {chartProps?.component === 'ownership' && (
            <SeparateOwnershipCharts
              ownData={chartProps.ownData}
              hiredData={chartProps.hiredData}
              onOwnClick={() => handleOwnershipClick(OWN)}
              onHiredClick={() => handleOwnershipClick(HIRED)}
              selectedUnit={selectedUnit}
              selectedUnitType={selectedUnitType}
            />
          )}

          {chartProps?.component === 'category' && (
            <CategoryChart
              data={chartProps.data}
              selectedOwnership={selectedOwnership}
              title={chartProps.title}
              onClick={(data) => handleCategoryClick(data.name)}
              selectedUnit={selectedUnit}
              selectedUnitType={selectedUnitType}
            />
          )}

          {chartProps?.component === 'topbottom' && (
            <TopBottomCharts
              data={chartProps.data}
              selectedCategory={chartProps.selectedCategory}
              selectedOwnership={chartProps.selectedOwnership}
              onClick={handleTopBottomClick}
              selectedUnit={selectedUnit}
              selectedUnitType={selectedUnitType}
            />
          )}
        </div>
      )}

      {/* Vehicle Details Table */}
      <div id="vehicles-table">
        <EnhancedVehicleTable
          vehicles={computedData}
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          onExport={handleExportClick}
          unitMode={selectedUnit}
          activeFilters={activeTableFilters}
          shifts={SHIFTS}
          drivers={DRIVERS}
        />
      </div>

      {/* Export Modal */}
      <ExportModal
        show={showExportModal}
        onClose={() => setShowExportModal(false)}
        onExport={handleExport}
        filteredDataLength={computedData.length}
        dateRange={{ fromDate: effectiveFrom, toDate: effectiveTo }}
        isExporting={isExporting}
      />
    </div>
  );
};

export default UtilVsAvail;