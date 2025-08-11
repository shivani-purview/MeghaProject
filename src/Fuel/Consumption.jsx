import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Fuel, TrendingUp, TrendingDown, BarChart3, Activity, Download, Filter, ArrowUpDown, AlertTriangle } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart as RechartsPieChart, Cell, Pie, LabelList
} from 'recharts';

import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';
import { fetchFuelConsumption, fetchConsumptionByVehicle, fetchExcessConsumption } from '../Api/FuelApi';

/* ---------------- helper fns ---------------- */
const toDDMMYYYY = (date) => {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const getRangeForPeriod = (selectedPeriod) => {
  const today = new Date();
  const to = toDDMMYYYY(today);
  const start = new Date(today);
  if (selectedPeriod === '7days') start.setDate(start.getDate() - 7);
  else if (selectedPeriod === '30days') start.setDate(start.getDate() - 30);
  else if (selectedPeriod === '90days') start.setDate(start.getDate() - 90);
  const from = toDDMMYYYY(start);
  return { from, to };
};

const titleCase = (s = '') =>
  String(s)
    .toLowerCase()
    .replace(/(^|[_\-\s])([a-z])/g, (_, p1, p2) => (p1 ? ' ' : '') + p2.toUpperCase());

const numOrNil = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/* --------- smart bar label (no overlap with axis/legend) ---------- */
const BarSmartLabel = ({ x, y, width, height, value }) => {
  const v = Number(value);
  if (!Number.isFinite(v) || v === 0) return null;

  const cx = x + width / 2;
  const isTall = height >= 26;

  // Inside for tall bars (white text), outside just above for short bars (dark text)
  if (isTall) {
    return (
      <text
        x={cx}
        y={y + 14}
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#ffffff"
        fontSize={12}
        fontWeight="bold"
      >
        {Math.round(v)}
      </text>
    );
  }

  // Outside label (above bar). Keep at least 12px from top to avoid clipping.
  const ty = Math.max(y - 6, 12);
  return (
    <text
      x={cx}
      y={ty}
      textAnchor="middle"
      fill="#111827"
      fontSize={12}
      fontWeight="bold"
    >
      {Math.round(v)}
    </text>
  );
};

/* --------- pie smart label w/ leaders for small slices ---------- */
const RAD = Math.PI / 180;
const PieSmartLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, value, name }) => {
  const v = Number(value);
  const labelText = `${titleCase(name)} ${Math.round(v)}L`;

  // Large slices -> draw inside center (keeps your look)
  if (percent >= 0.09) {
    const r = (innerRadius + outerRadius) / 2;
    const x = cx + r * Math.cos(-midAngle * RAD);
    const y = cy + r * Math.sin(-midAngle * RAD);
    return (
      <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fill="#111827" fontSize={12} fontWeight="bold">
        {labelText}
      </text>
    );
  }

  // Small slices -> simple arrowed leader
  const r0 = outerRadius + 6;
  const r1 = outerRadius + 26;
  const sx = cx + r0 * Math.cos(-midAngle * RAD);
  const sy = cy + r0 * Math.sin(-midAngle * RAD);
  const ex = cx + r1 * Math.cos(-midAngle * RAD);
  const ey = cy + r1 * Math.sin(-midAngle * RAD);
  const rightSide = Math.cos(-midAngle * RAD) >= 0;
  const tx = ex + (rightSide ? 10 : -10);
  const ty = ey;
  const anchor = rightSide ? 'start' : 'end';

  return (
    <g>
      <polyline points={`${sx},${sy} ${ex},${ey} ${tx},${ty}`} fill="none" stroke="#6b7280" strokeWidth="1.5" />
      <polygon
        points={`${ex},${ey} ${ex + (rightSide ? -4 : 4)},${ey - 3} ${ex + (rightSide ? -4 : 4)},${ey + 3}`}
        fill="#6b7280"
      />
      <text x={tx} y={ty} textAnchor={anchor} dominantBaseline="central" fill="#111827" fontSize={12} fontWeight="bold">
        {labelText}
      </text>
    </g>
  );
};

/* ---------- custom legends (pie: show names, not "value") ---------- */
const PieLegend = ({ payload = [] }) => {
  return (
    <ul className="flex flex-wrap justify-center gap-4 mt-4">
      {payload.map((entry, idx) => (
        <li key={idx} className="flex items-center gap-2 text-sm">
          <span className="inline-block w-3 h-3 rounded-sm" style={{ backgroundColor: entry.color || entry.payload?.fill }} />
          <span className="text-gray-700">{entry?.payload?.name || 'Unknown'}</span>
          <span className="text-gray-400">— {Math.round(Number(entry?.payload?.value || 0))}L</span>
        </li>
      ))}
    </ul>
  );
};

