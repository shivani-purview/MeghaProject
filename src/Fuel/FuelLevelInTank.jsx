import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  Search,
  Download,
  Activity,
  Truck,
  Building2,
} from 'lucide-react';
import { fetchVehicleLiveData } from '../Api/FuelApi';
import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';

const FuelLevelInTank = () => {
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [ownershipFilter, setOwnershipFilter] = useState('both');
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [rawData, setRawData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  // --- Helpers ---
  const parseNumber = (val) => {
    if (val == null) return null;
    if (typeof val === 'number') return val;
    const m = String(val).match(/-?\d+(\.\d+)?/);
    return m ? parseFloat(m[0]) : null;
  };

  const toPercent = (current, max) => {
    if (!current && current !== 0) return 0;
    if (!max || max <= 0) return 0;
    return Math.round((current / max) * 100);
  };

  const statusByPercent = (pct) => {
    if (pct <= 20) return 'critical';
    if (pct <= 40) return 'low';
    return 'normal';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'low': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'normal': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'critical': return <AlertTriangle className="w-4 h-4" />;
      case 'low': return <AlertTriangle className="w-4 h-4" />;
      case 'normal': return <CheckCircle className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getProgressBarColor = (percentage) => {
    if (percentage <= 20) return 'bg-red-500';
    if (percentage <= 40) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  const getOwnershipIcon = (ownership) =>
    ownership === 'own' ? <Building2 className="w-3 h-3" /> : <Truck className="w-3 h-3" />;

  const getOwnershipColor = (ownership) =>
    ownership === 'own' ? 'text-blue-600 bg-blue-100' : 'text-purple-600 bg-purple-100';

  // --- Fetch live data (GET) ---
  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const data = await fetchVehicleLiveData({});
        if (!mounted) return;

        // Map to UI shape, build EQ## id, then sort ascending by numeric id
        const mapped = (Array.isArray(data) ? data : [])
          .filter(
            (d) =>
              d &&
              (d.vehicleName || d.id != null) &&
              (d.fuelLevel != null || d.tankCapacity != null)
          )
          .map((d) => {
            const numericId = Number(d.id);
            const idLabel = Number.isFinite(numericId)
              ? String(numericId).padStart(2, '0') // -> 01, 05, 47, ...
              : '--';

            const currentLevel = parseNumber(d.fuelLevel) ?? 0; // liters
            const maxCapacity  = parseNumber(d.tankCapacity) ?? 0; // liters
            const percentage   = toPercent(currentLevel, maxCapacity);
            const status       = statusByPercent(percentage);

            return {
              _numericId: numericId,                   // keep for sorting
              id: `EQ${idLabel}`,                      // display like EQ01
              name: d.vehicleName || 'Unknown Vehicle',// subtitle (vehicle number)
              currentLevel,
              maxCapacity,
              location: d.location || '—',
              lastUpdated: d.lastUpdatedTime ? d.lastUpdatedTime : '—',
              status,
              operator: 'Nil',                         // per requirement
              ownership: 'own',                        // placeholder to keep design
              vehicleType: d.vehicleCategory || 'Unknown Category', // title
            };
          })
          .sort((a, b) => {
            const ax = Number.isFinite(a._numericId) ? a._numericId : Infinity;
            const bx = Number.isFinite(b._numericId) ? b._numericId : Infinity;
            return ax - bx;
          });

        setRawData(mapped);
      } catch (e) {
        if (mounted) setLoadError(e?.message || 'Failed to load data');
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    const t = setInterval(load, 60000); // optional polling
    return () => {
      mounted = false;
      clearInterval(t);
    };
  }, []);

  // Vehicle types for filter (built from live data)
  const vehicleTypes = useMemo(() => {
    const set = new Set();
    rawData.forEach((eq) => set.add(eq.vehicleType));
    return Array.from(set);
  }, [rawData]);

  // Filtering
  const filteredData = useMemo(() => {
    return rawData.filter((equipment) => {
      const matchesFilter =
        selectedFilter === 'all' || equipment.status === selectedFilter;
      const matchesOwnership =
        ownershipFilter === 'both' || equipment.ownership === ownershipFilter;
      const matchesVehicleType =
        vehicleTypeFilter === 'all' || equipment.vehicleType === vehicleTypeFilter;
      const term = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !term ||
        equipment.name.toLowerCase().includes(term) ||
        equipment.id.toLowerCase().includes(term);
      return matchesFilter && matchesOwnership && matchesVehicleType && matchesSearch;
    });
  }, [rawData, selectedFilter, ownershipFilter, vehicleTypeFilter, searchTerm]);

  // Summary stats
  const filteredStats = useMemo(
    () => ({
      total: filteredData.length,
      critical: filteredData.filter((eq) => eq.status === 'critical').length,
      low: filteredData.filter((eq) => eq.status === 'low').length,
      normal: filteredData.filter((eq) => eq.status === 'normal').length,
    }),
    [filteredData]
  );

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Fuel Level Management</h2>
            <p className="text-sm text-gray-500">Real-time fuel level monitoring & scheduling</p>
          </div>
        </div>
      </div>

      {/* Ownership Filter Tabs */}
      <div className="inline-flex items-center gap-1 mb-6 bg-gray-100 rounded-lg p-1 w-fit">
        {[
          { key: 'both', label: 'Both' },
          { key: 'own',  label: 'Own' },
          { key: 'hire', label: 'Hire' },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setOwnershipFilter(key)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-md
                        text-sm font-medium transition-all ${
              ownershipFilter === key
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Loading / Error */}
      {loading && (
        <div className="mb-4">
          <LoadingSpinner label="Fetching live vehicle data..." />
        </div>
      )}
      {loadError && (
        <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
          {loadError}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600 mb-2">Total Equipment</p>
              <p className="text-3xl font-bold text-blue-900">{filteredStats.total}</p>
              <p className="text-xs text-blue-600 mt-2">Active monitoring</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <Activity className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-6 border border-red-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-red-600 mb-2">Critical Level</p>
              <p className="text-3xl font-bold text-red-900">{filteredStats.critical}</p>
              <p className="text-xs text-red-600 mt-2">≤20% fuel remaining</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
              <AlertTriangle className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-yellow-600 mb-2">Low Level</p>
              <p className="text-3xl font-bold text-yellow-900">{filteredStats.low}</p>
              <p className="text-xs text-yellow-600 mt-2">21-40% fuel remaining</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl flex items-center justify-center shadow-lg">
              <AlertTriangle className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600 mb-2">Normal Level</p>
              <p className="text-3xl font-bold text-green-900">{filteredStats.normal}</p>
              <p className="text-xs text-green-600 mt-2">≥40% fuel remaining</p>
            </div>
            <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
              <CheckCircle className="w-7 h-7 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="flex items-center justify-between mb-6">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search equipment..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="flex items-center space-x-4">
          <select
            value={selectedFilter}
            onChange={(e) => setSelectedFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Status</option>
            <option value="critical">Critical</option>
            <option value="low">Low</option>
            <option value="normal">Normal</option>
          </select>

          <select
            value={vehicleTypeFilter}
            onChange={(e) => setVehicleTypeFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Vehicle Types</option>
            {vehicleTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>

          <button className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
            <Download className="w-4 h-4" />
            <span className="text-sm font-medium">Export Report</span>
          </button>
        </div>
      </div>

      {/* Equipment Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredData.map((equipment, index) => {
          const percentage = toPercent(equipment.currentLevel, equipment.maxCapacity);
          return (
            <div
              key={index}
              className={`border-2 rounded-lg p-6 transition-all duration-200 hover:shadow-md ${getStatusColor(
                equipment.status
              )}`}
            >
              {/* Equipment Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center border-2">
                    <span className="text-xs font-bold text-gray-700">
                      {equipment.id}
                    </span>
                  </div>
                  <div>
                    {/* Title -> vehicleCategory; Subtitle -> vehicleName */}
                    <h3 className="font-semibold text-gray-900 text-sm">
                      {equipment.vehicleType}
                    </h3>
                    <p className="text-xs text-gray-600">
                      {equipment.name}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col space-y-1">
                  <div
                    className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                      equipment.status
                    )}`}
                  >
                    {getStatusIcon(equipment.status)}
                    <span className="capitalize">{equipment.status}</span>
                  </div>
                  <div
                    className={`flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getOwnershipColor(
                      equipment.ownership
                    )}`}
                  >
                    {getOwnershipIcon(equipment.ownership)}
                    <span className="capitalize">{equipment.ownership}</span>
                  </div>
                </div>
              </div>

              {/* Fuel Level Display */}
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Fuel Level</span>
                  <span className="text-sm font-bold text-gray-900">{percentage}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div
                    className={`h-3 rounded-full transition-all duration-300 ${getProgressBarColor(
                      percentage
                    )}`}
                    style={{ width: `${percentage}%` }}
                  ></div>
                </div>
                <div className="flex items-center justify-between mt-1 text-xs text-gray-600">
                  <span>{equipment.currentLevel}L</span>
                  <span>{equipment.maxCapacity}L</span>
                </div>
              </div>

              {/* Additional Info */}
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Operator:</span>
                  <span className="font-medium text-gray-900">{equipment.operator}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Last Updated:</span>
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3 h-3 text-gray-400" />
                    <span className="font-medium text-gray-900">{equipment.lastUpdated}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {!loading && filteredData.length === 0 && (
          <div className="col-span-full text-sm text-gray-600 bg-gray-50 border border-gray-200 rounded-md px-4 py-6 text-center">
            No equipment found for the selected filters.
          </div>
        )}
      </div>
    </div>
  );
};

export default FuelLevelInTank;