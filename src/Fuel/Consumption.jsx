import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Fuel, TrendingUp, TrendingDown, BarChart3, Activity, Download, Filter, ArrowUpDown, AlertTriangle, Truck } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart as RechartsPieChart, Cell, Pie, LabelList
} from 'recharts';
import Pagination from "../CommonComponents/Pagination"

import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';
import { FIXED_OWN_VEHICLES_BY_TYPE, FIXED_OWN_TOTAL } from '../Constants/FixedOwnVehicles';
import {
  fetchFuelConsumption,
  fetchConsumptionByVehicle,
  fetchExcessConsumption,
  fetchExcessWithVehicles,
  fetchFuelStats,
  getOwnedHiredCounts
} from '../Api/FuelApi';

/* ---------------- helper fns ---------------- */
const titleCase = (s = '') =>
  String(s)
    .toLowerCase()
    .replace(/(^|[_\-\s])([a-z])/g, (_, p1, p2) => (p1 ? ' ' : '') + p2.toUpperCase());

const numOrNil = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/* -------- date helpers (connected everywhere) -------- */
const formatDateForDisplay = (date) => date.toISOString().split('T')[0]; // YYYY-MM-DD

// UPDATED: all presets end at "yesterday" (inclusive). Start is inclusive window-length-1.
const getDateRange = (period) => {
  const end = new Date();      // today
  end.setDate(end.getDate() - 1); // move to yesterday
  const start = new Date(end);

  switch (period) {
    case 'past7days':
      start.setDate(end.getDate() - 6);   // yesterday minus 6 => 7 days inclusive
      break;
    case 'past30days':
      start.setDate(end.getDate() - 29);  // 30 days inclusive
      break;
    case 'past90days':
      start.setDate(end.getDate() - 89);  // 90 days inclusive
      break;
    default:
      start.setDate(end.getDate() - 6);   // default to past 7 days inclusive
  }

  return {
    fromDate: formatDateForDisplay(start),
    toDate: formatDateForDisplay(end),
  };
};

/* --------- smart bar label (always black, outside to avoid overlap) ---------- */
// Recharts-native custom label to keep labels readable and outside bars [1][2]
const BarSmartLabel = ({ x, y, width, value }) => {
  const v = Number(value);
  if (!Number.isFinite(v) || v === 0) return null;
  const cx = x + width / 2;
  // Place label above the bar; clamp so it doesn't clip at the top
  const ty = Math.max(y - 6, 12);
  return (
    <text
      x={cx}
      y={ty}
      textAnchor="middle"
      fill="#111827"        // black text
      fontSize={12}
      fontWeight="bold"
    >
      {Math.round(v)}
    </text>
  );
};

/* --------- pie smart label ---------- */
const RAD = Math.PI / 180;
const PieSmartLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, value, name }) => {
  const v = Number(value);
  const labelText = `${titleCase(name)} ${Math.round(v)}L`;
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
      <polygon points={`${ex},${ey} ${ex + (rightSide ? -4 : 4)},${ey - 3} ${ex + (rightSide ? -4 : 4)},${ey + 3}`} fill="#6b7280" />
      <text x={tx} y={ty} textAnchor={anchor} dominantBaseline="central" fill="#111827" fontSize={12} fontWeight="bold">
        {labelText}
      </text>
    </g>
  );
};

