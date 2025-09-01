import React, { useState, useMemo, useRef, useEffect } from 'react';
import { DollarSign, FileText, TrendingUp, BarChart3, Activity, Download, Filter, ArrowUpDown, AlertTriangle } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart as RechartsPieChart, Cell, Pie, LabelList
} from 'recharts';

import LoadingSpinner from '../LoadingSpinner/LoadingSpinner'; // Assuming this exists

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
  const labelText = `${titleCase(name)} ₹${Math.round(v)}`;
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
        <span className="text-gray-400">— ₹{Math.round(Number(entry?.payload?.value || 0))}</span>
      </li>
    ))}
  </ul>
);

const fmtNum = (n, digits = 2) => {
  const v = Number(n);
  if (!Number.isFinite(v)) return 'Nil';
  return v.toFixed(digits);
};

/* --------- Dummy Data --------- */
// Dummy hire charges data (equipment-wise)
const dummyHireCharges = [
  { equipmentId: 'EQ001', equipmentName: 'Excavator 1', group: 'Excavators', project: 'Project A', bu: 'BU1', vertical: 'Construction', charges: 150000, production: 5000, ownership: 'hired' },
  { equipmentId: 'EQ002', equipmentName: 'Bulldozer 1', group: 'Bulldozers', project: 'Project B', bu: 'BU2', vertical: 'Mining', charges: 120000, production: 4000, ownership: 'hired' },
  { equipmentId: 'EQ003', equipmentName: 'Crane 1', group: 'Cranes', project: 'Project A', bu: 'BU1', vertical: 'Construction', charges: 200000, production: 6000, ownership: 'hired' },
  // Add more dummy entries as needed (up to 50 for demo)
];

// Dummy debits data
const dummyDebits = [
  { equipmentId: 'EQ001', reason: 'Excess Fuel', amount: 5000, group: 'Excavators', project: 'Project A' },
  { equipmentId: 'EQ002', reason: 'Breakdown', amount: 8000, group: 'Bulldozers', project: 'Project B' },
  // More entries
];

// Dummy billing reports (log sheets, summaries)
const dummyBillingReports = [
  { billId: 'BILL001', equipmentId: 'EQ001', date: '2025-08-15', logSummary: 'Daily log for Excavator', amount: 15000, status: 'Approved' },
  // More
];

// Group-wise aggregated dummy data
const dummyGroupHireCharges = [
  { group: 'Excavators', totalCharges: 300000, totalProduction: 10000, count: 2 },
  { group: 'Bulldozers', totalCharges: 240000, totalProduction: 8000, count: 2 },
];

// Project-wise
const dummyProjectHireCharges = [
  { project: 'Project A', totalCharges: 350000, totalProduction: 11000 },
  { project: 'Project B', totalCharges: 120000, totalProduction: 4000 },
];

