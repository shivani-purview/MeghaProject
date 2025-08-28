import React, { useState, useMemo, useCallback } from 'react';
import { RefreshCw, Search, Download } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend,
} from 'recharts';

/* Date helpers */
const formatDateForDisplay = (date) => date.toISOString().split('T')[0];

const getDateRange = (period) => {
  const today = new Date();
  const fromDate = new Date(today);
  switch (period) {
    case 'past7days': fromDate.setDate(today.getDate() - 7); break;
    case 'past30days': fromDate.setDate(today.getDate() - 30); break;
    case 'past90days': fromDate.setDate(today.getDate() - 90); break;
    default: fromDate.setDate(today.getDate() - 7);
  }
  return { fromDate: formatDateForDisplay(fromDate), toDate: formatDateForDisplay(today) };
};

/* Enhanced Dummy Data Generator with Indian Driver Names */
const generateDummyData = () => {
  const vehicleCategories = {
    'Excavators': 'hrs',
    'Bulldozers': 'hrs', 
    'Cranes': 'hrs',
    'Loaders': 'hrs',
    'Dump Trucks': 'km',
    'Cement Mixers': 'km',
    'Tippers': 'km'
  };

  const ownerships = ['Own', 'Hired'];
  const shifts = ['Single Shift', 'Double Shift'];
  const drivers = [
    'Arjun Singh', 'Rohan Sharma', 'Vikram Patel', 'Amit Kumar', 'Suresh Reddy',
    'Rajesh Mehta', 'Sunil Desai', 'Karan Joshi', 'Manoj Nair', 'Deepak Choudhary'
  ];
  
  const vehicleData = [];
  let vehicleId = 1000;

  Object.entries(vehicleCategories).forEach(([category, unit]) => {
    ownerships.forEach(ownership => {
      const count = Math.floor(Math.random() * 5) + 8;
      for (let i = 0; i < count; i++) {
        const prefix = ownership === 'Own' ? 'O' : 'H';
        const name = `${prefix}_${category.substring(0,3).toUpperCase()}_${String(i + 1).padStart(3, '0')}`;
        
        const totalAvailability = 100;
        const utilized = 30 + Math.random() * 50;
        const available = totalAvailability - utilized;
        
        let utilizedHours = 0, totalHours = 0, utilizedKm = 0, totalKm = 0;
        
        if (unit === 'hrs') {
          totalHours = Math.floor(200 + Math.random() * 100);
          utilizedHours = Math.floor(totalHours * utilized / 100);
        } else {
          totalKm = Math.floor(1000 + Math.random() * 500);
          utilizedKm = Math.floor(totalKm * utilized / 100);
        }
        
        vehicleData.push({
          id: `V${vehicleId++}`,
          name,
          category,
          ownership,
          unit,
          utilized: Math.round(utilized * 10) / 10,
          available: Math.round(available * 10) / 10,
          totalAvailability: totalAvailability,
          utilizedHours,
          totalHours,
          utilizedKm,
          totalKm,
          shift: shifts[Math.floor(Math.random() * shifts.length)],
          driver: drivers[Math.floor(Math.random() * drivers.length)],
          count: 1
        });
      }
    });
  });

  const hrsVehicles = vehicleData.filter(v => v.unit === 'hrs');
  const kmVehicles = vehicleData.filter(v => v.unit === 'km');
  
  const summary = {
    totalEquipment: vehicleData.length,
    ownEquipment: vehicleData.filter(v => v.ownership === 'Own').length,
    hireEquipment: vehicleData.filter(v => v.ownership === 'Hired').length,
    utilizationTimeData: {
      utilized: hrsVehicles.reduce((acc, v) => acc + v.utilized, 0) / hrsVehicles.length || 0,
      available: hrsVehicles.reduce((acc, v) => acc + v.available, 0) / hrsVehicles.length || 0
    },
    utilizationKmData: {
      utilized: kmVehicles.reduce((acc, v) => acc + v.utilized, 0) / kmVehicles.length || 0,
      available: kmVehicles.reduce((acc, v) => acc + v.available, 0) / kmVehicles.length || 0
    }
  };

  const ownVehicles = vehicleData.filter(v => v.ownership === 'Own');
  const hiredVehicles = vehicleData.filter(v => v.ownership === 'Hired');
  
  const breakdownBarData = [
    {
      name: 'Own',
      utilized: ownVehicles.reduce((acc, v) => acc + v.utilized, 0) / ownVehicles.length || 0,
      available: ownVehicles.reduce((acc, v) => acc + v.available, 0) / ownVehicles.length || 0
    },
    {
      name: 'Hired', 
      utilized: hiredVehicles.reduce((acc, v) => acc + v.utilized, 0) / hiredVehicles.length || 0,
      available: hiredVehicles.reduce((acc, v) => acc + v.available, 0) / hiredVehicles.length || 0
    }
  ];

  const equipmentData = Object.keys(vehicleCategories).map(category => {
    const ownVehicles = vehicleData.filter(v => v.category === category && v.ownership === 'Own');
    const hiredVehicles = vehicleData.filter(v => v.category === category && v.ownership === 'Hired');
    
    return {
      name: category,
      unit: vehicleCategories[category],
      ownUtilized: ownVehicles.reduce((acc, v) => acc + v.utilized, 0) / ownVehicles.length || 0,
      ownAvailable: ownVehicles.reduce((acc, v) => acc + v.available, 0) / ownVehicles.length || 0,
      hiredUtilized: hiredVehicles.reduce((acc, v) => acc + v.utilized, 0) / hiredVehicles.length || 0,
      hiredAvailable: hiredVehicles.reduce((acc, v) => acc + v.available, 0) / hiredVehicles.length || 0,
      ownCount: ownVehicles.length,
      hiredCount: hiredVehicles.length
    };
  });

  return {
    summary,
    breakdownBarData,
    equipmentData,
    allVehicles: vehicleData,
    shifts,
    drivers
  };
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
          <h3 className="text-xl font-bold mb-6 text-center text-emerald-700">Hours-based Equipment</h3>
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
              >
                {hoursData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          <p className="text-sm text-slate-500 mt-4 text-center">Click to drill down by ownership →</p>
        </div>
        
        <div className="bg-white rounded-2xl shadow-xl p-6">
          <h3 className="text-xl font-bold mb-6 text-center text-blue-700">Distance-based Equipment</h3>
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
              >
                {kmData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          <p className="text-sm text-slate-500 mt-4 text-center">Click to drill down by ownership →</p>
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
        <h3 className="text-xl font-bold mb-6 text-center text-emerald-700">{title}</h3>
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
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
        <p className="text-sm text-slate-500 mt-4 text-center">Click to drill down by ownership →</p>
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
              <span className="text-2xl font-bold text-emerald-800">
                {summary.utilizationTimeData.utilized.toFixed(1)}%
              </span>
              <div className="text-xs text-emerald-600">Utilized (Hours)</div>
            </div>
            <div>
              <span className="text-lg font-semibold text-blue-600">
                {summary.utilizationTimeData.available.toFixed(1)}%
              </span>
              <div className="text-xs text-blue-500">Available (Hours)</div>
            </div>
          </div>
          <div className="flex items-center justify-between p-3 bg-white rounded-lg">
            <div>
              <span className="text-2xl font-bold text-emerald-800">
                {summary.utilizationKmData.utilized.toFixed(1)}%
              </span>
              <div className="text-xs text-emerald-600">Utilized (KM)</div>
            </div>
            <div>
              <span className="text-lg font-semibold text-blue-600">
                {summary.utilizationKmData.available.toFixed(1)}%
              </span>
              <div className="text-xs text-blue-500">Available (KM)</div>
            </div>
          </div>
        </div>
      );
    } else {
      const data = unitMode === 'hour' ? summary.utilizationTimeData : summary.utilizationKmData;
      const unit = unitMode === 'hour' ? 'Hours' : 'Kilometers';
      return (
        <div>
          <p className="text-4xl font-bold text-emerald-800 mt-1">{data.utilized.toFixed(1)}%</p>
          <p className="text-sm text-emerald-500">Fleet utilization ({unit})</p>
          <div className="text-sm text-emerald-500 mt-2">
            Available: <span className="font-bold">{data.available.toFixed(1)}%</span>
          </div>
        </div>
      );
    }
  };

  return (
    <div 
      className="bg-emerald-50 rounded-2xl shadow-xl p-6 text-left cursor-pointer hover:bg-emerald-100 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1"
      onClick={onClick}
    >
      <p className="text-lg font-medium text-emerald-600">Fleet Utilization</p>
      {renderUtilizationData()}
      <p className="text-xs text-emerald-400 mt-3 flex items-center gap-1">
        <span>Click for detailed analytics</span>
        <span className="text-emerald-600">→</span>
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
        <h3 className="text-xl font-bold mb-6 text-center text-blue-800">
          Own Equipment Utilization{unitLabel}
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={[ownData]} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Bar dataKey="utilized" name="Utilized %" fill="#1e40af" onClick={onOwnClick} cursor="pointer" />
            <Bar dataKey="available" name="Available %" fill="#60a5fa" onClick={onOwnClick} cursor="pointer" />
          </BarChart>
        </ResponsiveContainer>
        <p className="text-sm text-slate-500 mt-2 text-center">Click to drill down by categories →</p>
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-6">
        <h3 className="text-xl font-bold mb-6 text-center text-purple-800">
          Hired Equipment Utilization{unitLabel}
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={[hiredData]} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis domain={[0, 100]} />
            <Tooltip />
            <Bar dataKey="utilized" name="Utilized %" fill="#7c3aed" onClick={onHiredClick} cursor="pointer" />
            <Bar dataKey="available" name="Available %" fill="#a78bfa" onClick={onHiredClick} cursor="pointer" />
          </BarChart>
        </ResponsiveContainer>
        <p className="text-sm text-slate-500 mt-2 text-center">Click to drill down by categories →</p>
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
      <h3 className="text-xl font-bold mb-6 text-center">{title}{unitLabel}</h3>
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
          />
          <Bar 
            dataKey="available" 
            name="Available %" 
            fill="#3b82f6"
            onClick={onClick}
            cursor="pointer"
          />
        </BarChart>
      </ResponsiveContainer>
      <p className="text-sm text-slate-500 mt-4 text-center">Click on category bars to see top/bottom performers →</p>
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
        <h3 className="text-xl font-bold mb-6 text-center text-emerald-700">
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
            />
          </BarChart>
        </ResponsiveContainer>
        <p className="text-sm text-slate-500 mt-4 text-center">Click on bars to filter table →</p>
      </div>

      {/* Bottom 5 Chart */}
      <div className="bg-white rounded-2xl shadow-xl p-6">
        <h3 className="text-xl font-bold mb-6 text-center text-red-700">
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
            />
          </BarChart>
        </ResponsiveContainer>
        <p className="text-sm text-slate-500 mt-4 text-center">Click on bars to filter table →</p>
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
                    className="text-blue-600 focus:ring-blue-500"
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
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xl font-bold">Vehicle Details</h3>
          {Object.keys(activeFilters).length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="text-sm text-slate-500">Active Filters:</span>
              {Object.entries(activeFilters).map(([key, value]) => (
                <span key={key} className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                  {key === 'vehicleIds' ? `Selected: ${value.length} vehicles` : `${key}: ${value}`}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search vehicles..."
              className="w-full pl-10 pr-4 py-2 border rounded-lg"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-500">Show:</span>
          <select 
            value={pageSize} 
            onChange={(e) => { setPageSize(Number(e.target.value)); setCurrentPage(1); }}
            className="border rounded px-2 py-1"
          >
            {[5, 10, 25, 50].map(size => <option key={size} value={size}>{size}</option>)}
          </select>
        </div>

        <button 
          onClick={onExport}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          <Download className="w-4 h-4" />
          Export ({filteredVehicles.length})
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('name')}>
                Vehicle Name {sortField === 'name' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('category')}>
                Category {sortField === 'category' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('ownership')}>
                Ownership {sortField === 'ownership' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Measuring Unit
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('utilized')}>
                Utilization {sortField === 'utilized' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider cursor-pointer" onClick={() => handleSort('available')}>
                Availability {sortField === 'available' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Shift
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                Driver Assignment
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-slate-200">
            {currentVehicles.map((vehicle, idx) => (
              <tr key={vehicle.id} className={idx % 2 ? 'bg-slate-50' : 'bg-white'}>
                <td className="px-6 py-4 text-sm font-medium">{vehicle.name}</td>
                <td className="px-6 py-4 text-sm">{vehicle.category}</td>
                <td className="px-6 py-4 text-sm">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    vehicle.ownership === 'Own' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                  }`}>
                    {vehicle.ownership}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm font-mono">{unitMode === 'both' ? vehicle.unit : (unitMode === 'hour' ? 'hrs' : 'km')}</td>
                <td className="px-6 py-4 text-sm">
                  <span className="font-bold text-emerald-600">{vehicle.utilized.toFixed(1)}%</span>
                  <div className="text-xs text-emerald-500">
                    {vehicle.unit === 'hrs' ? `${vehicle.utilizedHours} hrs` : `${vehicle.utilizedKm} km`}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm">
                  <span className="font-bold text-blue-600">{vehicle.available.toFixed(1)}%</span>
                  <div className="text-xs text-blue-500">
                    {vehicle.unit === 'hrs' ? `${vehicle.totalHours - vehicle.utilizedHours} hrs` : `${vehicle.totalKm - vehicle.utilizedKm} km`}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm">
                  <select
                    value={getVehicleAssignment(vehicle.id, 'shift', vehicle.shift)}
                    onChange={(e) => handleAssignmentChange(vehicle.id, 'shift', e.target.value)}
                    className="border rounded px-2 py-1 text-sm w-full"
                  >
                    {shifts.map(shift => (
                      <option key={shift} value={shift}>{shift}</option>
                    ))}
                  </select>
                </td>
                <td className="px-6 py-4 text-sm">
                  <select
                    value={getVehicleAssignment(vehicle.id, 'driver', vehicle.driver)}
                    onChange={(e) => handleAssignmentChange(vehicle.id, 'driver', e.target.value)}
                    className="border rounded px-2 py-1 text-sm w-full"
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

      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-6">
          <div className="text-sm text-slate-500">
            Showing {((currentPage - 1) * pageSize) + 1} to {Math.min(currentPage * pageSize, filteredVehicles.length)} of {filteredVehicles.length} vehicles
          </div>
          <div className="flex items-center gap-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              Previous
            </button>
            
            {[...Array(Math.min(5, totalPages))].map((_, i) => {
              const pageNum = i + 1;
              return (
                <button
                  key={pageNum}
                  onClick={() => setCurrentPage(pageNum)}
                  className={`px-3 py-1 border rounded ${
                    currentPage === pageNum ? 'bg-blue-600 text-white' : ''
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
            
            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* Main Component */
const UtilVsAvail = () => {
  const dummyData = useMemo(() => generateDummyData(), []);
  
  const [selectedUnit, setSelectedUnit] = useState('hour');
  const [selectedPeriod, setSelectedPeriod] = useState('past7days');
  const [drilldownLevel, setDrilldownLevel] = useState(0);
  const [selectedOwnership, setSelectedOwnership] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showExportModal, setShowExportModal] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  
  // FIXED: Add state to track the specific unit type clicked from pie charts
  const [selectedUnitType, setSelectedUnitType] = useState(null);

  const { fromDate: effectiveFrom, toDate: effectiveTo } = getDateRange(selectedPeriod);

  const computedData = useMemo(() => {
    let vehicles = dummyData.allVehicles;
    
    // FIXED: Filter by selectedUnitType if available, otherwise by selectedUnit
    if (selectedUnitType) {
      vehicles = vehicles.filter(v => v.unit === selectedUnitType);
    } else if (selectedUnit !== 'both') {
      const targetUnit = selectedUnit === 'hour' ? 'hrs' : 'km';
      vehicles = vehicles.filter(v => v.unit === targetUnit);
    }

    return vehicles;
  }, [dummyData.allVehicles, selectedUnit, selectedUnitType]);

  const activeTableFilters = useMemo(() => {
    const filters = {};
    
    if (selectedOwnership) filters.ownership = selectedOwnership;
    if (selectedCategory) filters.category = selectedCategory;
    
    // FIXED: Use selectedUnitType if available, otherwise selectedUnit
    if (selectedUnitType) {
      filters.unit = selectedUnitType;
    } else if (selectedUnit !== 'both') {
      filters.unit = selectedUnit === 'hour' ? 'hrs' : 'km';
    }
    
    if (drilldownLevel === 4 && selectedCategory && selectedOwnership) {
      const categoryVehicles = computedData.filter(v => 
        v.category === selectedCategory && 
        v.ownership === selectedOwnership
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

  const handleUtilizationCardClick = () => {
    setDrilldownLevel(1);
    scrollToChart();
  };

  // FIXED: Handle pie chart clicks with unit type tracking
  const handlePieChartClick = (unitType = null) => {
    if (unitType) {
      setSelectedUnitType(unitType); // Remember which unit was clicked
    }
    setDrilldownLevel(2);
  };

  const handleOwnershipClick = (ownership) => {
    setSelectedOwnership(ownership);
    setDrilldownLevel(3);
  };

  const handleCategoryClick = (category) => {
    setSelectedCategory(category);
    setDrilldownLevel(4);
  };

  const handleTopBottomClick = () => {
    scrollToTable();
  };

  // FIXED: Reset all drill states when unit changes
  const handleUnitChange = (newUnit) => {
    setSelectedUnit(newUnit);
    setSelectedUnitType(null); // Reset unit type selection
    setDrilldownLevel(0);
    setSelectedOwnership(null);
    setSelectedCategory(null);
  };

  const scrollToChart = () => {
    setTimeout(() => {
      const chartElement = document.getElementById('analytics-chart');
      if (chartElement) {
        chartElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const scrollToTable = () => {
    setTimeout(() => {
      const tableElement = document.getElementById('vehicles-table');
      if (tableElement) {
        tableElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const handleBackClick = () => {
    if (drilldownLevel === 4) {
      setSelectedCategory(null);
      setDrilldownLevel(3);
    } else if (drilldownLevel === 3) {
      setSelectedOwnership(null);
      setDrilldownLevel(2);
    } else if (drilldownLevel === 2) {
      setDrilldownLevel(1);
    } else if (drilldownLevel === 1) {
      setDrilldownLevel(0);
    }
  };

  const resetDrilldown = () => {
    setDrilldownLevel(0);
    setSelectedOwnership(null);
    setSelectedCategory(null);
    setSelectedUnitType(null); // FIXED: Reset unit type on full reset
  };

  const getChartProps = () => {
    const summary = dummyData.summary;
    const equipmentData = dummyData.equipmentData;
    
    switch (drilldownLevel) {
      case 1:
        return {
          component: 'overall',
          title: `Overall Fleet Utilization - ${selectedUnit === 'both' ? 'Combined' : selectedUnit === 'hour' ? 'Hours' : 'Kilometers'}`
        };
        
      case 2:
        return {
          component: 'ownership',
          ownData: dummyData.breakdownBarData[0],
          hiredData: dummyData.breakdownBarData[1]
        };
        
      case 3:
        return {
          component: 'category',
          data: equipmentData,
          title: selectedOwnership ? `${selectedOwnership} Equipment Categories` : 'All Equipment Categories'
        };
        
      case 4:
        const categoryVehicles = computedData.filter(v => 
          v.category === selectedCategory && 
          v.ownership === selectedOwnership
        );
        
        return {
          component: 'topbottom',
          data: categoryVehicles,
          selectedCategory,
          selectedOwnership
        };
        
      default:
        return null;
    }
  };

  const chartProps = getChartProps();

  const handleExportClick = () => {
    setShowExportModal(true);
  };

  const handleExport = async (format) => {
    const vehicles = computedData;
    const timestamp = new Date().toISOString().split('T')[0];
    
    setIsExporting(true);
    
    try {
      let filename;
      
      switch (format) {
        case 'csv':
          filename = `utilization-report-${timestamp}.csv`;
          const headers = ['Vehicle Name', 'Category', 'Ownership', 'Unit', 'Utilization %', 'Available %', 'Shift', 'Driver', 'Total Capacity %'];
          const rows = vehicles.map(v => [
            v.name, v.category, v.ownership, v.unit, v.utilized, v.available, v.shift, v.driver, v.totalAvailability
          ]);
          
          const csvContent = [headers, ...rows].map(row => 
            row.map(field => `"${field}"`).join(',')
          ).join('\n');
          
          const blob = new Blob([csvContent], { type: 'text/csv' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = filename;
          link.click();
          URL.revokeObjectURL(url);
          break;
          
        case 'html':
          filename = `utilization-report-${timestamp}.html`;
          const htmlContent = generateHTMLReport(vehicles, { fromDate: effectiveFrom, toDate: effectiveTo });
          const htmlBlob = new Blob([htmlContent], { type: 'text/html' });
          const htmlUrl = URL.createObjectURL(htmlBlob);
          const htmlLink = document.createElement('a');
          htmlLink.href = htmlUrl;
          htmlLink.download = filename;
          htmlLink.click();
          URL.revokeObjectURL(htmlUrl);
          break;
          
        case 'xls':
          filename = `utilization-report-${timestamp}.xlsx`;
          alert('XLS export requires additional library. Exporting as CSV instead.');
          handleExport('csv');
          return;
          
        default:
          throw new Error('Invalid export format');
      }
      
      setShowExportModal(false);
    } catch (error) {
      console.error('Export error:', error);
      alert('Export failed: ' + error.message);
    } finally {
      setIsExporting(false);
    }
  };

  const generateHTMLReport = (data, dateRange) => {
    const tableRows = data.map(vehicle => `
      <tr>
        <td>${vehicle.name}</td>
        <td>${vehicle.category}</td>
        <td>${vehicle.ownership}</td>
        <td>${vehicle.unit}</td>
        <td>${vehicle.utilized.toFixed(1)}%</td>
        <td>${vehicle.available.toFixed(1)}%</td>
        <td>${vehicle.shift}</td>
        <td>${vehicle.driver}</td>
      </tr>
    `).join('');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Fleet Utilization Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #2563eb; text-align: center; }
          .header-info { background: #f3f4f6; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #2563eb; color: white; }
          tr:nth-child(even) { background-color: #f9f9f9; }
        </style>
      </head>
      <body>
        <h1>Fleet Utilization Report</h1>
        <div class="header-info">
          <p><strong>Report Generated:</strong> ${new Date().toLocaleString()}</p>
          <p><strong>Date Range:</strong> ${dateRange.fromDate} to ${dateRange.toDate}</p>
          <p><strong>Total Records:</strong> ${data.length}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>Vehicle Name</th><th>Category</th><th>Ownership</th><th>Unit</th>
              <th>Utilization</th><th>Availability</th><th>Shift</th><th>Driver</th>
            </tr>
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
      </body>
      </html>
    `;
  };

  return (
    <div className="p-8 bg-slate-100 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900">Fleet Utilization Analytics</h1>
          <p className="text-slate-600 mt-1">Comprehensive vehicle performance and utilization insights</p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          <select 
            value={selectedUnit} 
            onChange={(e) => handleUnitChange(e.target.value)}
            className="px-4 py-2 border rounded-lg"
          >
            <option value="hour">Hours Only</option>
            <option value="km">Kilometers Only</option>
            <option value="both">Both (Hours & KM)</option>
          </select>

          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-2 border rounded-lg text-sm"
          >
            <option value="past7days">Past 7 days</option>
            <option value="past30days">Past 30 days</option>
            <option value="past90days">Past 90 days</option>
            <option value="custom">Custom range…</option>
          </select>

          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Date Range Display */}
      <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <span className="text-blue-700 font-medium">
          📅 Analysis Period: {effectiveFrom} to {effectiveTo}
        </span>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-blue-50 rounded-2xl shadow-xl p-6">
          <p className="text-lg font-medium text-blue-600">Fleet Overview</p>
          <p className="text-4xl font-bold text-blue-800 mt-1">{dummyData.summary.totalEquipment}</p>
          <p className="text-sm text-blue-500">Total vehicles in fleet</p>
          <div className="text-sm text-blue-500 mt-2">
            Own: <span className="font-bold">{dummyData.summary.ownEquipment}</span> • 
            Hired: <span className="font-bold">{dummyData.summary.hireEquipment}</span>
          </div>
        </div>

        <UtilizationCard 
          unitMode={selectedUnit}
          summary={dummyData.summary}
          onClick={handleUtilizationCardClick}
        />
      </div>

      {/* Default Pie Charts - Always Visible when drilldownLevel is 0 */}
      {drilldownLevel === 0 && (
        <DefaultPieCharts 
          unitMode={selectedUnit}
          summary={dummyData.summary}
          onClick={handlePieChartClick}
        />
      )}

      {/* Analytics Section */}
      {drilldownLevel > 0 && (
        <div id="analytics-chart" className="mb-8">
          {/* Navigation */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              {drilldownLevel > 1 && (
                <button 
                  onClick={handleBackClick}
                  className="flex items-center gap-2 px-3 py-2 bg-slate-200 rounded-lg hover:bg-slate-300"
                >
                  ← Back
                </button>
              )}
              
              <nav className="flex items-center gap-2 text-sm">
                <button onClick={resetDrilldown} className="text-blue-600 hover:underline">
                  Fleet Overview
                </button>
                {drilldownLevel >= 2 && (
                  <>
                    <span className="text-slate-400">/</span>
                    <span className="text-slate-600">Ownership Analysis</span>
                  </>
                )}
                {drilldownLevel >= 3 && (
                  <>
                    <span className="text-slate-400">/</span>
                    <span className="text-slate-600">{selectedOwnership || 'All'} Categories</span>
                  </>
                )}
                {drilldownLevel >= 4 && (
                  <>
                    <span className="text-slate-400">/</span>
                    <span className="font-semibold">{selectedCategory} Performance</span>
                  </>
                )}
              </nav>
            </div>
          </div>

          {/* Chart Content Based on Level */}
          {chartProps?.component === 'overall' && (
            <DefaultPieCharts 
              unitMode={selectedUnit}
              summary={dummyData.summary}
              onClick={handlePieChartClick}
            />
          )}
          
          {chartProps?.component === 'ownership' && (
            <SeparateOwnershipCharts 
              ownData={chartProps.ownData}
              hiredData={chartProps.hiredData}
              onOwnClick={() => handleOwnershipClick('Own')}
              onHiredClick={() => handleOwnershipClick('Hired')}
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
          shifts={dummyData.shifts}
          drivers={dummyData.drivers}
        />
      </div>

      {/* Enhanced Export Modal */}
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