/* ---------- custom legends ---------- */
const PieLegend = ({ payload = [] }) => (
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

const fmtNum = (n, digits = 2) => {
  const v = Number(n);
  if (!Number.isFinite(v)) return 'Nil';
  return v.toFixed(digits);
};

const Consumption = () => {
  /* -------- global filters -------- */
  const [dateRange, setDateRange] = useState('past7days'); // 'past7days' | 'past30days' | 'past90days' | 'custom'
  const [showCustomCalendar, setShowCustomCalendar] = useState(false);
  const [customFromDate, setCustomFromDate] = useState('');
  const [customToDate, setCustomToDate] = useState('');
  const [isDateFilterApplied, setIsDateFilterApplied] = useState(false);

  // NEW: search by vehicle number/name (beside Consumption/Excess)
  const [searchQuery, setSearchQuery] = useState('');

const [vehicleData, setVehicleData] = useState(null);
const [vehicleLoading, setVehicleLoading] = useState(false);


  // NEW: yesterday ISO to cap custom picker and validations
  const yesterdayIso = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return formatDateForDisplay(d);
  }, []);

  
  const getEffectiveDateRange = () => {
    if (dateRange === 'custom' && isDateFilterApplied && customFromDate && customToDate) {
      return { fromDate: customFromDate, toDate: customToDate };
    }
    return getDateRange(dateRange); // presets now end at yesterday
  };
  const { fromDate: effectiveFrom, toDate: effectiveTo } = getEffectiveDateRange();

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
    // NEW: block selecting a "to" after yesterday
    if (new Date(customToDate) > new Date(yesterdayIso)) return;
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

  const [selectedFilter, setSelectedFilter] = useState('both'); // both | own | hired

  // view tabs below charts
  const [viewTab, setViewTab] = useState('equipment'); // equipment | group | project
  const [tableTab, setTableTab] = useState('consumption'); // consumption | excess

  // chart interactions
  const [consumptionChartMode, setConsumptionChartMode] = useState('overview'); // overview | detail
  const [selectedConsumptionType, setSelectedConsumptionType] = useState(null);
  const [selectedOwnershipType, setSelectedOwnershipType] = useState(null);

  // excess pie card local mode
  const [excessPieMode, setExcessPieMode] = useState('pie'); // pie | detail
  const [selectedExcessTypePie, setSelectedExcessTypePie] = useState(null);

  const [vehicleTypeFilter, setVehicleTypeFilter] = useState('all');

  // table + pagination controls
  const [sortBy, setSortBy] = useState('consumption');
  const [sortOrder, setSortOrder] = useState('desc');
  const [recordsPerPage, setRecordsPerPage] = useState(10);
  const [pageConsumption, setPageConsumption] = useState(1);
  const [pageExcess, setPageExcess] = useState(1);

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

  const [excessAllLoading, setExcessAllLoading] = useState(false);
  const [excessAllError, setExcessAllError] = useState('');
  const [excessVehiclesAll, setExcessVehiclesAll] = useState([]);

  // NEW: active vehicles (fuelStats)
  const [activeVehLoading, setActiveVehLoading] = useState(false);
  const [activeVehError, setActiveVehError] = useState('');
  const [activeVehStats, setActiveVehStats] = useState(null);

  // EXPORT state
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedExportFormat, setSelectedExportFormat] = useState('csv');
  const [isExporting, setIsExporting] = useState(false);

  const equipmentSectionRef = useRef(null);

  /* -------- fetch: summary + group-wise (consumption) -------- */
  useEffect(() => {
    const load = async () => {
      setApiLoading(true);
      setApiError('');
      try {
        const data = await fetchFuelConsumption({
          fromDate: effectiveFrom,
          toDate: effectiveTo,
          ownedOrHired: 'Both', // keep as Both; we'll filter in UI if needed
        });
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange, isDateFilterApplied, customFromDate, customToDate]);

  /* -------- fetch: per-vehicle (consumption) -------- */
  useEffect(() => {
    const load = async () => {
      setVehLoading(true);
      setVehError('');
      try {
        const ownedOrHired = selectedFilter === 'own' ? 'Own' : selectedFilter === 'hired' ? 'Hired' : 'Both';
        const rows = await fetchConsumptionByVehicle({
          fromDate: effectiveFrom,
          toDate: effectiveTo,
          ownedOrHired,
        });
        setApiVehicles(Array.isArray(rows) ? rows : []);
      } catch (e) {
        setVehError(e.message || 'Failed to fetch vehicles');
        setApiVehicles([]);
      } finally {
        setVehLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange, isDateFilterApplied, customFromDate, customToDate, selectedFilter]);

  /* -------- fetch: group-wise (excess, pie source) -------- */
  useEffect(() => {
    const load = async () => {
      setExcessLoading(true);
      setExcessError('');
      try {
        const ownedOrHired = selectedFilter === 'own' ? 'Own' : selectedFilter === 'hired' ? 'Hired' : 'Both';
        const rows = await fetchExcessConsumption({
          fromDate: effectiveFrom,
          toDate: effectiveTo,
          ownedOrHired,
        });
        setExcessGroups(Array.isArray(rows) ? rows : []);
      } catch (e) {
        setExcessError(e.message || 'Failed to fetch excess consumption');
        setExcessGroups([]);
      } finally {
        setExcessLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange, isDateFilterApplied, customFromDate, customToDate, selectedFilter]);

  /* -------- fetch: vehicle-wise excess (equipment-level) -------- */
  useEffect(() => {
    const load = async () => {
      setExcessAllLoading(true);
      setExcessAllError('');
      try {
        const rows = await fetchExcessWithVehicles({
          fromDate: effectiveFrom,
          toDate: effectiveTo,
        });
        setExcessVehiclesAll(Array.isArray(rows) ? rows : []);
      } catch (e) {
        setExcessAllError(e.message || 'Failed to fetch vehicle-wise excess');
        setExcessVehiclesAll([]);
      } finally {
        setExcessAllLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange, isDateFilterApplied, customFromDate, customToDate]);

  /* -------- NEW: fetch active vehicles (constant) -------- */
  useEffect(() => {
    const load = async () => {
      setActiveVehLoading(true);
      setActiveVehError('');
      try {
        const res = await fetchFuelStats({ fromDate: effectiveFrom, toDate: effectiveTo });
        setActiveVehStats(res || null);
      } catch (e) {
        setActiveVehError(e.message || 'Failed to fetch active vehicles');
        setActiveVehStats(null);
      } finally {
        setActiveVehLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange, isDateFilterApplied, customFromDate, customToDate]);

  /* -------- keep pie in sync with vehicleTypeFilter -------- */
  useEffect(() => {
    if (vehicleTypeFilter === 'all') {
      setExcessPieMode('pie');
      setSelectedExcessTypePie(null);
    } else {
      setSelectedExcessTypePie(vehicleTypeFilter);
      setExcessPieMode('detail');
    }
  }, [vehicleTypeFilter]);

  /* -------- totals for summary cards (consumption) -------- */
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

  /* -------- NEW: active vehicles totals from /v1/fuelStats -------- */
  const activeTotals = useMemo(() => {
    const own = Number(activeVehStats?.ownVehicles?.totalVehicles ?? 0);
    const hired = Number(activeVehStats?.hiredVehicles?.totalVehicles ?? 0);
    return { own, hired, total: own + hired };
  }, [activeVehStats]);

  const filteredSummaryData = useMemo(() => {
    if (selectedFilter === 'own') {
      return {
        totalConsumption: apiTotals.ownFuel,
        totalVehicles: activeTotals.own, // from constant stats
        ownConsumption: apiTotals.ownFuel,
        hiredConsumption: 0,
        ownVehicles: activeTotals.own,
        hiredVehicles: 0,
      };
    } else if (selectedFilter === 'hired') {
      return {
        totalConsumption: apiTotals.hiredFuel,
        totalVehicles: 0, // we don't show hired active vehicles
        ownConsumption: 0,
        hiredConsumption: apiTotals.hiredFuel,
        ownVehicles: 0,
        hiredVehicles: 0,
      };
    }
    return {
      totalConsumption: apiTotals.totalFuel,
      totalVehicles: activeTotals.own, // only own counted per requirement
      ownConsumption: apiTotals.ownFuel,
      hiredConsumption: apiTotals.hiredFuel,
      ownVehicles: activeTotals.own,
      hiredVehicles: 0, // hired always 0 / n/a
    };
  }, [selectedFilter, apiTotals, activeTotals]);

  // what we render on Active Vehicles card (force Hired = 0 / N/A)
  const activeCardDisplay = useMemo(() => {
    const own = Number(activeTotals.own || 0);
    if (selectedFilter === 'own') return { total: own, own, hired: 0 };
    if (selectedFilter === 'hired') return { total: 0, own: 0, hired: 0 };
    return { total: own, own, hired: 0 };
  }, [selectedFilter, activeTotals]);

  /* -------- Vehicle Types bar (consumption) — derived from summary arrays to ensure MATCH -------- */
  const vehicleTypesBarData = useMemo(() => {
    const map = new Map();
    // aggregate OWN
    (apiOwn || []).forEach((r) => {
      const type = r?.vehicleCategory || 'Unknown';
      const fuel = Number(r?.fuelConsumed ?? 0);
      if (!map.has(type)) map.set(type, { type, own: 0, hired: 0 });
      map.get(type).own += fuel;
    });
    // aggregate HIRED
    (apiHired || []).forEach((r) => {
      const type = r?.vehicleCategory || 'Unknown';
      const fuel = Number(r?.fuelConsumed ?? 0);
      if (!map.has(type)) map.set(type, { type, own: 0, hired: 0 });
      map.get(type).hired += fuel;
    });

    let arr = Array.from(map.values()).map(d => ({ ...d, total: d.own + d.hired }));

    // NEW: drop categories with 0L total so they don't show on the chart
    arr = arr.filter(d => (d.own > 0) || (d.hired > 0)); // keep if any ownership has > 0

    if (selectedFilter === 'own') arr = arr.map(d => ({ ...d, hired: 0 })).sort((a, b) => b.own - a.own);
    else if (selectedFilter === 'hired') arr = arr.map(d => ({ ...d, own: 0 })).sort((a, b) => b.hired - a.hired);
    else arr = arr.sort((a, b) => b.total - a.total);

    return arr;
  }, [apiOwn, apiHired, selectedFilter]);

  // detail list for clicked type (consumption) — still from per-vehicle endpoint
  const getVehicleTypeConsumptionDetails = useMemo(() => {
    if (!selectedConsumptionType || !apiVehicles?.length || consumptionChartMode !== 'detail') return [];
    const ownershipKey = (selectedOwnershipType || 'own').toLowerCase();
    let list = apiVehicles
      .filter(v => (v?.vehicleCategory || 'Unknown') === selectedConsumptionType);

    // ownership filtering as-is...
    if (ownershipKey === 'hired') {
      list = list.filter(v => (v?.ownership || '').toLowerCase() === 'hired');
    } else {
      list = list.filter(v => {
        const o = (v?.ownership || '').toLowerCase();
        return o === 'own' || o === 'both' || o === '';
      });
    }

    // NEW: drop zero-consumption rows
    list = list.filter(v => Number(v?.consumption ?? 0) > 0);

    return list
      .map((v, idx) => ({
        name: v?.vehicleName || `Vehicle-${idx + 1}`,
        assetId: v?.vehicleName || '',
        consumption: Number(v?.consumption ?? 0),
        unit: 'L',
        ownership: (v?.ownership || 'Own'),
      }))
      .sort((a, b) => b.consumption - a.consumption)
      .slice(0, 10);
  }, [selectedConsumptionType, selectedOwnershipType, apiVehicles, consumptionChartMode]);

  /* -------- top 10 excess for selected type (pie card detail) -------- */
  const top10ExcessForPieType = useMemo(() => {
    if (excessPieMode !== 'detail' || !selectedExcessTypePie) return [];
    const t = String(selectedExcessTypePie || '').toUpperCase();
    return (excessVehiclesAll || [])
      .filter(v => String(v?.vehicleCategory || '').toUpperCase() === t)
      .filter(v => Number(v?.excessConsumption ?? v?.excess ?? 0) > 0) // NEW: drop zero-excess rows
      .map((v, i) => ({
        name: v?.vehicleName || `Vehicle-${i + 1}`,
        assetId: v?.vehicleName || '',
        excess: Number(v?.excessConsumption ?? v?.excess ?? 0),
      }))
      .sort((a, b) => b.excess - a.excess)
      .slice(0, 10);
  }, [excessPieMode, selectedExcessTypePie, excessVehiclesAll]);

  /* -------- equipment table data (consumption) — FULL list -------- */
  const fullVehicleRows = useMemo(() => {
    if (!apiVehicles?.length) return [];
    let rows = apiVehicles.map((r, idx) => {
      const category = r?.vehicleCategory || 'Unknown';
      const name = r?.vehicleName || `Vehicle-${idx + 1}`;
      const consumption = Number(r?.consumption ?? 0);
      const ownershipRaw = (r?.ownership || '').toLowerCase();
      const ownership = ownershipRaw === 'hired' ? 'hired' : 'own';
      const project = r?.project || 'Nil';
      return {
        id: `${name}-${idx}`,
        assetId: r?.vehicleName || '',
        name,
        type: category,
        consumption,
        unit: 'L',
        ownership,
        project,
        category,
      };
    });
    if (vehicleTypeFilter !== 'all') {
      rows = rows.filter(r => String(r.type).toUpperCase() === String(vehicleTypeFilter).toUpperCase());
    }

    // NEW: search by vehicle number/name
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      rows = rows.filter(r =>
        String(r.assetId || '').toLowerCase().includes(q) ||
        String(r.name || '').toLowerCase().includes(q)
      );
    }

    rows.sort((a, b) => {
      if (sortBy === 'consumption') {
        const av = a.consumption, bv = b.consumption;
        return sortOrder === 'asc' ? av - bv : bv - av;
      }
      // fallback by name
      const an = String(a.name || ''), bn = String(b.name || '');
      return sortOrder === 'asc' ? an.localeCompare(bn) : bn.localeCompare(an);
    });
    return rows;
  }, [apiVehicles, vehicleTypeFilter, sortBy, sortOrder, searchQuery]);

  /* -------- equipment table data (excess) — FULL list -------- */
  const fullExcessRows = useMemo(() => {
    if (!excessVehiclesAll?.length) return [];
    let rows = (excessVehiclesAll || []).map((r, idx) => {
      const category = r?.vehicleCategory || 'Unknown';
      const name = r?.vehicleName || `Vehicle-${idx + 1}`;
      const excess = Number(r?.excessConsumption ?? r?.excess ?? 0);
      const project = r?.project || 'Amas Dharbhanga';
      return {
        id: `${name}-${idx}`,
        assetId: r?.vehicleName || '',
        name,
        type: category,
        excess,
        unit: 'L',
        project,
        category,
      };
    });
    if (vehicleTypeFilter !== 'all') {
      rows = rows.filter(r => String(r.type).toUpperCase() === String(vehicleTypeFilter).toUpperCase());
    }

    // NEW: search by vehicle number/name
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      rows = rows.filter(r =>
        String(r.assetId || '').toLowerCase().includes(q) ||
        String(r.name || '').toLowerCase().includes(q)
      );
    }

    rows.sort((a, b) => {
      if (sortBy === 'excess') {
        const av = a.excess, bv = b.excess;
        return sortOrder === 'asc' ? av - bv : bv - av;
      }
      const an = String(a.name || ''), bn = String(b.name || '');
      return sortOrder === 'asc' ? an.localeCompare(bn) : bn.localeCompare(an);
    });
    return rows;
  }, [excessVehiclesAll, vehicleTypeFilter, searchQuery, sortBy, sortOrder]);

  /* -------- pagination helpers -------- */
  const totalConsumptionPages = Math.max(1, Math.ceil(fullVehicleRows.length / recordsPerPage));
  const totalExcessPages = Math.max(1, Math.ceil(fullExcessRows.length / recordsPerPage));

  const vehicleRowsPaged = useMemo(() => {
    const start = (pageConsumption - 1) * recordsPerPage;
    return fullVehicleRows.slice(start, start + recordsPerPage);
  }, [fullVehicleRows, pageConsumption, recordsPerPage]);

  const excessRowsPaged = useMemo(() => {
    const start = (pageExcess - 1) * recordsPerPage;
    return fullExcessRows.slice(start, start + recordsPerPage);
  }, [fullExcessRows, pageExcess, recordsPerPage]);

  // reset pages when inputs change
  useEffect(() => { setPageConsumption(1); }, [recordsPerPage, vehicleTypeFilter, sortBy, sortOrder, apiVehicles, searchQuery]);
  useEffect(() => { setPageExcess(1); }, [recordsPerPage, vehicleTypeFilter, excessVehiclesAll, searchQuery]);

  /* -------- dropdown vehicle types (union of consumption + excess) -------- */
  const vehicleTypes = useMemo(() => {
    const set = new Set();
    apiVehicles.forEach(v => set.add(v?.vehicleCategory || 'Unknown'));
    excessVehiclesAll.forEach(v => set.add(v?.vehicleCategory || 'Unknown'));
    return Array.from(set);
  }, [apiVehicles, excessVehiclesAll]);

  /* -------- group-wise consumption cards -------- */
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

    let groups = Array.from(dict.values()).map(g => {
      // Use fixed OWN vehicle counts per vehicle type name; hired is always 0 here
      const key = g.group; // already titleCase of category name
      const fixedOwn = FIXED_OWN_VEHICLES_BY_TYPE[key] ?? 0;
      return {
        ...g,
        ownCount: fixedOwn,
        hiredCount: 0,
        count: fixedOwn, // total visible units = own only
      };
    });
    if (vehicleTypeFilter !== 'all') {
      groups = groups.filter(g => g.group.toUpperCase() === titleCase(vehicleTypeFilter).toUpperCase());
    }
    return groups;
  }, [apiOwn, apiHired, vehicleTypeFilter]);

  /* -------- group-wise excess (pie source) -------- */
  const groupWiseExcess = useMemo(() => {
    const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#8b5cf6', '#ec4899', '#64748b'];
    const allowed = new Set(Object.keys(FIXED_OWN_VEHICLES_BY_TYPE).map(titleCase));
    const rows = (excessGroups || [])
      .map((row) => ({
        group: titleCase(row?.name || 'Unknown'),
        name: titleCase(row?.name || 'Unknown'),
        value: Number(row?.value ?? 0),
      }))
      .filter(r => allowed.has(r.name) && r.value > 0);
    return rows.map((row, i) => ({ ...row, color: colors[i % colors.length] }));
  }, [excessGroups]);

  const filteredGroupWiseExcess = useMemo(() => {
    if (vehicleTypeFilter === 'all') return groupWiseExcess;
    const t = String(vehicleTypeFilter).toUpperCase();
    return groupWiseExcess.filter(g => g.name.toUpperCase() === t);
  }, [groupWiseExcess, vehicleTypeFilter]);

  /* -------- project-wise excess aggregation -------- */
  const projectWiseExcess = useMemo(() => {
    const allVehiclesByProject = new Map();
    apiVehicles.forEach(v => {
      const p = v?.project || 'Amas Dharbhanga';
      allVehiclesByProject.set(p, (allVehiclesByProject.get(p) || 0) + 1);
    });

    const byProj = new Map();
    (excessVehiclesAll || []).forEach(v => {
      const project = v?.project || 'Amas Dharbhanga';
      const ex = Number(v?.excessConsumption ?? v?.excess ?? 0);
      if (!byProj.has(project)) byProj.set(project, { project, totalExcess: 0, unitsExcess: 0, unitsAll: 0 });
      const p = byProj.get(project);
      p.totalExcess += ex;
      p.unitsExcess += 1;
      byProj.set(project, p);
    });

    for (const [project, obj] of byProj.entries()) {
      // Use fixed own total across projects as denominator
      obj.unitsAll = FIXED_OWN_TOTAL; // 79
      byProj.set(project, obj);
    }

    const items = Array.from(byProj.values());
    items.sort((a, b) => b.totalExcess - a.totalExcess);
    return items;
  }, [excessVehiclesAll, apiVehicles]);

  /* ---------------- EXPORT helpers ---------------- */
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

  const currentDateRange = useMemo(() => ({ from: effectiveFrom, to: effectiveTo }), [effectiveFrom, effectiveTo]);
  const formatDate = (s) => s; // already YYYY-MM-DD

  const exportRows = useMemo(() => {
    if (viewTab === 'equipment' && tableTab === 'consumption') return fullVehicleRows;
    if (viewTab === 'equipment' && tableTab === 'excess') return fullExcessRows;
    return []; // keep export scoped to equipment tables for now
  }, [viewTab, tableTab, fullVehicleRows, fullExcessRows]);

  const exportToCSV = (data, filename) => {
    const isConsumption = tableTab === 'consumption';
    const headers = isConsumption
      ? ['Serial No', 'Vehicle Name', 'Vehicle Category', 'Ownership', 'Consumption (L)', 'Project']
      : ['Serial No', 'Vehicle Name', 'Vehicle Category', 'Excess (L)', 'Project'];

    const csvData = data.map((item, idx) => isConsumption
      ? [idx + 1, item.name, item.type, item.ownership === 'hired' ? 'Hired' : 'Own', Math.round(item.consumption), item.project]
      : [idx + 1, item.name, item.type, Math.round(item.excess), item.project]
    );

    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    downloadFile(blob, filename);
  };

  const exportToHTML = (data, filename) => {
    const isConsumption = tableTab === 'consumption';
    const tableRows = data.map((item, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${item.name}</td>
        <td>${item.type}</td>
        ${isConsumption ? `<td>${item.ownership === 'hired' ? 'Hired' : 'Own'}</td>` : ''}
        <td>${isConsumption ? Math.round(item.consumption) : Math.round(item.excess)}L</td>
        <td>${item.project}</td>
      </tr>`).join('');

    const headCols = isConsumption
      ? '<th>Serial No</th><th>Vehicle Name</th><th>Vehicle Category</th><th>Ownership</th><th>Consumption (L)</th><th>Project</th>'
      : '<th>Serial No</th><th>Vehicle Name</th><th>Vehicle Category</th><th>Excess (L)</th><th>Project</th>';

    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <title>Fuel ${isConsumption ? 'Consumption' : 'Excess'} Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #4f46e5; text-align: center; }
          .header-info { background: #f3f4f6; padding: 15px; border-radius: 8px; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #4f46e5; color: white; }
          tr:nth-child(even) { background-color: #f9f9f9; }
        </style>
      </head>
      <body>
        <h1>Fuel ${isConsumption ? 'Consumption' : 'Excess'} Report</h1>
        <div class="header-info">
          <p><strong>Report Generated:</strong> ${new Date().toLocaleString()}</p>
          <p><strong>Date Range:</strong> ${formatDate(currentDateRange.from)} to ${formatDate(currentDateRange.to)}</p>
          <p><strong>Records:</strong> ${data.length}</p>
        </div>
        <table>
          <thead>
            <tr>${headCols}</tr>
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
      const isConsumption = tableTab === 'consumption';
      const headerRow = isConsumption
        ? ['Serial No', 'Vehicle Name', 'Vehicle Category', 'Ownership', 'Consumption (L)', 'Project']
        : ['Serial No', 'Vehicle Name', 'Vehicle Category', 'Excess (L)', 'Project'];

      const sheetRows = [
        ['Fuel ' + (isConsumption ? 'Consumption' : 'Excess') + ' Report'],
        ['Report Generated:', new Date().toLocaleString()],
        ['Date Range:', `${formatDate(currentDateRange.from)} to ${formatDate(currentDateRange.to)}`],
        ['Records:', data.length],
        [],
        headerRow,
        ...data.map((item, idx) => isConsumption
          ? [idx + 1, item.name, item.type, item.ownership === 'hired' ? 'Hired' : 'Own', Math.round(item.consumption), item.project]
          : [idx + 1, item.name, item.type, Math.round(item.excess), item.project]
        )
      ];

      const ws = XLSX.utils.aoa_to_sheet(sheetRows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Report');
      XLSX.writeFile(wb, filename);
    } catch (err) {
      console.error('XLS export error:', err);
      alert('XLS export failed. Please install: npm install xlsx');
    }
  };

  const handleExport = async () => {
    const data = exportRows;
    if (!data || data.length === 0) {
      alert('No data available to export.');
      return;
    }
    setIsExporting(true);
    try {
      const timestamp = new Date().toISOString().split('T');
      const kind = tableTab === 'consumption' ? 'consumption' : 'excess';
      let filename;
      if (selectedExportFormat === 'csv') {
        filename = `fuel-${kind}-${timestamp}.csv`;
        exportToCSV(data, filename);
      } else if (selectedExportFormat === 'html') {
        filename = `fuel-${kind}-${timestamp}.html`;
        exportToHTML(data, filename);
      } else if (selectedExportFormat === 'xls') {
        filename = `fuel-${kind}-${timestamp}.xlsx`;
        await exportToXLS(data, filename);
      } else {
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

useEffect(() => {
  const fetchVehicleData = async () => {
    setVehicleLoading(true);
    try {
      // Make sure to use the correct date format for your API
      const fromDateFormatted = toDDMMYYYY(new Date(effectiveFrom));
      const toDateFormatted = toDDMMYYYY(new Date(effectiveTo));
      
      const data = await getOwnedHiredCounts(fromDateFormatted, toDateFormatted);
      setVehicleData(data);
    } catch (error) {
      console.error("Error fetching vehicle data:", error);
    } finally {
      setVehicleLoading(false);
    }
  };
  
  fetchVehicleData();
}, [effectiveFrom, effectiveTo]); 

const toDDMMYYYY = (date) => {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

  /* ---------------- ui helpers ---------------- */
  const getTrendColor = (t) => (t === 'up' ? 'text-red-600' : t === 'down' ? 'text-green-800' : 'text-gray-600');
  const getTrendIcon = (t) => (t === 'up' ? <TrendingUp className="w-4 h-4" /> : t === 'down' ? <TrendingDown className="w-4 h-4" /> : <Activity className="w-4 h-4" />);
  const exportDisabled = !(viewTab === 'equipment' && (tableTab === 'consumption' ? fullVehicleRows.length : fullExcessRows.length));

  const handleBarClick = (ownershipType, data) => {
    if (data && data.type) {
      // setVehicleTypeFilter(data.type);
      setSelectedConsumptionType(data.type);
      setSelectedOwnershipType(ownershipType);
      setConsumptionChartMode('detail');
      setViewTab('equipment');
      setTableTab('consumption');
    }
  };

  const resolveVehicleTypeValue = (name) => {
    if (!name) return 'all';
    const match = vehicleTypes.find(t => String(t).toUpperCase() === String(name).toUpperCase());
    return match || name; // fall back if not found in dropdown options
  };

  const handlePieSliceClick = (slice) => {
    if (slice && slice.name) {
      const resolved = resolveVehicleTypeValue(slice.name);
      setVehicleTypeFilter(resolved);          // dropdown now updates correctly
      setSelectedExcessTypePie(resolved);      // keep cards/charts in sync
      setExcessPieMode('detail');
      setViewTab('equipment');
      setTableTab('excess');
      setRecordsPerPage(10);
      setSortBy('excess');
    }
  };

  const totalRecordsCount = useMemo(() => {
    return (fullVehicleRows.length || 0) + (fullExcessRows.length || 0);
  }, [fullVehicleRows, fullExcessRows]);


  useEffect(() => {
  const totalPages = Math.max(1, Math.ceil(fullVehicleRows.length / recordsPerPage));
  if (pageConsumption > totalPages) setPageConsumption(totalPages);
  if (pageConsumption < 1) setPageConsumption(1);
}, [fullVehicleRows.length, recordsPerPage]); // clamp for consumption table

useEffect(() => {
  const totalPages = Math.max(1, Math.ceil(fullExcessRows.length / recordsPerPage));
  if (pageExcess > totalPages) setPageExcess(totalPages);
  if (pageExcess < 1) setPageExcess(1);
}, [fullExcessRows.length, recordsPerPage]); // clamp for excess table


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

        {/* Range selector */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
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
          {dateRange === 'custom' && (
            <button
              onClick={() => setShowCustomCalendar((s) => !s)}
              className="w-full sm:w-auto px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
            >
              {showCustomCalendar ? 'Hide calendar' : (isDateFilterApplied ? 'Edit dates' : 'Pick dates')}
            </button>
          )}
        </div>
      </div>

      {/* Global Filter Tabs — single pill (Both | Own | Hire) */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setSelectedFilter('both')}
            className={`px-3 sm:px-6 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedFilter === 'both' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Both
          </button>
          <button
            onClick={() => setSelectedFilter('own')}
            className={`px-3 sm:px-6 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedFilter === 'own' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Own
          </button>
          <button
            onClick={() => setSelectedFilter('hired')}
            className={`px-3 sm:px-6 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedFilter === 'hired' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Hire
          </button>
        </div>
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
                max={yesterdayIso}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
              <input
                type="date"
                value={customToDate}
                onChange={(e) => handleDateRangeChange('to', e.target.value)}
                max={yesterdayIso}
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
                  new Date(customFromDate) > new Date(customToDate) ||
                  new Date(customToDate) > new Date(yesterdayIso) // NEW: disallow future/today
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
              <div className="flex items-center text-sm text-green-800 font-medium">
                <div className="w-2 h-2 bg-[#059669] rounded-full mr-2"></div>
                Filter Applied
              </div>
            )}
          </div>
        </div>
      )}

      {/* Current Date Range Display */}
      <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-center justify-between text-sm">
          <span className="text-blue-700 font-medium">
            📅 Current Range: {effectiveFrom} to {effectiveTo}
          </span>
          <span className="text-blue-600">Total Records: {totalRecordsCount}</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {/* Total Consumption */}
       <div className="bg-gradient-to-br from-sky-50 to-indigo-50 rounded-xl p-4 sm:p-6 border border-sky-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
  <div className="flex items-center justify-between">
    <div className="flex-1">
      <p className="text-sm font-medium text-sky-600 mb-2">Total Vehicles</p>
      {vehicleLoading || apiLoading ? (
        <div className="py-2"><span className="text-sm text-sky-700">Fetching latest...</span></div>
      ) : (
        <>
          {selectedFilter === 'both' ? (
            <>
              <p className="text-2xl sm:text-3xl font-bold text-sky-900">
                {Number(vehicleData?.totalVehicle || 0).toLocaleString()}
              </p>
              <div className="text-xs text-sky-600 mt-2 space-y-1">
                <div className="flex items-center justify-between">
                  <span>Owned: {Number(vehicleData?.ownedDistinct || 0).toLocaleString()}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Hired: {Number(vehicleData?.hiredDistinct || 0).toLocaleString()}</span>
                </div>
              </div>
            </>
          ) : (
            <>
              <p className="text-2xl sm:text-3xl font-bold text-sky-900">
                {selectedFilter === 'own' 
                  ? Number(vehicleData?.ownedDistinct || 0).toLocaleString()
                  : Number(vehicleData?.hiredDistinct || 0).toLocaleString()
                }
              </p>
              <p className="text-xs text-sky-600 mt-2 flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" />
                {selectedFilter === 'own' ? '+6.2%' : '+3.8%'} from last week
              </p>
            </>
          )}
        </>
      )}
    </div>
    <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-sky-500 to-sky-600 rounded-xl flex items-center justify-center shadow-lg ml-3">
      <Truck className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
    </div>
  </div>
</div>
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

        {/* Active Vehicles — OWN only per requirement */}
        <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-4 sm:p-6 border border-orange-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-orange-600 mb-2">Active Vehicles</p>
              {activeVehLoading ? (
                <div className="py-2"><span className="text-sm text-orange-700">Fetching latest...</span></div>
              ) : (
                <>
                  {selectedFilter === 'both' || selectedFilter === 'own' ? (
                    <>
                      <p className="text-2xl sm:text-3xl font-bold text-orange-900">{Number(activeCardDisplay.total || 0).toLocaleString()}</p>
                      <div className="text-xs text-orange-600 mt-2 space-y-1">
                        <div className="flex items-center justify-between"><span>Own: {Number(activeCardDisplay.own || 0).toLocaleString()}</span></div>
                        <div className="flex items-center justify-between"><span>Hired: 0</span></div>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-2xl sm:text-3xl font-bold text-orange-900">0</p>
                      <p className="text-xs text-orange-600 mt-2">Currently monitored</p>
                    </>
                  )}
                </>
              )}
              {activeVehError && <div className="mt-2 text-xs text-red-600">{activeVehError}</div>}
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg ml-3">
              <Activity className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Vehicle Types by Consumption (top chart) */}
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
                <BarChart data={vehicleTypesBarData} margin={{ top: 32, right: 24, bottom: 80, left: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="type" fontSize={14} angle={-45} textAnchor="end" height={100} />
                  <YAxis
                    allowDecimals={false}
                    tickFormatter={(v) => Math.round(v)}
                    label={{ value: 'Consumption (L)', angle: -90, position: 'insideLeft', dy: 50 }}
                    fontSize={14}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="bottom" align="center" height={32} iconType="square" wrapperStyle={{ paddingTop: 70 }} />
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
              <BarChart data={getVehicleTypeConsumptionDetails} margin={{ top: 32, right: 24, bottom: 120, left: 16 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" fontSize={12} angle={-45} textAnchor="end" height={120} interval={0} />
                <YAxis
                  allowDecimals={false}
                  tickFormatter={(v) => Math.round(v)}
                  label={{ value: 'Consumption (L)', angle: -90, position: 'insideLeft' }}
                  fontSize={12}
                />
                <Tooltip content={<CustomConsumptionDetailTooltip />} />
                <Bar dataKey="consumption" fill={selectedOwnershipType === 'hired' ? '#06b6d4' : '#8b5cf6'} radius={[4, 4, 0, 0]} name="Consumption">
                  <LabelList dataKey="consumption" content={<BarSmartLabel />} />
                </Bar>
              </BarChart>
            )}
          </ResponsiveContainer>
        )}

        {vehError && <div className="mt-3 text-xs text-red-600">{vehError}. Showing “Data not available” if no records found.</div>}
      </div>

      {/* Excess Fuel Pie (toggles to bar) */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
            {excessPieMode === 'pie' ? 'Excess Fuel by Vehicle Type' : `Top 10 Excess — ${selectedExcessTypePie}`}
          </h3>
          {excessPieMode === 'detail' && (
            <button
              onClick={() => { setExcessPieMode('pie'); setSelectedExcessTypePie(null); }}
              className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Back to Pie
            </button>
          )}
        </div>

        {excessPieMode === 'pie' ? (
          excessLoading ? (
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
          )
        ) : (
          excessAllLoading ? (
            <LoadingSpinner label="Loading top vehicles by excess..." />
          ) : (
            <ResponsiveContainer width="100%" height={500}>
              {top10ExcessForPieType.length === 0 ? (
                <div className="w-full h-full flex items-center justify-center">
                  <p className="text-sm text-gray-500">Data not available</p>
                </div>
              ) : (
                <BarChart data={top10ExcessForPieType} margin={{ top: 32, right: 24, bottom: 120, left: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" fontSize={12} angle={-45} textAnchor="end" height={120} interval={0} />
                  <YAxis
                    allowDecimals={false}
                    tickFormatter={(v) => Math.round(v)}
                    label={{ value: 'Excess (L)', angle: -90, position: 'insideLeft' }}
                    fontSize={12}
                  />
                  <Tooltip content={<CustomExcessDetailTooltip />} />
                  <Bar dataKey="excess" fill="#ef4444" radius={[4, 4, 0, 0]} name="Excess Fuel">
                    <LabelList dataKey="excess" content={<BarSmartLabel />} />
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>
          )
        )}
        {excessError && excessPieMode === 'pie' && <div className="mt-3 text-xs text-red-600">{excessError}. Showing “Data not available” if no records found.</div>}
        {excessAllError && excessPieMode === 'detail' && <div className="mt-3 text-xs text-red-600">{excessAllError}. Showing “Data not available” if no records found.</div>}
      </div>

      {/* View selectors + data tabs + search (Consumption/Excess beside Equipment/Group/Project) */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 space-y-4 sm:space-y-0">
        {/* Left cluster: view tabs + table tabs + search */}
        <div className="flex items-center flex-wrap gap-2">
          {/* View tabs */}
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

          {/* Table tabs (moved beside view tabs) */}
          <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setTableTab('consumption')}
              className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${tableTab === 'consumption' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
            >
              Consumption
            </button>
            <button
              onClick={() => { setTableTab('excess'); setSortBy('excess'); }}
              className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${tableTab === 'excess' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'}`}
            >
              Excess
            </button>
          </div>

          {/* NEW: Search by vehicle number/name */}
          {(viewTab === 'equipment' && (tableTab === 'consumption' || tableTab === 'excess')) && (
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search vehicle number"
                className="w-56 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          )}
        </div>

        {/* Right controls: page size, vehicle type, export */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
          {viewTab === 'equipment' && (tableTab === 'consumption' || tableTab === 'excess') && (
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
            onClick={() => setShowExportModal(true)}
            disabled={exportDisabled}
            className="w-full sm:w-auto flex items-center justify-center space-x-2 px-4 py-2 bg-[#059669] hover:bg-green-800 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" />
            <span className="text-sm font-medium">Export {(viewTab === 'equipment' && tableTab === 'consumption') ? `(${Math.min(fullVehicleRows.length, 1000)})` : `(${Math.min(fullExcessRows.length, 1000)})`}</span>
          </button>
        </div>
      </div>

      {/* EQUIPMENT + CONSUMPTION -> TABLE (with pagination) */}
      {viewTab === 'equipment' && tableTab === 'consumption' && (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden mb-8" ref={equipmentSectionRef}>
          {vehLoading ? (
            <LoadingSpinner label="Loading vehicle-wise consumption..." />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Equipment Details
                      </th>
                      <th
                        className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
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
                      <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Ownership
                      </th>
                      <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Project
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {vehicleRowsPaged.map((equipment, index) => (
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

                          <td className="px-3 sm:px-6 py-4 text-center">
                            <span className="text-sm font-semibold text-gray-900 mr-2">{Math.round(equipment.consumption)}</span> 
                            <span className="text-xs text-gray-500">{equipment.unit}</span>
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
                      ))}
                      {vehicleRowsPaged.length === 0 && !vehLoading && (
                        <tr>
                          <td colSpan={4} className="px-6 py-10 text-center text-sm text-gray-500">Nil</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination controls */}
                {/* <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                  <div className="text-xs text-gray-600">
                    Showing {(vehicleRowsPaged.length && (pageConsumption - 1) * recordsPerPage + 1) || 0}
                    {'–'}
                    {Math.min(pageConsumption * recordsPerPage, fullVehicleRows.length)} of {fullVehicleRows.length}
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => setPageConsumption(p => Math.max(1, p - 1))}
                      disabled={pageConsumption === 1}
                      className="px-3 py-1.5 text-sm rounded-md border disabled:opacity-50 bg-white hover:bg-gray-50"
                    >
                      Prev
                    </button>
                    <span className="text-sm text-gray-700">
                      Page {pageConsumption} of {totalConsumptionPages}
                    </span>
                    <button
                      onClick={() => setPageConsumption(p => Math.min(totalConsumptionPages, p + 1))}
                      disabled={pageConsumption >= totalConsumptionPages}
                      className="px-3 py-1.5 text-sm rounded-md border disabled:opacity-50 bg-white hover:bg-gray-50"
                    >
                      Next
                    </button>
                  </div>
                </div> */}


  <Pagination
  currentPage={pageExcess}
  pageSize={recordsPerPage}
  totalItems={fullExcessRows.length}
  onPageChange={setPageExcess}
  itemName="vehicles"
/>
              </>
            )}
          </div>
      )}

      {/* EQUIPMENT + EXCESS -> TABLE (with pagination) */}
      {viewTab === 'equipment' && tableTab === 'excess' && (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden mb-8">
          {excessAllLoading ? (
            <LoadingSpinner label="Loading vehicle-wise excess..." />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Equipment Details
                      </th>
                      <th
                        className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => {
                          if (sortBy === 'excess') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                          else { setSortBy('excess'); setSortOrder('desc'); }
                        }}
                      >
                        <div className="flex items-center justify-end space-x-1">
                          <span>Excess</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </div>
                      </th>
                      <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Project
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {excessRowsPaged.map((equipment, index) => (
                      <tr key={index} className="hover:bg-gray-50 transition-colors duration-150">
                        <td className="px-3 sm:px-6 py-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-red-100 to-orange-100 rounded-lg flex items-center justify-center">
                              <span className="text-sm">⚠️</span>
                            </div>
                            <div>
                              <div className="text-sm font-semibold text-gray-900">{equipment.name}</div>
                              <div className="text-xs text-gray-500">{equipment.type}</div>
                            </div>
                          </div>
                        </td>

                        <td className="px-3 sm:px-6 py-4 text-center">
                          <div className="text-sm font-semibold text-gray-900">{Math.round(equipment.excess)}</div>
                          <div className="text-xs text-gray-500">{equipment.unit}</div>
                        </td>

                        <td className="px-3 sm:px-6 py-4 text-center">
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            {equipment.project}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {excessRowsPaged.length === 0 && !excessAllLoading && (
                      <tr>
                        <td colSpan={3} className="px-6 py-10 text-center text-sm text-gray-500">Nil</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination controls */}
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                <div className="text-xs text-gray-600">
                  Showing {(excessRowsPaged.length && (pageExcess - 1) * recordsPerPage + 1) || 0}
                  {'–'}
                  {Math.min(pageExcess * recordsPerPage, fullExcessRows.length)} of {fullExcessRows.length}
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setPageExcess(p => Math.max(1, p - 1))}
                    disabled={pageExcess === 1}
                    className="px-3 py-1.5 text-sm rounded-md border disabled:opacity-50 bg-white hover:bg-gray-50"
                  >
                    Prev
                  </button>
                  <span className="text-sm text-gray-700">
                    Page {pageExcess} of {totalExcessPages}
                  </span>
                  <button
                    onClick={() => setPageExcess(p => Math.min(totalExcessPages, p + 1))}
                    disabled={pageExcess >= totalExcessPages}
                    className="px-3 py-1.5 text-sm rounded-md border disabled:opacity-50 bg-white hover:bg-gray-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
          {excessAllError && <div className="mt-3 text-xs text-red-600 px-6 pb-4">{excessAllError}. Showing “Nil” if no records found.</div>}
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
                      {(() => {
                        const ownCount = FIXED_OWN_VEHICLES_BY_TYPE[group.group] ?? 0;
                        return (
                          <>
                            <div className="flex items-center justify-between text-sm">
                              <div className="flex items-center space-x-2">
                                <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                                <span className="text-gray-700">Own: {ownCount}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <div className="w-3 h-3 bg-cyan-300 rounded-full"></div>
                                <span className="text-gray-700">Hired: 0</span>
                              </div>
                            </div>
                            <div className="mt-3">
                              <div className="flex w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                                <div className="bg-purple-500 h-2 transition-all duration-300" style={{ width: `${ownCount ? 100 : 0}%` }}></div>
                                <div className="bg-cyan-300 h-2 transition-all duration-300" style={{ width: `0%` }}></div>
                              </div>
                            </div>
                          </>
                        );
                      })()}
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
          {filteredGroupWiseExcess.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-lg p-8 sm:p-12 text-center mb-8">
              <div className="text-gray-400 mb-4">
                <Filter className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 opacity-50" />
              </div>
              <h3 className="text-lg font-semibold text-gray-500 mb-2">No Groups Found</h3>
              <p className="text-gray-400">No groups match the selected filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
              {filteredGroupWiseExcess.map((group, index) => (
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
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* PROJECT + CONSUMPTION (cards) */}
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

      {/* PROJECT + EXCESS (cards) */}
      {viewTab === 'project' && tableTab === 'excess' && (
        <div className="grid grid-cols-1 gap-4 sm:gap-6 mb-8">
          {projectWiseExcess.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-lg p-8 sm:p-12 text-center mb-8">
              <div className="text-gray-400 mb-4"><Filter className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 opacity-50" /></div>
              <h3 className="text-lg font-semibold text-gray-500 mb-2">No Project Excess Data</h3>
              <p className="text-gray-400">No project excess data available.</p>
            </div>
          ) : (
            projectWiseExcess.map((project, index) => {
              const pct = project.unitsAll ? (project.unitsExcess / project.unitsAll) * 100 : 100;
              return (
                <div key={index} className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 sm:p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-red-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                        <span className="text-sm sm:text-lg text-white">🏗️</span>
                      </div>
                      <div>
                        <h3 className="text-base sm:text-lg font-bold text-gray-900">{project.project}</h3>
                        <p className="text-xs sm:text-sm text-gray-600">{project.unitsExcess} units with excess</p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-purple-50 rounded-lg p-3 sm:p-4 border border-purple-100">
                      <p className="text-xs font-medium text-purple-600 mb-2">Total Excess</p>
                      <p className="text-xl sm:text-2xl font-bold text-purple-900">{Number(project.totalExcess || 0).toLocaleString()}L</p>
                    </div>

                    <div className="bg-gray-50 rounded-lg p-3 sm:p-4 border border-gray-100">
                      <p className="text-xs font-medium text-gray-600 mb-2">Vehicles with Excess vs All Vehicles</p>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-700">With Excess</span>
                        <span className="font-semibold text-purple-900">{project.unitsExcess}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-700">All Vehicles</span>
                        <span className="font-semibold text-gray-900">{project.unitsAll}</span>
                      </div>
                      <div className="mt-3">
                        <div className="flex w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                          <div className="bg-purple-500 h-2 transition-all duration-300" style={{ width: `${Math.min(100, Math.max(0, pct))}%` }}></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100">
                    <button className="text-xs text-purple-600 hover:text-purple-800 font-medium">View Equipment Details</button>
                    <button className="text-xs text-gray-600 hover:text-gray-800 font-medium">Export Project Report</button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* EXPORT MODAL */}
      <div className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 ${showExportModal ? 'block' : 'hidden'}`}>
        <div className="bg-white rounded-lg p-6 w-96 max-w-md mx_4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Data</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Export Format:
              </label>
              <div className="space-y-2">
                {[{ value: 'csv', label: 'CSV (Excel Compatible)', icon: '📊' }, { value: 'xls', label: 'Excel (.xlsx)', icon: '📈' }, { value: 'html', label: 'HTML Report', icon: '🌐' }].map(format => (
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
                <strong>Records to export:</strong> {exportRows.length} {tableTab === 'consumption' ? 'consumption rows' : 'excess rows'}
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
              className="flex-1 px-4 py-2 bg-[#059669] hover:bg-green-800 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm font-medium flex items-center justify-center space-x-2"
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
    </div>
  );
};

// 1. Overview bar tooltip - Vehicle Types by Consumption
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;
  
  // Debug: Log the actual payload structure
  // console.log('Overview Tooltip - Label:', label, 'Payload:', payload);
  
  return (
    <div className="bg-white p-3 sm:p-4 border border-gray-300 rounded-lg shadow-lg">
      <p className="text-sm font-semibold text-gray-900">{`Vehicle Type: ${label || 'Unknown'}`}</p>
      {payload.map((entry, i) => {
        // Try multiple access patterns for the value
        const value = entry.value ?? entry.payload?.own ?? entry.payload?.hired ?? 0;
        const name = entry.dataKey || entry.name || `Series ${i + 1}`;
        return (
          <p key={i} style={{ color: entry.color }} className="text-sm">
            {`${name}: ${Math.round(Number(value))}L`}
          </p>
        );
      })}
      <p className="text-xs text-gray-500 mt-2">Click a bar to view top vehicles</p>
    </div>
  );
};

// 2. Consumption detail tooltip - TIPPER Own - Top 10 Consumption Details  
const CustomConsumptionDetailTooltip = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;

  // Debug: Log the actual payload structure
  // console.log('Consumption Detail - Label:', label, 'Payload:', payload);
  
  const entry = payload[0];
  const data = entry.payload || {};
  
  // Try multiple access patterns
  const name = label || data.name || data.assetId || entry.name || 'Unknown Vehicle';
  const consumption = entry.value ?? data.consumption ?? 0;
  const assetId = data.assetId || data.name || '';
  const ownership = data.ownership === 'hired' ? 'Hired' : 'Own';

  return (
    <div className="bg-white p-3 sm:p-4 border border-gray-300 rounded-lg shadow-lg">
      <p className="text-sm font-semibold text-gray-900">{name}</p>
      {assetId && <p className="text-xs text-gray-500 mb-2">{assetId}</p>}
      <p className="text-sm text-purple-600">{`Consumption: ${Math.round(Number(consumption))}L`}</p>
      <p className="text-xs text-gray-500 mt-1">{`${ownership} Equipment`}</p>
    </div>
  );
};

// 3. Excess detail tooltip - Top 10 Excess — <Type>
const CustomExcessDetailTooltip = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;

  // Debug: Log the actual payload structure  
  // console.log('Excess Detail - Label:', label, 'Payload:', payload);
  
  const entry = payload[0];
  const data = entry.payload || {};
  
  // Try multiple access patterns for excess data
  const name = label || data.name || data.assetId || entry.name || 'Unknown Vehicle';
  const excess = entry.value ?? data.excess ?? data.excessConsumption ?? 0;
  const assetId = data.assetId || data.name || '';

  return (
    <div className="bg-white p-3 sm:p-4 border border-gray-300 rounded-lg shadow-lg">
      <p className="text-sm font-semibold text-gray-900">{name}</p>
      {assetId && <p className="text-xs text-gray-500 mb-2">{assetId}</p>}
      <p className="text-sm text-red-600">{`Excess Fuel: ${Math.round(Number(excess))}L`}</p>
    </div>
  );
};

// 4. Pie tooltip - Excess Fuel by Vehicle Type
const CustomPieTooltip = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) return null;

  // Debug: Log the actual payload structure
  // console.log('Pie Tooltip - Label:', label, 'Payload:', payload);
  
  const entry = payload[0];
  
  // For pie charts, try these access patterns
  const name = entry.name || entry.payload?.name || label || 'Unknown Type';
  const value = entry.value ?? entry.payload?.value ?? 0;

  return (
    <div className="bg-white p-3 sm:p-4 border border-gray-300 rounded-lg shadow-lg">
      <p className="text-sm font-semibold text-gray-900">{name}</p>
      <p className="text-sm text-red-600">{`Excess Fuel: ${Math.round(Number(value))}L`}</p>
    </div>
  );
};




export default Consumption;