/* ---------------- component ---------------- */
const Consumption = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('7days');
  const [selectedFilter, setSelectedFilter] = useState('both'); // both | own | hired

  // view tabs below charts
  const [viewTab, setViewTab] = useState('equipment'); // equipment | group | project
  const [tableTab, setTableTab] = useState('consumption'); // consumption | excess

  // chart interactions
  const [consumptionChartMode, setConsumptionChartMode] = useState('overview'); // overview | detail
  const [selectedConsumptionType, setSelectedConsumptionType] = useState(null);
  const [selectedOwnershipType, setSelectedOwnershipType] = useState(null);
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState('all');

  // table controls
  const [sortBy, setSortBy] = useState('consumption');
  const [sortOrder, setSortOrder] = useState('desc');
  const [recordsPerPage, setRecordsPerPage] = useState(10);

  // api state
  const [apiLoading, setApiLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [apiOwn, setApiOwn] = useState([]);
  const [apiHired, setApiHired] = useState([]);

  const [vehLoading, setVehLoading] = useState(false);
  const [vehError, setVehError] = useState('');
  const [apiVehicles, setApiVehicles] = useState([]);

  const [excessLoading, setExcessLoading] = useState(false);
  const [excessError, setExcessError] = useState('');
  const [excessGroups, setExcessGroups] = useState([]);

  const equipmentSectionRef = useRef(null);

  /* -------- fetch: summary + group-wise (consumption) -------- */
  useEffect(() => {
    const load = async () => {
      setApiLoading(true);
      setApiError('');
      try {
        const { from, to } = getRangeForPeriod(selectedPeriod);
        const data = await fetchFuelConsumption({ fromDate: from, toDate: to, ownedOrHired: 'Both' });
        setApiOwn(data.ownVehicles || []);
        setApiHired(data.hiredVehicles || []);
      } catch (e) {
        setApiError(e.message || 'Failed to fetch');
        setApiOwn([]);
        setApiHired([]);
      } finally {
        setApiLoading(false);
      }
    };
    load();
  }, [selectedPeriod]);

  /* -------- fetch: per-vehicle (equipment) -------- */
  useEffect(() => {
    const load = async () => {
      setVehLoading(true);
      setVehError('');
      try {
        const { from, to } = getRangeForPeriod(selectedPeriod);
        const ownedOrHired = selectedFilter === 'own' ? 'Own' : selectedFilter === 'hired' ? 'Hired' : 'Both';
        const rows = await fetchConsumptionByVehicle({ fromDate: from, toDate: to, ownedOrHired });
        setApiVehicles(Array.isArray(rows) ? rows : []);
      } catch (e) {
        setVehError(e.message || 'Failed to fetch vehicles');
        setApiVehicles([]);
      } finally {
        setVehLoading(false);
      }
    };
    load();
  }, [selectedPeriod, selectedFilter]);

  /* -------- fetch: group-wise (excess) -------- */
  useEffect(() => {
    const load = async () => {
      setExcessLoading(true);
      setExcessError('');
      try {
        const { from, to } = getRangeForPeriod(selectedPeriod);
        const ownedOrHired = selectedFilter === 'own' ? 'Own' : selectedFilter === 'hired' ? 'Hired' : 'Both';
        const rows = await fetchExcessConsumption({ fromDate: from, toDate: to, ownedOrHired });
        setExcessGroups(Array.isArray(rows) ? rows : []);
      } catch (e) {
        setExcessError(e.message || 'Failed to fetch excess consumption');
        setExcessGroups([]);
      } finally {
        setExcessLoading(false);
      }
    };
    load();
  }, [selectedPeriod, selectedFilter]);

  /* -------- totals for summary cards -------- */
  const apiTotals = useMemo(() => {
    const sumFuel = (arr) => arr.reduce((s, x) => s + Number(x?.fuelConsumed || 0), 0);
    const sumCount = (arr) => arr.reduce((s, x) => s + Number(x?.totalVehicles || 0), 0);
    const ownFuel = sumFuel(apiOwn);
    const hiredFuel = sumFuel(apiHired);
    const ownCount = sumCount(apiOwn);
    const hiredCount = sumCount(apiHired);
    return {
      ownFuel,
      hiredFuel,
      totalFuel: ownFuel + hiredFuel,
      ownCount,
      hiredCount,
      totalCount: ownCount + hiredCount,
    };
  }, [apiOwn, apiHired]);

  const filteredSummaryData = useMemo(() => {
    if (selectedFilter === 'own') {
      return {
        totalConsumption: apiTotals.ownFuel,
        totalVehicles: apiTotals.ownCount,
        ownConsumption: apiTotals.ownFuel,
        hiredConsumption: 0,
        ownVehicles: apiTotals.ownCount,
        hiredVehicles: 0,
      };
    } else if (selectedFilter === 'hired') {
      return {
        totalConsumption: apiTotals.hiredFuel,
        totalVehicles: apiTotals.hiredCount,
        ownConsumption: 0,
        hiredConsumption: apiTotals.hiredFuel,
        ownVehicles: 0,
        hiredVehicles: apiTotals.hiredCount,
      };
    }
    return {
      totalConsumption: apiTotals.totalFuel,
      totalVehicles: apiTotals.totalCount,
      ownConsumption: apiTotals.ownFuel,
      hiredConsumption: apiTotals.hiredFuel,
      ownVehicles: apiTotals.ownCount,
      hiredVehicles: apiTotals.hiredCount,
    };
  }, [selectedFilter, apiTotals]);

  /* -------- vehicle types bar chart (keep original look) -------- */
  const vehicleTypesBarData = useMemo(() => {
    if (!apiVehicles?.length) return [];
    const map = new Map();

    apiVehicles.forEach((r) => {
      const type = r?.vehicleCategory || 'Unknown';
      const fuel = Number(r?.consumption ?? 0);
      const ownOrHiredRaw = (r?.ownership || '').toLowerCase();
      if (!map.has(type)) map.set(type, { type, own: 0, hired: 0 });
      const obj = map.get(type);
      if (ownOrHiredRaw === 'hired') obj.hired += fuel;
      else if (ownOrHiredRaw === 'own') obj.own += fuel;
      else obj.own += fuel; // "both" -> own
      map.set(type, obj);
    });

    let arr = Array.from(map.values()).map(d => ({ ...d, total: d.own + d.hired }));
    if (selectedFilter === 'own') arr = arr.map(d => ({ ...d, hired: 0 })).sort((a, b) => b.own - a.own);
    else if (selectedFilter === 'hired') arr = arr.map(d => ({ ...d, own: 0 })).sort((a, b) => b.hired - a.hired);
    else arr = arr.sort((a, b) => b.total - a.total);
    return arr;
  }, [apiVehicles, selectedFilter]);

  // detail list for clicked type
  const getVehicleTypeConsumptionDetails = useMemo(() => {
    if (!selectedConsumptionType || !apiVehicles?.length) return [];
    const ownershipKey = (selectedOwnershipType || 'own').toLowerCase();

    let list = apiVehicles.filter(v => (v?.vehicleCategory || 'Unknown') === selectedConsumptionType);

    if (ownershipKey === 'hired') {
      list = list.filter(v => (v?.ownership || '').toLowerCase() === 'hired');
    } else {
      list = list.filter(v => {
        const o = (v?.ownership || '').toLowerCase();
        return o === 'own' || o === 'both' || o === '';
      });
    }

    return list
      .map((v, idx) => ({
        name: v?.vehicleName || `Vehicle-${idx + 1}`,
        assetId: v?.vehicleName || '',
        consumption: Number(v?.consumption ?? 0),
        unit: 'L',
        efficiency: Number(v?.efficiency ?? 0),
        workingHours: numOrNil(v?.workingHours),
        ownership: (v?.ownership || 'Own'),
      }))
      .sort((a, b) => b.consumption - a.consumption)
      .slice(0, 10);
  }, [selectedConsumptionType, selectedOwnershipType, apiVehicles]);

  /* -------- equipment table data -------- */
  const vehicleRows = useMemo(() => {
    if (!apiVehicles?.length) return [];
    let rows = apiVehicles.map((r, idx) => {
      const category = r?.vehicleCategory || 'Unknown';
      const name = r?.vehicleName || `Vehicle-${idx + 1}`;
      const consumption = Number(r?.consumption ?? 0);
      const efficiency = Number(r?.efficiency ?? 0);
      const workingHours = numOrNil(r?.workingHours);
      const ownershipRaw = (r?.ownership || '').toLowerCase();
      const ownership = ownershipRaw === 'hired' ? 'hired' : 'own';
      const project = r?.project || 'Nil';

      return {
        id: `${name}-${idx}`,
        assetId: name,
        name,
        type: category,
        consumption,
        unit: 'L',
        efficiency,
        trend: 'stable',
        trendValue: 0,
        workingHours,
        project,
        ownership,
        category,
        expectedFuel: 0,
        excessFuel: 0,
        excessPercentage: 0,
      };
    });

    if (vehicleTypeFilter !== 'all') {
      rows = rows.filter(r => r.type === vehicleTypeFilter);
    }

    rows.sort((a, b) => {
      const av = a[sortBy], bv = b[sortBy];
      return sortOrder === 'asc' ? av - bv : bv - av;
    });

    return rows.slice(0, recordsPerPage);
  }, [apiVehicles, vehicleTypeFilter, sortBy, sortOrder, recordsPerPage]);

  /* -------- dropdown vehicle types -------- */
  const vehicleTypes = useMemo(() => {
    const set = new Set();
    apiVehicles.forEach(v => set.add(v?.vehicleCategory || 'Unknown'));
    return Array.from(set);
  }, [apiVehicles]);

  /* -------- group-wise consumption cards (from fuel-consumption API) -------- */
  const groupWiseConsumption = useMemo(() => {
    const dict = new Map();
    const addArr = (arr, key) => {
      arr.forEach(item => {
        const cat = item?.vehicleCategory || 'Unknown';
        const fuel = Number(item?.fuelConsumed || 0);
        const count = Number(item?.totalVehicles || 0);
        if (!dict.has(cat)) dict.set(cat, {
          group: titleCase(cat),
          totalConsumption: 0,
          ownConsumption: 0,
          hiredConsumption: 0,
          count: 0,
          ownCount: 0,
          hiredCount: 0,
          trend: 'stable',
        });
        const g = dict.get(cat);
        g.totalConsumption += fuel;
        g.count += count;
        if (key === 'own') { g.ownConsumption += fuel; g.ownCount += count; }
        else if (key === 'hired') { g.hiredConsumption += fuel; g.hiredCount += count; }
        dict.set(cat, g);
      });
    };
    addArr(apiOwn, 'own');
    addArr(apiHired, 'hired');

    let groups = Array.from(dict.values());
    if (vehicleTypeFilter !== 'all') {
      groups = groups.filter(g => g.group.toUpperCase() === titleCase(vehicleTypeFilter).toUpperCase());
    }
    return groups;
  }, [apiOwn, apiHired, vehicleTypeFilter]);

  /* -------- group-wise excess (from excess-consumption API) -------- */
  const groupWiseExcess = useMemo(() => {
    const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#8b5cf6', '#ec4899', '#64748b'];
    return (excessGroups || []).map((row, i) => ({
      group: titleCase(row?.name || 'Unknown'),
      name: titleCase(row?.name || 'Unknown'),
      value: Number(row?.value ?? 0),
      color: colors[i % colors.length],
    }));
  }, [excessGroups]);

  /* ---------------- ui helpers ---------------- */
  const getTrendColor = (t) => (t === 'up' ? 'text-red-600' : t === 'down' ? 'text-green-600' : 'text-gray-600');
  const getTrendIcon = (t) => (t === 'up' ? <TrendingUp className="w-4 h-4" /> : t === 'down' ? <TrendingDown className="w-4 h-4" /> : <Activity className="w-4 h-4" />);
  const handleSort = (col) => setSortBy((prev) => (prev === col ? col : col));

  const exportReport = () => alert('Report exported successfully!');

  const handleBarClick = (ownershipType, data) => {
    if (data && data.type) {
      setVehicleTypeFilter(data.type);
      setSelectedConsumptionType(data.type);
      setSelectedOwnershipType(ownershipType);
      setConsumptionChartMode('detail');
      setViewTab('equipment');
      setTableTab('consumption');
    }
  };

  const handlePieSliceClick = (slice) => {
    if (slice && slice.name) {
      setVehicleTypeFilter(slice.name);
      setViewTab('group');
      setTableTab('excess');
    }
  };

  /* ---------------- render ---------------- */
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Consumption</h2>
            <p className="text-sm text-gray-500">Monitor fuel usage across equipment, groups, and projects</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="7days">Past 7 days</option>
            <option value="30days">Past 30 days</option>
            <option value="90days">Past 90 days</option>
          </select>
        </div>
      </div>

      {/* Global Filter Tabs */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setSelectedFilter('both')}
            className={`px-3 sm:px-6 py-2 rounded-md text-sm font-medium transition-colors ${selectedFilter === 'both' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          >
            Both
          </button>
          <button
            onClick={() => setSelectedFilter('own')}
            className={`px-3 sm:px-6 py-2 rounded-md text-sm font-medium transition-colors ${selectedFilter === 'own' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          >
            Own
          </button>
          <button
            onClick={() => setSelectedFilter('hired')}
            className={`px-3 sm:px-6 py-2 rounded-md text-sm font-medium transition-colors ${selectedFilter === 'hired' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          >
            Hire
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-4 sm:p-6 border border-purple-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-purple-600 mb-2">Total Consumption</p>
              {apiLoading ? (
                <div className="py-2"><span className="text-sm text-purple-700">Fetching latest...</span></div>
              ) : (
                <>
                  {selectedFilter === 'both' ? (
                    <>
                      <p className="text-2xl sm:text-3xl font-bold text-purple-900">{Number(filteredSummaryData.totalConsumption || 0).toLocaleString()}L</p>
                      <div className="text-xs text-purple-600 mt-2 space-y-1">
                        <div className="flex items-center justify-between"><span>Own: {Number(filteredSummaryData.ownConsumption || 0).toLocaleString()}L</span></div>
                        <div className="flex items-center justify-between"><span>Hired: {Number(filteredSummaryData.hiredConsumption || 0).toLocaleString()}L</span></div>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-2xl sm:text-3xl font-bold text-purple-900">{Number(filteredSummaryData.totalConsumption || 0).toLocaleString()}L</p>
                      <p className="text-xs text-purple-600 mt-2 flex items-center"><TrendingUp className="w-3 h-3 mr-1" />+6.2% from last week</p>
                    </>
                  )}
                </>
              )}
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg ml-3">
              <Fuel className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-4 sm:p-6 border border-orange-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-orange-600 mb-2">Active Vehicles</p>
              {apiLoading ? (
                <div className="py-2"><span className="text-sm text-orange-700">Fetching latest...</span></div>
              ) : (
                <>
                  {selectedFilter === 'both' ? (
                    <>
                      <p className="text-2xl sm:text-3xl font-bold text-orange-900">{Number(filteredSummaryData.totalVehicles || 0).toLocaleString()}</p>
                      <div className="text-xs text-orange-600 mt-2 space-y-1">
                        <div className="flex items-center justify-between"><span>Own: {Number(filteredSummaryData.ownVehicles || 0).toLocaleString()}</span></div>
                        <div className="flex items-center justify-between"><span>Hired: {Number(filteredSummaryData.hiredVehicles || 0).toLocaleString()}</span></div>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-2xl sm:text-3xl font-bold text-orange-900">{Number(filteredSummaryData.totalVehicles || 0).toLocaleString()}</p>
                      <p className="text-xs text-orange-600 mt-2">Currently monitored</p>
                    </>
                  )}
                </>
              )}
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg ml-3">
              <Activity className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Vehicle Types by Consumption (original bars preserved) */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />
            {consumptionChartMode === 'overview'
              ? 'Vehicle Types by Consumption'
              : `${selectedConsumptionType} ${selectedOwnershipType === 'hired' ? 'Hired' : 'Own'} - Top 10 Consumption Details`}
          </h3>
          {consumptionChartMode === 'detail' && (
            <button
              onClick={() => {
                setConsumptionChartMode('overview');
                setSelectedConsumptionType(null);
                setSelectedOwnershipType(null);
              }}
              className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Back to Overview
            </button>
          )}
        </div>

        {vehLoading && consumptionChartMode === 'overview' ? (
          <LoadingSpinner label="Loading consumption by vehicle type..." />
        ) : (
          <ResponsiveContainer width="100%" height={500}>
            {consumptionChartMode === 'overview' ? (
              vehicleTypesBarData.length === 0 ? (
                <div className="w-full h-full flex items-center justify-center">
                  <p className="text-sm text-gray-500">Data not available</p>
                </div>
              ) : (
                <BarChart data={vehicleTypesBarData} margin={{ top: 24, right: 24, bottom: 80, left: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="type" fontSize={14} angle={-45} textAnchor="end" height={100} />
                  <YAxis
                    allowDecimals={false}
                    tickFormatter={(v) => Math.round(v)}
                    label={{ value: 'Consumption (L)', angle: -90, position: 'insideLeft', dy: 50 }}
                    fontSize={14}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    verticalAlign="bottom"
                    align="center"
                    height={32}
                    iconType="square"
                    wrapperStyle={{ paddingTop: 70 }}
                  />
                  <Bar
                    dataKey="own"
                    fill="#8b5cf6"
                    radius={[4, 4, 0, 0]}
                    name="Own Equipment"
                    cursor="pointer"
                    onClick={(_, index) => handleBarClick('own', vehicleTypesBarData[index])}
                  >
                    <LabelList dataKey="own" content={<BarSmartLabel />} />
                  </Bar>
                  <Bar
                    dataKey="hired"
                    fill="#06b6d4"
                    radius={[4, 4, 0, 0]}
                    name="Hired Equipment"
                    cursor="pointer"
                    onClick={(_, index) => handleBarClick('hired', vehicleTypesBarData[index])}
                  >
                    <LabelList dataKey="hired" content={<BarSmartLabel />} />
                  </Bar>
                </BarChart>
              )
            ) : (
              <BarChart data={getVehicleTypeConsumptionDetails} margin={{ top: 24, right: 24, bottom: 120, left: 16 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" fontSize={12} angle={-45} textAnchor="end" height={120} interval={0} />
                <YAxis
                  allowDecimals={false}
                  tickFormatter={(v) => Math.round(v)}
                  label={{ value: 'Consumption (L)', angle: -90, position: 'insideLeft' }}
                  fontSize={12}
                />
                <Tooltip content={<CustomConsumptionDetailTooltip />} />
                <Bar
                  dataKey="consumption"
                  fill={selectedOwnershipType === 'hired' ? '#06b6d4' : '#8b5cf6'}
                  radius={[4, 4, 0, 0]}
                  name="Consumption"
                >
                  <LabelList dataKey="consumption" content={<BarSmartLabel />} />
                </Bar>
              </BarChart>
            )}
          </ResponsiveContainer>
        )}

        {vehError && <div className="mt-3 text-xs text-red-600">{vehError}. Showing “Data not available” if no records found.</div>}
      </div>

      {/* Excess Fuel Pie (with smart labels + arrows, legend shows names) */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
            Excess Fuel by Vehicle Type
          </h3>
        </div>

        {excessLoading ? (
          <LoadingSpinner label="Loading excess fuel by vehicle type..." />
        ) : (
          <ResponsiveContainer width="100%" height={500}>
            {groupWiseExcess.length === 0 ? (
              <div className="w-full h-full flex items-center justify-center">
                <p className="text-sm text-gray-500">Data not available</p>
              </div>
            ) : (
              <RechartsPieChart margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
                <Pie
                  data={groupWiseExcess}
                  cx="50%"
                  cy="50%"
                  nameKey="name"
                  dataKey="value"
                  labelLine={false}
                  label={<PieSmartLabel />}
                  outerRadius={150}
                  minAngle={4}
                  paddingAngle={2}
                  onClick={(_, index) => handlePieSliceClick(groupWiseExcess[index])}
                >
                  {groupWiseExcess.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} style={{ cursor: 'pointer', outline: 'none', stroke: 'none' }} strokeWidth={0} />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
                <Legend content={<PieLegend />} />
              </RechartsPieChart>
            )}
          </ResponsiveContainer>
        )}

        {excessError && <div className="mt-3 text-xs text-red-600">{excessError}. Showing “Data not available” if no records found.</div>}
      </div>

      {/* View selectors + data tabs */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setViewTab('equipment')}
            className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${viewTab === 'equipment' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          >
            Equipment Wise
          </button>
          <button
            onClick={() => setViewTab('group')}
            className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${viewTab === 'group' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          >
            Group Wise
          </button>
          <button
            onClick={() => setViewTab('project')}
            className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${viewTab === 'project' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          >
            Project Wise
          </button>
        </div>

        <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setTableTab('consumption')}
            className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${tableTab === 'consumption' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          >
            Consumption
          </button>
          <button
            onClick={() => setTableTab('excess')}
            className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${tableTab === 'excess' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
          >
            Excess
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
          {viewTab === 'equipment' && tableTab === 'consumption' && (
            <select
              value={recordsPerPage}
              onChange={(e) => setRecordsPerPage(Number(e.target.value))}
              className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value={10}>10 Records</option>
              <option value={20}>20 Records</option>
              <option value={30}>30 Records</option>
            </select>
          )}
          <select
            value={vehicleTypeFilter}
            onChange={(e) => setVehicleTypeFilter(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="all">All Vehicle Types</option>
            {vehicleTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          <button
            onClick={exportReport}
            className="w-full sm:w-auto flex items-center justify-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" />
            <span className="text-sm font-medium">Export</span>
          </button>
        </div>
      </div>

      {/* EQUIPMENT + CONSUMPTION -> TABLE */}
      {viewTab === 'equipment' && tableTab === 'consumption' && (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden mb-8" ref={equipmentSectionRef}>
          {vehLoading ? (
            <LoadingSpinner label="Loading vehicle-wise consumption..." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Equipment Details</th>
                    <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Asset ID</th>
                    <th
                      className="px-3 sm:px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                      onClick={() => {
                        if (sortBy === 'consumption') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                        else { setSortBy('consumption'); setSortOrder('desc'); }
                      }}
                    >
                      <div className="flex items-center justify-end space-x-1">
                        <span>Consumption</span>
                        <ArrowUpDown className="w-3 h-3" />
                      </div>
                    </th>
                    <th className="px-3 sm:px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">Working Hours</th>
                    <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">Ownership</th>
                    <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">Project</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {vehicleRows.map((equipment, index) => {
                    const wh = equipment.workingHours;
                    return (
                      <tr key={index} className="hover:bg-gray-50 transition-colors duration-150">
                        <td className="px-3 sm:px-6 py-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-lg flex items-center justify-center">
                              <span className="text-sm">🚜</span>
                            </div>
                            <div>
                              <div className="text-sm font-semibold text-gray-900">{equipment.name}</div>
                              <div className="text-xs text-gray-500">{equipment.type}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-4">
                          <div className="text-sm font-medium text-gray-900">{equipment.assetId}</div>
                          <div className="text-xs text-gray-500">{equipment.category}</div>
                        </td>
                        <td className="px-3 sm:px-6 py-4 text-right">
                          <div className="text-sm font-semibold text-gray-900">{Math.round(equipment.consumption)}</div>
                          <div className="text-xs text-gray-500">{equipment.unit}</div>
                        </td>
                        <td className="px-3 sm:px-6 py-4 text-right">
                          <div className="text-sm font-semibold text-gray-900">
                            {wh == null || !Number.isFinite(Number(wh)) ? 'Nil' : `${Number(wh).toFixed(2)}h`}
                          </div>
                          <div className="text-xs text-gray-500">Today</div>
                        </td>
                        <td className="px-3 sm:px-6 py-4 text-center">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${equipment.ownership === 'own' ? 'bg-purple-100 text-purple-800' : 'bg-cyan-100 text-cyan-800'}`}>
                            {equipment.ownership === 'own' ? 'Own' : 'Hired'}
                          </span>
                        </td>
                        <td className="px-3 sm:px-6 py-4 text-center">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            {equipment.project || 'Nil'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                  {vehicleRows.length === 0 && !vehLoading && (
                    <tr>
                      <td colSpan={6} className="px-6 py-10 text-center text-sm text-gray-500">Nil</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* GROUP + CONSUMPTION (cards) */}
      {viewTab === 'group' && tableTab === 'consumption' && (
        <>
          {groupWiseConsumption.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-lg p-8 sm:p-12 text-center mb-8">
              <div className="text-gray-400 mb-4">
                <Filter className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 opacity-50" />
              </div>
              <h3 className="text-lg font-semibold text-gray-500 mb-2">No Groups Found</h3>
              <p className="text-gray-400">No groups match the selected vehicle type filter.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
              {groupWiseConsumption.map((group, index) => (
                <div key={index} className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 sm:p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-xl flex items-center justify-center border border-purple-200">
                        <span className="text-sm sm:text-lg">🚜</span>
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 text-sm sm:text-base">{group.group}</h3>
                        <p className="text-xs sm:text-sm text-gray-600">{group.count} units</p>
                      </div>
                    </div>
                    <div className={`flex items-center space-x-1 ${getTrendColor(group.trend)}`}>
                      {getTrendIcon(group.trend)}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="bg-purple-50 rounded-lg p-3 sm:p-4 border border-purple-100">
                      <p className="text-xs font-medium text-purple-600 mb-2">Total Consumption</p>
                      <p className="text-xl sm:text-2xl font-bold text-purple-900">{Number(group.totalConsumption || 0).toLocaleString()}L</p>
                      <div className="mt-2 space-y-1 text-xs text-purple-700">
                        <div className="flex justify-between"><span>Own:</span><span className="font-semibold">{Number(group.ownConsumption || 0).toLocaleString()}L</span></div>
                        <div className="flex justify-between"><span>Hired:</span><span className="font-semibold">{Number(group.hiredConsumption || 0).toLocaleString()}L</span></div>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-3 sm:p-4 border border-gray-100">
                      <p className="text-xs font-medium text-gray-600 mb-2">Ownership Breakdown</p>
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                          <span className="text-gray-700">Own: {group.ownCount}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 bg-cyan-500 rounded-full"></div>
                          <span className="text-gray-700">Hired: {group.hiredCount}</span>
                        </div>
                      </div>
                      <div className="mt-3">
                        <div className="flex w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                          <div className="bg-purple-500 h-2 transition-all duration-300" style={{ width: `${group.count ? (group.ownCount / group.count) * 100 : 0}%` }}></div>
                          <div className="bg-cyan-500 h-2 transition-all duration-300" style={{ width: `${group.count ? (group.hiredCount / group.count) * 100 : 0}%` }}></div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center space-x-2">
                        <div className={`w-2 h-2 rounded-full ${group.trend === 'up' ? 'bg-red-500' : group.trend === 'down' ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                        <span className="text-xs text-gray-600">
                          {group.trend === 'up' ? 'Consumption Rising' : group.trend === 'down' ? 'Consumption Falling' : 'Stable Consumption'}
                        </span>
                      </div>
                      <button className="text-xs text-purple-600 hover:text-purple-800 font-medium">View Details</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* GROUP + EXCESS (cards) */}
      {viewTab === 'group' && tableTab === 'excess' && (
        <>
          {groupWiseExcess.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-lg p-8 sm:p-12 text-center mb-8">
              <div className="text-gray-400 mb-4">
                <Filter className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 opacity-50" />
              </div>
              <h3 className="text-lg font-semibold text-gray-500 mb-2">No Groups Found</h3>
              <p className="text-gray-400">No groups match the selected filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
              {groupWiseExcess.map((group, index) => (
                <div key={index} className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 sm:p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center border" style={{ background: '#fff', borderColor: group.color }}>
                        <span className="text-sm sm:text-lg">⚠️</span>
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 text-sm sm:text-base">{group.group}</h3>
                        <p className="text-xs sm:text-sm text-gray-600">Excess (group)</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1 text-gray-600">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="bg-purple-50 rounded-lg p-3 sm:p-4 border border-purple-100">
                      <p className="text-xs font-medium text-purple-600 mb-2">Excess Fuel</p>
                      <p className="text-xl sm:text-2xl font-bold text-purple-900">{Number(group.value || 0).toLocaleString()}L</p>
                      <div className="mt-2 text-xs text-purple-700">
                        <p className="text-gray-500">Ownership split not provided</p>
                      </div>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-3 sm:p-4 border border-gray-100">
                      <p className="text-xs font-medium text-gray-600 mb-2">Ownership Breakdown</p>
                      <div className="text-xs text-gray-500">Not available</div>
                      <div className="mt-3">
                        <div className="flex w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                          <div className="bg-purple-300 h-2" style={{ width: `0%` }}></div>
                          <div className="bg-cyan-300 h-2" style={{ width: `0%` }}></div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 rounded-full" style={{ background: group.color }}></div>
                        <span className="text-xs text-gray-600">Reported by API</span>
                      </div>
                      <button className="text-xs text-purple-600 hover:text-purple-800 font-medium">View Details</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* PROJECT + CONSUMPTION (cards, aggregated) */}
      {viewTab === 'project' && tableTab === 'consumption' && (
        <div className="grid grid-cols-1 gap-4 sm:gap-6 mb-8">
          {(() => {
            const byProj = new Map();
            apiVehicles.forEach(v => {
              const project = v?.project || 'Nil';
              const consumption = Number(v?.consumption ?? 0);
              const ownership = (v?.ownership || '').toLowerCase();
              if (!byProj.has(project)) byProj.set(project, { project, total: 0, own: 0, hired: 0, ownEq: 0, hiredEq: 0 });
              const p = byProj.get(project);
              p.total += consumption;
              if (ownership === 'hired') { p.hired += consumption; p.hiredEq += 1; }
              else { p.own += consumption; p.ownEq += 1; }
              byProj.set(project, p);
            });
            const items = Array.from(byProj.values());
            if (items.length === 0) {
              return (
                <div className="bg-white border border-gray-200 rounded-lg p-8 sm:p-12 text-center">
                  <div className="text-gray-400 mb-4"><Filter className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 opacity-50" /></div>
                  <h3 className="text-lg font-semibold text-gray-500 mb-2">No Projects Found</h3>
                  <p className="text-gray-400">No project data available for selected filters.</p>
                </div>
              );
            }
            return items.map((project, index) => (
              <div key={index} className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 sm:p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                      <span className="text-sm sm:text-lg text-white">🏗️</span>
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-gray-900">{project.project}</h3>
                      <p className="text-xs sm:text-sm text-gray-600">{project.ownEq + project.hiredEq} equipment units</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-purple-50 rounded-lg p-3 sm:p-4 border border-purple-100">
                    <p className="text-xs font-medium text-purple-600 mb-2">Total Consumption</p>
                    <p className="text-xl sm:text-2xl font-bold text-purple-900">{Number(project.total || 0).toLocaleString()}L</p>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <div className="text-center">
                        <p className="text-sm font-semibold text-purple-900">{Number(project.own || 0).toLocaleString()}L</p>
                        <p className="text-xs text-gray-600">Own Equipment</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-semibold text-cyan-900">{Number(project.hired || 0).toLocaleString()}L</p>
                        <p className="text-xs text-gray-600">Hired Equipment</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-3 sm:p-4 border border-gray-100">
                    <p className="text-xs font-medium text-gray-600 mb-2">Equipment Distribution</p>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                          <span className="text-gray-700">Own Equipment</span>
                        </div>
                        <span className="font-semibold text-purple-900">{project.ownEq}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 bg-cyan-500 rounded-full"></div>
                          <span className="text-gray-700">Hired Equipment</span>
                        </div>
                        <span className="font-semibold text-cyan-900">{project.hiredEq}</span>
                      </div>
                      <div className="mt-3">
                        <div className="flex w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                          <div className="bg-purple-500 h-2 transition-all duration-300" style={{ width: `${(project.ownEq / (project.ownEq + project.hiredEq)) * 100 || 0}%` }}></div>
                          <div className="bg-cyan-500 h-2 transition-all duration-300" style={{ width: `${(project.hiredEq / (project.ownEq + project.hiredEq)) * 100 || 0}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100">
                  <button className="text-xs text-purple-600 hover:text-purple-800 font-medium">View Equipment Details</button>
                  <button className="text-xs text-gray-600 hover:text-gray-800 font-medium">Export Project Report</button>
                </div>
              </div>
            ));
          })()}
        </div>
      )}

      {/* PROJECT + EXCESS (no API) */}
      {viewTab === 'project' && tableTab === 'excess' && (
        <div className="bg-white border border-gray-200 rounded-lg p-8 sm:p-12 text-center mb-8">
          <div className="text-gray-400 mb-4"><Filter className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 opacity-50" /></div>
          <h3 className="text-lg font-semibold text-gray-500 mb-2">No Project Excess Data</h3>
          <p className="text-gray-400">Excess fuel by project isn’t provided by the API yet.</p>
        </div>
      )}
    </div>
  );
};

/* ---- tooltips (unchanged styling) ---- */
const fmtNum = (n, digits = 2) => {
  const v = Number(n);
  if (!Number.isFinite(v)) return 'Nil';
  return v.toFixed(digits);
};

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 sm:p-4 border border-gray-300 rounded-lg shadow-lg">
        <p className="text-sm font-semibold text-gray-900">{`Vehicle Type: ${label}`}</p>
        {payload.map((entry, i) => (
          <p key={i} style={{ color: entry.color }} className="text-sm">{`${entry.name}: ${Math.round(entry.value)}L`}</p>
        ))}
        <p className="text-xs text-gray-500 mt-2">Click a bar to view top vehicles</p>
      </div>
    );
  }
  return null;
};

const CustomConsumptionDetailTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const d = payload[0].payload;
    return (
      <div className="bg-white p-3 sm:p-4 border border-gray-300 rounded-lg shadow-lg">
        <p className="text-sm font-semibold text-gray-900">{d.name}</p>
        <p className="text-xs text-gray-500 mb-2">{d.assetId}</p>
        <p className="text-sm text-purple-600">{`Consumption: ${Math.round(d.consumption)}L`}</p>
        <p className="text-sm text-gray-600">{`Efficiency: ${fmtNum(d.efficiency, 2)}%`}</p>
        <p className="text-sm text-gray-600">{`Working Hours: ${fmtNum(d.workingHours, 2)}h`}</p>
        <p className="text-xs text-gray-500 mt-1">{`${(d.ownership || 'own').toLowerCase() === 'hired' ? 'Hired' : 'Own'} Equipment`}</p>
      </div>
    );
  }
  return null;
};

const CustomPieTooltip = ({ active, payload }) => {
  if (active && payload && payload.length) {
    const d = payload[0].payload;
    return (
      <div className="bg-white p-3 sm:p-4 border border-gray-300 rounded-lg shadow-lg">
        <p className="text-sm font-semibold text-gray-900">{d.name}</p>
        <p className="text-sm text-red-600">{`Excess Fuel: ${Math.round(d.value)}L`}</p>
      </div>
    );
  }
  return null;
};

export default Consumption;