const BillingReports = () => {
  /* -------- global filters -------- */
  const [dateRange, setDateRange] = useState('past7days'); // 'past7days' | 'past30days' | 'past90days' | 'custom'
  const [showCustomCalendar, setShowCustomCalendar] = useState(false);
  const [customFromDate, setCustomFromDate] = useState('');
  const [customToDate, setCustomToDate] = useState('');
  const [isDateFilterApplied, setIsDateFilterApplied] = useState(false);

  // NEW: search by equipment ID/name
  const [searchQuery, setSearchQuery] = useState('');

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

  // View tabs: equipment | group | project | bu | vertical
  const [viewTab, setViewTab] = useState('equipment');

  // Data tabs: hireCharges | debits | billing | chargesVsProduction
  const [tableTab, setTableTab] = useState('hireCharges');

  // Chart interactions for hire charges
  const [hireChartMode, setHireChartMode] = useState('overview'); // overview | detail
  const [selectedHireGroup, setSelectedHireGroup] = useState(null);

  // Pie for debits
  const [debitPieMode, setDebitPieMode] = useState('pie'); // pie | detail
  const [selectedDebitGroup, setSelectedDebitGroup] = useState(null);

  const [groupFilter, setGroupFilter] = useState('all');

  // Table + pagination
  const [sortBy, setSortBy] = useState('charges');
  const [sortOrder, setSortOrder] = useState('desc');
  const [recordsPerPage, setRecordsPerPage] = useState(10);
  const [page, setPage] = useState(1);

  // EXPORT state
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedExportFormat, setSelectedExportFormat] = useState('csv');
  const [isExporting, setIsExporting] = useState(false);

  const equipmentSectionRef = useRef(null);

  /* -------- Use dummy data instead of API -------- */
  const [hireData, setHireData] = useState(dummyHireCharges);
  const [debitData, setDebitData] = useState(dummyDebits);
  const [billingData, setBillingData] = useState(dummyBillingReports);

  // Simulate loading (for demo)
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    setTimeout(() => setLoading(false), 1000); // Fake load
  }, [effectiveFrom, effectiveTo]);

  /* -------- Summary totals -------- */
  const totals = useMemo(() => {
    const totalCharges = hireData.reduce((s, x) => s + x.charges, 0);
    const totalDebits = debitData.reduce((s, x) => s + x.amount, 0);
    const totalBills = billingData.length;
    return { totalCharges, totalDebits, totalBills };
  }, [hireData, debitData, billingData]);

  /* -------- Group bar data for hire charges -------- */
  const groupBarData = useMemo(() => {
    const map = new Map();
    hireData.forEach(r => {
      const group = r.group || 'Unknown';
      if (!map.has(group)) map.set(group, { group, charges: 0 });
      map.get(group).charges += r.charges;
    });
    return Array.from(map.values()).sort((a, b) => b.charges - a.charges);
  }, [hireData]);

  /* -------- Detail for selected group (hire charges) -------- */
  const groupDetails = useMemo(() => {
    if (!selectedHireGroup || hireChartMode !== 'detail') return [];
    return hireData
      .filter(r => r.group === selectedHireGroup)
      .map(r => ({ name: r.equipmentName, charges: r.charges }))
      .sort((a, b) => b.charges - a.charges)
      .slice(0, 10);
  }, [selectedHireGroup, hireChartMode, hireData]);

  /* -------- Pie data for debits by reason/group -------- */
  const debitPieData = useMemo(() => {
    const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#8b5cf6'];
    const map = new Map();
    debitData.forEach(r => {
      const reason = r.reason || 'Unknown';
      if (!map.has(reason)) map.set(reason, { name: reason, value: 0, color: colors[map.size % colors.length] });
      map.get(reason).value += r.amount;
    });
    return Array.from(map.values());
  }, [debitData]);

  /* -------- Top 10 debits for selected reason -------- */
  const topDebitsForReason = useMemo(() => {
    if (debitPieMode !== 'detail' || !selectedDebitGroup) return [];
    return debitData
      .filter(r => r.reason === selectedDebitGroup)
      .map(r => ({ name: r.equipmentId, debit: r.amount }))
      .sort((a, b) => b.debit - a.debit)
      .slice(0, 10);
  }, [debitPieMode, selectedDebitGroup, debitData]);

  /* -------- Full table rows based on tab -------- */
  const fullRows = useMemo(() => {
    let rows = [];
    if (tableTab === 'hireCharges') {
      rows = hireData.map(r => ({ ...r, id: r.equipmentId }));
    } else if (tableTab === 'debits') {
      rows = debitData.map(r => ({ ...r, id: r.equipmentId }));
    } else if (tableTab === 'billing') {
      rows = billingData.map(r => ({ ...r, id: r.billId }));
    } else if (tableTab === 'chargesVsProduction') {
      rows = hireData.map(r => ({ ...r, id: r.equipmentId, ratio: r.production ? r.charges / r.production : 0 }));
    }
    if (groupFilter !== 'all') {
      rows = rows.filter(r => r.group === groupFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      rows = rows.filter(r => r.equipmentName?.toLowerCase().includes(q) || r.equipmentId?.toLowerCase().includes(q));
    }
    rows.sort((a, b) => {
      const key = tableTab === 'debits' ? 'amount' : tableTab === 'chargesVsProduction' ? 'ratio' : 'charges';
      const av = a[key], bv = b[key];
      return sortOrder === 'asc' ? av - bv : bv - av;
    });
    return rows;
  }, [tableTab, groupFilter, searchQuery, sortOrder, hireData, debitData, billingData]);

  const totalPages = Math.max(1, Math.ceil(fullRows.length / recordsPerPage));
  const pagedRows = useMemo(() => {
    const start = (page - 1) * recordsPerPage;
    return fullRows.slice(start, start + recordsPerPage);
  }, [fullRows, page, recordsPerPage]);

  useEffect(() => { setPage(1); }, [recordsPerPage, groupFilter, sortBy, sortOrder, tableTab, searchQuery]);

  /* -------- Dropdown groups -------- */
  const groups = useMemo(() => {
    const set = new Set(hireData.map(r => r.group));
    return Array.from(set);
  }, [hireData]);

  /* -------- Group-wise cards for hire charges -------- */
  const groupWiseCards = useMemo(() => dummyGroupHireCharges, []);

  /* -------- Project-wise for charges vs production -------- */
  const projectWise = useMemo(() => dummyProjectHireCharges, []);

  /* ---------------- EXPORT helpers ---------------- */
  // Similar to reference, adapted for billing data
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

  const exportRows = useMemo(() => fullRows, [fullRows]);

  const exportToCSV = (data, filename) => {
    // Adapt headers based on tableTab
    let headers = [];
    if (tableTab === 'hireCharges') headers = ['Equipment ID', 'Name', 'Group', 'Project', 'Charges (₹)', 'Production'];
    else if (tableTab === 'debits') headers = ['Equipment ID', 'Reason', 'Amount (₹)', 'Group', 'Project'];
    // Add for others

    const csvData = data.map((item, idx) => {
      if (tableTab === 'hireCharges') return [item.equipmentId, item.equipmentName, item.group, item.project, item.charges, item.production];
      // Adapt for others
      return [];
    });

    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    downloadFile(blob, filename);
  };

  // Similar for HTML and XLS (adapt from reference)

  const handleExport = async () => {
    // Similar logic as reference
  };

  /* ---------------- render ---------------- */
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Billing Reports</h2>
            <p className="text-sm text-gray-500">Monitor hire charges, debits, and billing for P&M</p>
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

      {/* Custom Date Range Picker */}
      {showCustomCalendar && dateRange === 'custom' && (
        // Similar to reference
        <div> {/* Implement as in reference */} </div>
      )}

      {/* Current Date Range Display */}
      <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <div className="flex items-center justify-between text-sm">
          <span className="text-blue-700 font-medium">
            📅 Current Range: {effectiveFrom} to {effectiveTo}
          </span>
          <span className="text-blue-600">Total Records: {fullRows.length}</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-4 sm:p-6 border border-purple-100 shadow-lg">
          <p className="text-sm font-medium text-purple-600 mb-2">Total Hire Charges</p>
          <p className="text-2xl sm:text-3xl font-bold text-purple-900">₹{totals.totalCharges.toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl p-4 sm:p-6 border border-red-100 shadow-lg">
          <p className="text-sm font-medium text-red-600 mb-2">Total Debits</p>
          <p className="text-2xl sm:text-3xl font-bold text-red-900">₹{totals.totalDebits.toLocaleString()}</p>
        </div>
        <div className="bg-gradient-to-br from-green-50 to-teal-50 rounded-xl p-4 sm:p-6 border border-green-100 shadow-lg">
          <p className="text-sm font-medium text-green-600 mb-2">Total Bills</p>
          <p className="text-2xl sm:text-3xl font-bold text-green-900">{totals.totalBills}</p>
        </div>
      </div>

      {/* Hire Charges Chart */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center mb-4">
          <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />
          Hire Charges by Group
        </h3>
        <ResponsiveContainer width="100%" height={500}>
          <BarChart data={groupBarData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="group" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="charges" fill="#8b5cf6" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Debits Pie */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center mb-4">
          <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
          Debits by Reason
        </h3>
        <ResponsiveContainer width="100%" height={500}>
          <RechartsPieChart>
            <Pie data={debitPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={150} fill="#8884d8">
              {debitPieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </RechartsPieChart>
        </ResponsiveContainer>
      </div>

      {/* View selectors + data tabs + search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 space-y-4 sm:space-y-0">
        <div className="flex items-center flex-wrap gap-2">
          {/* View tabs */}
          <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
            <button onClick={() => setViewTab('equipment')} className={`px-4 py-2 rounded-md text-sm font-medium ${viewTab === 'equipment' ? 'bg-white text-purple-600' : 'text-gray-600'}`}>Equipment</button>
            <button onClick={() => setViewTab('group')} className={`px-4 py-2 rounded-md text-sm font-medium ${viewTab === 'group' ? 'bg-white text-purple-600' : 'text-gray-600'}`}>Group</button>
            <button onClick={() => setViewTab('project')} className={`px-4 py-2 rounded-md text-sm font-medium ${viewTab === 'project' ? 'bg-white text-purple-600' : 'text-gray-600'}`}>Project</button>
          </div>

          {/* Data tabs */}
          <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
            <button onClick={() => setTableTab('hireCharges')} className={`px-4 py-2 rounded-md text-sm font-medium ${tableTab === 'hireCharges' ? 'bg-white text-purple-600' : 'text-gray-600'}`}>Hire Charges</button>
            <button onClick={() => setTableTab('debits')} className={`px-4 py-2 rounded-md text-sm font-medium ${tableTab === 'debits' ? 'bg-white text-purple-600' : 'text-gray-600'}`}>Debits</button>
            <button onClick={() => setTableTab('billing')} className={`px-4 py-2 rounded-md text-sm font-medium ${tableTab === 'billing' ? 'bg-white text-purple-600' : 'text-gray-600'}`}>Billing</button>
            <button onClick={() => setTableTab('chargesVsProduction')} className={`px-4 py-2 rounded-md text-sm font-medium ${tableTab === 'chargesVsProduction' ? 'bg-white text-purple-600' : 'text-gray-600'}`}>Charges vs Production</button>
          </div>

          {/* Search */}
          {viewTab === 'equipment' && (
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search equipment" className="px-3 py-2 border rounded-lg text-sm" />
          )}
        </div>

        {/* Right controls */}
        <div className="flex space-x-3">
          <select value={recordsPerPage} onChange={(e) => setRecordsPerPage(Number(e.target.value))} className="px-3 py-2 border rounded-lg text-sm">
            <option value={10}>10 Records</option>
            <option value={20}>20 Records</option>
          </select>
          <select value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)} className="px-3 py-2 border rounded-lg text-sm">
            <option value="all">All Groups</option>
            {groups.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
          <button onClick={() => setShowExportModal(true)} className="flex items-center px-4 py-2 bg-green-500 text-white rounded-lg">
            <Download className="w-4 h-4 mr-2" /> Export
          </button>
        </div>
      </div>

      {/* Table based on tabs */}
      <div className="bg-white border rounded-lg overflow-hidden mb-8">
        {loading ? (
          <LoadingSpinner label="Loading billing data..." />
        ) : (
          <table className="w-full">
            {/* Headers and rows adapted based on tableTab */}
            {/* Implement similar to reference table */}
          </table>
        )}
        {/* Pagination similar to reference */}
      </div>

      {/* Cards for group/project views */}
      {viewTab === 'group' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Render cards similar to reference */}
        </div>
      )}

      {/* Export Modal similar to reference */}

    </div>
  );
};

export default BillingReports;