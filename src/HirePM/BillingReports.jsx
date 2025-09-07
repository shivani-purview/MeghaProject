import React, { useState, useMemo, useRef, useEffect } from 'react';
import { DollarSign, FileText, TrendingUp, BarChart3, Activity, Download, Filter, ArrowUpDown, AlertTriangle, Clock, CheckCircle, XCircle } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart as RechartsPieChart, Cell, Pie, LabelList
} from 'recharts';

import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';

/* ---------------- helper fns ---------------- */
const titleCase = (s = '') =>
  String(s)
    .toLowerCase()
    .replace(/(^|[_\-\s])([a-z])/g, (_, p1, p2) => (p1 ? ' ' : '') + p2.toUpperCase());

const numOrNil = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

/* -------- date helpers -------- */
const formatDateForDisplay = (date) => date.toISOString().split('T')[0];

const getDateRange = (period) => {
  const end = new Date();
  end.setDate(end.getDate() - 1);
  const start = new Date(end);

  switch (period) {
    case 'past7days':
      start.setDate(end.getDate() - 6);
      break;
    case 'past30days':
      start.setDate(end.getDate() - 29);
      break;
    case 'past90days':
      start.setDate(end.getDate() - 89);
      break;
    default:
      start.setDate(end.getDate() - 6);
  }

  return {
    fromDate: formatDateForDisplay(start),
    toDate: formatDateForDisplay(end),
  };
};

/* --------- smart bar label ---------- */
const BarSmartLabel = ({ x, y, width, value }) => {
  const v = Number(value);
  if (!Number.isFinite(v) || v === 0) return null;
  const cx = x + width / 2;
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
      ₹{Math.round(v / 1000)}K
    </text>
  );
};

/* --------- pie smart label ---------- */
const RAD = Math.PI / 180;
const PieSmartLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, value, name }) => {
  const v = Number(value);
  const labelText = `${titleCase(name)} ₹${Math.round(v / 1000)}K`;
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
        <span className="text-gray-400">— ₹{Math.round(Number(entry?.payload?.value || 0) / 1000)}K</span>
      </li>
    ))}
  </ul>
);

/* --------- Expanded MEIL Dummy Data --------- */
const dummyHireCharges = [
  { equipmentId: 'EQ001', equipmentName: 'Excavator PC200', group: 'Excavators', project: 'Polavaram Project', bu: 'Irrigation BU', vertical: 'Water Management', charges: 150000, production: 5000, vendor: 'Hyderabad Heavy Equip Co.', ownership: 'hired' },
  { equipmentId: 'EQ002', equipmentName: 'Bulldozer D155', group: 'Bulldozers', project: 'Zojila Road Tunnel', bu: 'Transport BU', vertical: 'Transportation', charges: 120000, production: 4000, vendor: 'InfraLease Solutions', ownership: 'hired' },
  { equipmentId: 'EQ003', equipmentName: 'Tower Crane TC5013', group: 'Cranes', project: 'Samruddhi Mahamarg', bu: 'Roads BU', vertical: 'Transportation', charges: 200000, production: 6000, vendor: 'CraneRent India Ltd', ownership: 'hired' },
  { equipmentId: 'EQ004', equipmentName: 'Drilling Rig HH300', group: 'Drilling Rigs', project: 'Tuticorin Thermal Power Plant', bu: 'Power BU', vertical: 'Power', charges: 250000, production: 7000, vendor: 'Drillmec India Pvt Ltd', ownership: 'hired' },
  { equipmentId: 'EQ005', equipmentName: 'Centrifugal Pump 100HP', group: 'Pumps', project: 'Gayatri Pumphouse Kaleshwaram', bu: 'Irrigation BU', vertical: 'Water Management', charges: 80000, production: 3000, vendor: 'PumpTech Solutions', ownership: 'hired' },
  { equipmentId: 'EQ006', equipmentName: 'Tipper Truck 20T', group: 'Trucks', project: 'Ramadugu Power Lines', bu: 'Power BU', vertical: 'Power', charges: 90000, production: 3500, vendor: 'TransLogistics Pvt Ltd', ownership: 'hired' },
  { equipmentId: 'EQ007', equipmentName: 'Excavator PC300', group: 'Excavators', project: 'Anantapur Drinking Water Project', bu: 'Water BU', vertical: 'Drinking Water', charges: 180000, production: 5500, vendor: 'Hyderabad Heavy Equip Co.', ownership: 'hired' },
  { equipmentId: 'EQ008', equipmentName: 'Mobile Crane 50T', group: 'Cranes', project: 'Mongol Oil Refinery', bu: 'Hydrocarbons BU', vertical: 'Hydrocarbons', charges: 220000, production: 6500, vendor: 'Global Infra Lease', ownership: 'hired' },
  { equipmentId: 'EQ009', equipmentName: 'Bulldozer D275', group: 'Bulldozers', project: 'Polavaram Project', bu: 'Irrigation BU', vertical: 'Water Management', charges: 140000, production: 4500, vendor: 'InfraLease Solutions', ownership: 'hired' },
  { equipmentId: 'EQ010', equipmentName: 'Drilling Rig MR8000', group: 'Drilling Rigs', project: 'Zojila Road Tunnel', bu: 'Transport BU', vertical: 'Transportation', charges: 280000, production: 7500, vendor: 'Drillmec India Pvt Ltd', ownership: 'hired' },
  { equipmentId: 'EQ011', equipmentName: 'Submersible Pump 50HP', group: 'Pumps', project: 'Tuticorin Thermal Power Plant', bu: 'Power BU', vertical: 'Power', charges: 70000, production: 2500, vendor: 'PumpTech Solutions', ownership: 'hired' },
  { equipmentId: 'EQ012', equipmentName: 'Dump Truck 30T', group: 'Trucks', project: 'Samruddhi Mahamarg', bu: 'Roads BU', vertical: 'Transportation', charges: 110000, production: 4000, vendor: 'TransLogistics Pvt Ltd', ownership: 'hired' },
  { equipmentId: 'EQ013', equipmentName: 'Excavator PC400', group: 'Excavators', project: 'Gayatri Pumphouse Kaleshwaram', bu: 'Irrigation BU', vertical: 'Water Management', charges: 200000, production: 6000, vendor: 'Hyderabad Heavy Equip Co.', ownership: 'hired' },
  { equipmentId: 'EQ014', equipmentName: 'Crawler Crane 100T', group: 'Cranes', project: 'Ramadugu Power Lines', bu: 'Power BU', vertical: 'Power', charges: 250000, production: 7000, vendor: 'CraneRent India Ltd', ownership: 'hired' },
  { equipmentId: 'EQ015', equipmentName: 'Rotary Drilling Rig', group: 'Drilling Rigs', project: 'Anantapur Drinking Water Project', bu: 'Water BU', vertical: 'Drinking Water', charges: 300000, production: 8000, vendor: 'Drillmec India Pvt Ltd', ownership: 'hired' },
  { equipmentId: 'EQ016', equipmentName: 'Booster Pump 200HP', group: 'Pumps', project: 'Mongol Oil Refinery', bu: 'Hydrocarbons BU', vertical: 'Hydrocarbons', charges: 100000, production: 3500, vendor: 'PumpTech Solutions', ownership: 'hired' },
  { equipmentId: 'EQ017', equipmentName: 'Haul Truck 40T', group: 'Trucks', project: 'Polavaram Project', bu: 'Irrigation BU', vertical: 'Water Management', charges: 130000, production: 4500, vendor: 'TransLogistics Pvt Ltd', ownership: 'hired' },
  { equipmentId: 'EQ018', equipmentName: 'Excavator PC210', group: 'Excavators', project: 'Zojila Road Tunnel', bu: 'Transport BU', vertical: 'Transportation', charges: 160000, production: 5200, vendor: 'Hyderabad Heavy Equip Co.', ownership: 'hired' },
  { equipmentId: 'EQ019', equipmentName: 'Gantry Crane 20T', group: 'Cranes', project: 'Tuticorin Thermal Power Plant', bu: 'Power BU', vertical: 'Power', charges: 180000, production: 5500, vendor: 'CraneRent India Ltd', ownership: 'hired' },
  { equipmentId: 'EQ020', equipmentName: 'Bulldozer D65', group: 'Bulldozers', project: 'Samruddhi Mahamarg', bu: 'Roads BU', vertical: 'Transportation', charges: 110000, production: 3800, vendor: 'InfraLease Solutions', ownership: 'hired' }
];

const dummyDebits = [
  { equipmentId: 'EQ001', reason: 'Excess Fuel', amount: 5000, group: 'Excavators', project: 'Polavaram Project', vendor: 'Hyderabad Heavy Equip Co.' },
  { equipmentId: 'EQ002', reason: 'Breakdown Repair', amount: 8000, group: 'Bulldozers', project: 'Zojila Road Tunnel', vendor: 'InfraLease Solutions' },
  { equipmentId: 'EQ003', reason: 'Idle Time Penalty', amount: 3000, group: 'Cranes', project: 'Samruddhi Mahamarg', vendor: 'CraneRent India Ltd' },
  { equipmentId: 'EQ004', reason: 'Excess Fuel', amount: 7000, group: 'Drilling Rigs', project: 'Tuticorin Thermal Power Plant', vendor: 'Drillmec India Pvt Ltd' },
  { equipmentId: 'EQ005', reason: 'Breakdown', amount: 4000, group: 'Pumps', project: 'Gayatri Pumphouse Kaleshwaram', vendor: 'PumpTech Solutions' },
  { equipmentId: 'EQ006', reason: 'Damage Repair', amount: 6000, group: 'Trucks', project: 'Ramadugu Power Lines', vendor: 'TransLogistics Pvt Ltd' },
  { equipmentId: 'EQ007', reason: 'Excess Fuel', amount: 5500, group: 'Excavators', project: 'Anantapur Drinking Water Project', vendor: 'Hyderabad Heavy Equip Co.' },
  { equipmentId: 'EQ008', reason: 'Idle Penalty', amount: 4500, group: 'Cranes', project: 'Mongol Oil Refinery', vendor: 'Global Infra Lease' },
  { equipmentId: 'EQ009', reason: 'Breakdown', amount: 6500, group: 'Bulldozers', project: 'Polavaram Project', vendor: 'InfraLease Solutions' },
  { equipmentId: 'EQ010', reason: 'Excess Fuel', amount: 7500, group: 'Drilling Rigs', project: 'Zojila Road Tunnel', vendor: 'Drillmec India Pvt Ltd' },
  { equipmentId: 'EQ011', reason: 'Damage', amount: 3500, group: 'Pumps', project: 'Tuticorin Thermal Power Plant', vendor: 'PumpTech Solutions' },
  { equipmentId: 'EQ012', reason: 'Idle Time', amount: 4000, group: 'Trucks', project: 'Samruddhi Mahamarg', vendor: 'TransLogistics Pvt Ltd' },
  { equipmentId: 'EQ013', reason: 'Excess Fuel', amount: 6000, group: 'Excavators', project: 'Gayatri Pumphouse Kaleshwaram', vendor: 'Hyderabad Heavy Equip Co.' },
  { equipmentId: 'EQ014', reason: 'Breakdown', amount: 7000, group: 'Cranes', project: 'Ramadugu Power Lines', vendor: 'CraneRent India Ltd' },
  { equipmentId: 'EQ015', reason: 'Excess Fuel', amount: 8000, group: 'Drilling Rigs', project: 'Anantapur Drinking Water Project', vendor: 'Drillmec India Pvt Ltd' }
];

const dummyBillingReports = [
  { billId: 'BILL001', equipmentId: 'EQ001', date: '2025-08-15', logSummary: 'Daily log for Excavator PC200 at Polavaram Project', amount: 15000, status: 'Approved', vendor: 'Hyderabad Heavy Equip Co.' },
  { billId: 'BILL002', equipmentId: 'EQ002', date: '2025-08-16', logSummary: 'Log for Bulldozer D155 at Zojila Tunnel', amount: 12000, status: 'Pending', vendor: 'InfraLease Solutions' },
  { billId: 'BILL003', equipmentId: 'EQ003', date: '2025-08-17', logSummary: 'Summary for Tower Crane at Samruddhi Mahamarg', amount: 20000, status: 'Approved', vendor: 'CraneRent India Ltd' },
  { billId: 'BILL004', equipmentId: 'EQ004', date: '2025-08-18', logSummary: 'Billing for Drilling Rig at Tuticorin Plant', amount: 25000, status: 'Validated', vendor: 'Drillmec India Pvt Ltd' },
  { billId: 'BILL005', equipmentId: 'EQ005', date: '2025-08-19', logSummary: 'Log for Pump at Kaleshwaram Pumphouse', amount: 8000, status: 'Approved', vendor: 'PumpTech Solutions' },
  { billId: 'BILL006', equipmentId: 'EQ006', date: '2025-08-20', logSummary: 'Truck log for Ramadugu Power Lines', amount: 9000, status: 'Pending', vendor: 'TransLogistics Pvt Ltd' },
  { billId: 'BILL007', equipmentId: 'EQ007', date: '2025-08-21', logSummary: 'Excavator billing for Anantapur Water Project', amount: 18000, status: 'Approved', vendor: 'Hyderabad Heavy Equip Co.' },
  { billId: 'BILL008', equipmentId: 'EQ008', date: '2025-08-22', logSummary: 'Crane log for Mongol Refinery', amount: 22000, status: 'Validated', vendor: 'Global Infra Lease' },
  { billId: 'BILL009', equipmentId: 'EQ009', date: '2025-08-23', logSummary: 'Bulldozer summary for Polavaram', amount: 14000, status: 'Approved', vendor: 'InfraLease Solutions' },
  { billId: 'BILL010', equipmentId: 'EQ010', date: '2025-08-24', logSummary: 'Drilling rig billing for Zojila Tunnel', amount: 28000, status: 'Pending', vendor: 'Drillmec India Pvt Ltd' },
  { billId: 'BILL011', equipmentId: 'EQ011', date: '2025-08-25', logSummary: 'Pump log for Tuticorin Plant', amount: 7000, status: 'Approved', vendor: 'PumpTech Solutions' },
  { billId: 'BILL012', equipmentId: 'EQ012', date: '2025-08-26', logSummary: 'Truck summary for Samruddhi Mahamarg', amount: 11000, status: 'Validated', vendor: 'TransLogistics Pvt Ltd' },
  { billId: 'BILL013', equipmentId: 'EQ013', date: '2025-08-27', logSummary: 'Excavator billing for Kaleshwaram', amount: 20000, status: 'Approved', vendor: 'Hyderabad Heavy Equip Co.' },
  { billId: 'BILL014', equipmentId: 'EQ014', date: '2025-08-28', logSummary: 'Crane log for Ramadugu Lines', amount: 25000, status: 'Pending', vendor: 'CraneRent India Ltd' },
  { billId: 'BILL015', equipmentId: 'EQ015', date: '2025-08-29', logSummary: 'Rig summary for Anantapur Project', amount: 30000, status: 'Approved', vendor: 'Drillmec India Pvt Ltd' }
];

const BillingReports = () => {
  /* -------- global filters -------- */
  const [dateRange, setDateRange] = useState('past30days');
  const [showCustomCalendar, setShowCustomCalendar] = useState(false);
  const [customFromDate, setCustomFromDate] = useState('');
  const [customToDate, setCustomToDate] = useState('');
  const [isDateFilterApplied, setIsDateFilterApplied] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');

  const yesterdayIso = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return formatDateForDisplay(d);
  }, []);

  const getEffectiveDateRange = () => {
    if (dateRange === 'custom' && isDateFilterApplied && customFromDate && customToDate) {
      return { fromDate: customFromDate, toDate: customToDate };
    }
    return getDateRange(dateRange);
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
    if (new Date(customToDate) > new Date(yesterdayIso)) return;
    setIsDateFilterApplied(true);
    setShowCustomCalendar(false);
  };

  const clearDateFilter = () => {
    setCustomFromDate('');
    setCustomToDate('');
    setIsDateFilterApplied(false);
    setDateRange('past30days');
    setShowCustomCalendar(false);
  };

  const [viewTab, setViewTab] = useState('equipment');
  const [tableTab, setTableTab] = useState('hireCharges');

  const [hireChartMode, setHireChartMode] = useState('overview');
  const [selectedHireGroup, setSelectedHireGroup] = useState(null);

  const [debitPieMode, setDebitPieMode] = useState('pie');
  const [selectedDebitReason, setSelectedDebitReason] = useState(null);

  const [filterBy, setFilterBy] = useState('all');
  const [sortBy, setSortBy] = useState('charges');
  const [sortOrder, setSortOrder] = useState('desc');
  const [recordsPerPage, setRecordsPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedExportFormat, setSelectedExportFormat] = useState('csv');
  const [isExporting, setIsExporting] = useState(false);

  const equipmentSectionRef = useRef(null);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    setTimeout(() => setLoading(false), 800);
  }, [effectiveFrom, effectiveTo, tableTab]);

  /* -------- Summary totals -------- */
  const totals = useMemo(() => {
    const totalCharges = dummyHireCharges.reduce((s, x) => s + x.charges, 0);
    const totalDebits = dummyDebits.reduce((s, x) => s + x.amount, 0);
    const totalBills = dummyBillingReports.reduce((s, x) => s + x.amount, 0);
    const totalProduction = dummyHireCharges.reduce((s, x) => s + x.production, 0);
    const pendingBills = dummyBillingReports.filter(b => b.status === 'Pending').length;
    return { totalCharges, totalDebits, totalBills, totalProduction, pendingBills };
  }, []);

  /* -------- Bar data for hire charges by group -------- */
  const groupBarData = useMemo(() => {
    const groupMap = new Map();
    dummyHireCharges.forEach(item => {
      const group = item.group;
      if (!groupMap.has(group)) {
        groupMap.set(group, { name: group, totalCharges: 0, totalProduction: 0, count: 0 });
      }
      const g = groupMap.get(group);
      g.totalCharges += item.charges;
      g.totalProduction += item.production;
      g.count += 1;
    });
    return Array.from(groupMap.values()).sort((a, b) => b.totalCharges - a.totalCharges);
  }, []);

  /* -------- Detail bar for selected group -------- */
  const groupDetails = useMemo(() => {
    if (!selectedHireGroup || hireChartMode !== 'detail') return [];
    return dummyHireCharges
      .filter(r => r.group === selectedHireGroup)
      .map(r => ({ name: r.equipmentName, charges: r.charges, project: r.project }))
      .sort((a, b) => b.charges - a.charges)
      .slice(0, 10);
  }, [selectedHireGroup, hireChartMode]);

  /* -------- Pie data for debits by reason -------- */
  const debitPieData = useMemo(() => {
    const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#8b5cf6', '#ec4899'];
    const map = new Map();
    dummyDebits.forEach((r, idx) => {
      const reason = r.reason || 'Unknown';
      if (!map.has(reason)) map.set(reason, { name: reason, value: 0, color: colors[map.size % colors.length] });
      map.get(reason).value += r.amount;
    });
    return Array.from(map.values()).filter(d => d.value > 0);
  }, []);

  /* -------- Top debits for selected reason -------- */
  const topDebitsForReason = useMemo(() => {
    if (debitPieMode !== 'detail' || !selectedDebitReason) return [];
    return dummyDebits
      .filter(r => r.reason === selectedDebitReason)
      .map(r => ({ name: r.equipmentId, debit: r.amount, project: r.project }))
      .sort((a, b) => b.debit - a.debit)
      .slice(0, 10);
  }, [debitPieMode, selectedDebitReason]);

  /* -------- Full rows for table -------- */
  const fullRows = useMemo(() => {
    let rows = [];
    if (tableTab === 'hireCharges') {
      rows = dummyHireCharges.map(r => ({ 
        ...r, 
        id: r.equipmentId, 
        ratio: r.production ? (r.charges / r.production).toFixed(2) : 'N/A' 
      }));
    } else if (tableTab === 'debits') {
      rows = dummyDebits.map(r => ({ ...r, id: r.equipmentId }));
    } else if (tableTab === 'billing') {
      rows = dummyBillingReports.map(r => ({ ...r, id: r.billId }));
    } else if (tableTab === 'chargesVsProduction') {
      rows = dummyHireCharges.map(r => ({ 
        ...r, 
        id: r.equipmentId, 
        ratio: r.production ? (r.charges / r.production).toFixed(2) : 'N/A',
        efficiency: r.production > 5000 ? 'High' : r.production > 3000 ? 'Medium' : 'Low'
      }));
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      rows = rows.filter(r =>
        (r.equipmentName?.toLowerCase().includes(q) ||
         r.equipmentId?.toLowerCase().includes(q) ||
         r.project?.toLowerCase().includes(q) ||
         r.vendor?.toLowerCase().includes(q) ||
         r.billId?.toLowerCase().includes(q))
      );
    }

    const key = tableTab === 'debits' ? 'amount' : 
                tableTab === 'billing' ? 'amount' : 
                tableTab === 'chargesVsProduction' ? 'ratio' : 'charges';
    
    rows.sort((a, b) => {
      let av = Number(a[key]), bv = Number(b[key]);
      if (!Number.isFinite(av)) av = 0;
      if (!Number.isFinite(bv)) bv = 0;
      return sortOrder === 'asc' ? av - bv : bv - av;
    });
    return rows;
  }, [tableTab, searchQuery, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(fullRows.length / recordsPerPage));
  const pagedRows = useMemo(() => fullRows.slice((page - 1) * recordsPerPage, page * recordsPerPage), [fullRows, page, recordsPerPage]);

  useEffect(() => setPage(1), [recordsPerPage, sortBy, sortOrder, tableTab, searchQuery]);

  /* -------- Group-wise and Project-wise data -------- */
  const groupWiseCards = useMemo(() => groupBarData, [groupBarData]);

  const projectWiseCards = useMemo(() => {
    const projectMap = new Map();
    dummyHireCharges.forEach(item => {
      const project = item.project;
      if (!projectMap.has(project)) {
        projectMap.set(project, { project, totalCharges: 0, totalProduction: 0, equipmentCount: 0 });
      }
      const p = projectMap.get(project);
      p.totalCharges += item.charges;
      p.totalProduction += item.production;
      p.equipmentCount += 1;
    });
    return Array.from(projectMap.values()).sort((a, b) => b.totalCharges - a.totalCharges);
  }, []);

  /* -------- Status helpers -------- */
  const getStatusColor = (status) => {
    switch (status) {
      case 'Approved': return 'bg-green-100 text-green-800';
      case 'Pending': return 'bg-yellow-100 text-yellow-800';
      case 'Validated': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Approved': return <CheckCircle className="w-4 h-4" />;
      case 'Pending': return <Clock className="w-4 h-4" />;
      case 'Validated': return <FileText className="w-4 h-4" />;
      default: return <XCircle className="w-4 h-4" />;
    }
  };

  /* -------- Handlers -------- */
  const handleBarClick = (data) => {
    if (data && data.name) {
      setSelectedHireGroup(data.name);
      setHireChartMode('detail');
      setViewTab('equipment');
      setTableTab('hireCharges');
    }
  };

  const handlePieClick = (data) => {
    if (data && data.name) {
      setSelectedDebitReason(data.name);
      setDebitPieMode('detail');
      setViewTab('equipment');
      setTableTab('debits');
    }
  };

  const totalRecordsCount = useMemo(() => fullRows.length, [fullRows]);

  /* ---------------- render ---------------- */
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Billing Reports</h2>
            <p className="text-sm text-gray-500">Monitor hire charges, debits, and billing processes for MEIL P&M</p>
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
                  new Date(customToDate) > new Date(yesterdayIso)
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-4 sm:p-6 border border-purple-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-purple-600 mb-2">Total Hire Charges</p>
              <p className="text-2xl sm:text-3xl font-bold text-purple-900">₹{(totals.totalCharges / 100000).toFixed(1)}L</p>
              <p className="text-xs text-purple-600 mt-2 flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" />+12.3% from last month
              </p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <DollarSign className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl p-4 sm:p-6 border border-red-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-red-600 mb-2">Total Debits</p>
              <p className="text-2xl sm:text-3xl font-bold text-red-900">₹{(totals.totalDebits / 1000).toFixed(0)}K</p>
              <p className="text-xs text-red-600 mt-2">Applied to vendors</p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
              <AlertTriangle className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-teal-50 rounded-xl p-4 sm:p-6 border border-green-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-green-600 mb-2">Total Billed Amount</p>
              <p className="text-2xl sm:text-3xl font-bold text-green-900">₹{(totals.totalBills / 100000).toFixed(1)}L</p>
              <p className="text-xs text-green-600 mt-2">Processed invoices</p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
              <FileText className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 sm:p-6 border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-blue-600 mb-2">Total Production</p>
              <p className="text-2xl sm:text-3xl font-bold text-blue-900">{(totals.totalProduction / 1000).toFixed(0)}K</p>
              <p className="text-xs text-blue-600 mt-2">Units produced</p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <Activity className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-4 sm:p-6 border border-yellow-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-yellow-600 mb-2">Pending Bills</p>
              <p className="text-2xl sm:text-3xl font-bold text-yellow-900">{totals.pendingBills}</p>
              <p className="text-xs text-yellow-600 mt-2">Awaiting approval</p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl flex items-center justify-center shadow-lg">
              <Clock className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Hire Charges by Group */}
        <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />
              {hireChartMode === 'overview' 
                ? 'Hire Charges by Equipment Group' 
                : `${selectedHireGroup} - Top Equipment Details`}
            </h3>
            {hireChartMode === 'detail' && (
              <button
                onClick={() => {
                  setHireChartMode('overview');
                  setSelectedHireGroup(null);
                }}
                className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Back to Overview
              </button>
            )}
          </div>

          {loading ? (
            <LoadingSpinner label="Loading hire charges..." />
          ) : (
            <ResponsiveContainer width="100%" height={400}>
              {hireChartMode === 'overview' ? (
                groupBarData.length === 0 ? (
                  <div className="w-full h-full flex items-center justify-center">
                    <p className="text-sm text-gray-500">No data available</p>
                  </div>
                ) : (
                  <BarChart data={groupBarData} margin={{ top: 32, right: 24, bottom: 60, left: 16 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" fontSize={12} angle={-45} textAnchor="end" height={80} />
                    <YAxis 
                      tickFormatter={(v) => `₹${(v/100000).toFixed(0)}L`}
                      fontSize={12}
                    />
                    <Tooltip 
                      formatter={(value) => [`₹${(value/100000).toFixed(1)}L`, 'Total Charges']}
                      labelFormatter={(label) => `Equipment Group: ${label}`}
                    />
                    <Bar 
                      dataKey="totalCharges" 
                      fill="#8b5cf6" 
                      radius={[4, 4, 0, 0]}
                      cursor="pointer"
                      onClick={(_, index) => handleBarClick(groupBarData[index])}
                    >
                      <LabelList dataKey="totalCharges" content={<BarSmartLabel />} />
                    </Bar>
                  </BarChart>
                )
              ) : (
                <BarChart data={groupDetails} margin={{ top: 32, right: 24, bottom: 120, left: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" fontSize={10} angle={-45} textAnchor="end" height={120} interval={0} />
                  <YAxis 
                    tickFormatter={(v) => `₹${(v/1000).toFixed(0)}K`}
                    fontSize={12}
                  />
                  <Tooltip 
                    formatter={(value) => [`₹${(value/1000).toFixed(0)}K`, 'Charges']}
                  />
                  <Bar dataKey="charges" fill="#8b5cf6" radius={[4, 4, 0, 0]}>
                    <LabelList dataKey="charges" content={<BarSmartLabel />} />
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>
          )}
        </div>

        {/* Debits Pie */}
        <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
              {debitPieMode === 'pie' ? 'Debits by Reason' : `Top Debits for ${selectedDebitReason}`}
            </h3>
            {debitPieMode === 'detail' && (
              <button
                onClick={() => { setDebitPieMode('pie'); setSelectedDebitReason(null); }}
                className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Back to Pie
              </button>
            )}
          </div>

          <ResponsiveContainer width="100%" height={400}>
            {debitPieMode === 'pie' ? (
              debitPieData.length === 0 ? (
                <div className="w-full h-full flex items-center justify-center">
                  <p className="text-sm text-gray-500">No data available</p>
                </div>
              ) : (
                <RechartsPieChart>
                  <Pie 
                    data={debitPieData}
                    cx="50%" 
                    cy="50%"
                    nameKey="name"
                    dataKey="value"
                    labelLine={false}
                    label={<PieSmartLabel />}
                    outerRadius={120}
                    minAngle={4}
                    paddingAngle={2}
                    onClick={(_, index) => handlePieClick(debitPieData[index])}
                  >
                    {debitPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} style={{ cursor: 'pointer' }} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value) => [`₹${(value/1000).toFixed(0)}K`, 'Amount']}
                  />
                  <Legend content={<PieLegend />} />
                </RechartsPieChart>
              )
            ) : (
              <BarChart data={topDebitsForReason} margin={{ top: 32, right: 24, bottom: 80, left: 16 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" fontSize={12} angle={-45} textAnchor="end" height={80} />
                <YAxis 
                  tickFormatter={(v) => `₹${Math.round(v/1000)}K`}
                  fontSize={12}
                />
                <Tooltip 
                  formatter={(value) => [`₹${value.toLocaleString()}`, 'Debit Amount']}
                />
                <Bar dataKey="debit" fill="#ef4444" radius={[4, 4, 0, 0]}>
                  <LabelList dataKey="debit" content={<BarSmartLabel />} />
                </Bar>
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* View selectors + data tabs + search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 space-y-4 sm:space-y-0">
        <div className="flex items-center flex-wrap gap-2">
          {/* View tabs */}
          <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewTab('equipment')}
              className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                viewTab === 'equipment' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Equipment Wise
            </button>
            <button
              onClick={() => setViewTab('group')}
              className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                viewTab === 'group' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Group Wise
            </button>
            <button
              onClick={() => setViewTab('project')}
              className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                viewTab === 'project' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Project Wise
            </button>
          </div>

          {/* Table tabs */}
          <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setTableTab('hireCharges')}
              className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                tableTab === 'hireCharges' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Hire Charges
            </button>
            <button
              onClick={() => { setTableTab('debits'); setSortBy('amount'); }}
              className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                tableTab === 'debits' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Debits
            </button>
            <button
              onClick={() => { setTableTab('billing'); setSortBy('amount'); }}
              className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                tableTab === 'billing' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Billing
            </button>
            <button
              onClick={() => { setTableTab('chargesVsProduction'); setSortBy('ratio'); }}
              className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                tableTab === 'chargesVsProduction' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Charges vs Production
            </button>
          </div>

          {/* Search */}
          {viewTab === 'equipment' && (
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search equipment, project, vendor..."
                className="w-64 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>
          )}
        </div>

        {/* Right controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
          {viewTab === 'equipment' && (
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
          <button
            onClick={() => setShowExportModal(true)}
            className="w-full sm:w-auto flex items-center justify-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors"
          >
            <Download className="w-4 h-4" />
            <span className="text-sm font-medium">Export ({Math.min(fullRows.length, 1000)})</span>
          </button>
        </div>
      </div>

      {/* Content based on view and table tabs */}
      {viewTab === 'equipment' && (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden mb-8" ref={equipmentSectionRef}>
          {loading ? (
            <LoadingSpinner label={`Loading ${tableTab}...`} />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        {tableTab === 'billing' ? 'Bill Details' : 'Equipment Details'}
                      </th>
                      {tableTab === 'hireCharges' && (
                        <>
                          <th 
                            className="px-3 sm:px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                            onClick={() => {
                              if (sortBy === 'charges') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                              else { setSortBy('charges'); setSortOrder('desc'); }
                            }}
                          >
                            <div className="flex items-center justify-end space-x-1">
                              <span>Hire Charges</span>
                              <ArrowUpDown className="w-3 h-3" />
                            </div>
                          </th>
                          <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                            Production
                          </th>
                          <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                            Vendor
                          </th>
                        </>
                      )}
                      {tableTab === 'debits' && (
                        <>
                          <th 
                            className="px-3 sm:px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                            onClick={() => {
                              if (sortBy === 'amount') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                              else { setSortBy('amount'); setSortOrder('desc'); }
                            }}
                          >
                            <div className="flex items-center justify-end space-x-1">
                              <span>Debit Amount</span>
                              <ArrowUpDown className="w-3 h-3" />
                            </div>
                          </th>
                          <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                            Reason
                          </th>
                          <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                            Project
                          </th>
                        </>
                      )}
                      {tableTab === 'billing' && (
                        <>
                          <th 
                            className="px-3 sm:px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                            onClick={() => {
                              if (sortBy === 'amount') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                              else { setSortBy('amount'); setSortOrder('desc'); }
                            }}
                          >
                            <div className="flex items-center justify-end space-x-1">
                              <span>Bill Amount</span>
                              <ArrowUpDown className="w-3 h-3" />
                            </div>
                          </th>
                          <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                            Date
                          </th>
                        </>
                      )}
                      {tableTab === 'chargesVsProduction' && (
                        <>
                          <th 
                            className="px-3 sm:px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                            onClick={() => {
                              if (sortBy === 'ratio') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                              else { setSortBy('ratio'); setSortOrder('desc'); }
                            }}
                          >
                            <div className="flex items-center justify-end space-x-1">
                              <span>Cost per Unit (₹)</span>
                              <ArrowUpDown className="w-3 h-3" />
                            </div>
                          </th>
                          <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                            Efficiency
                          </th>
                          <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                            Project
                          </th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {pagedRows.map((item, index) => (
                      <tr key={index} className="hover:bg-gray-50 transition-colors duration-150">
                        <td className="px-3 sm:px-6 py-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-lg flex items-center justify-center">
                              <span className="text-sm">
                                {tableTab === 'billing' ? '📄' : '🏗️'}
                              </span>
                            </div>
                            <div>
                              <div className="text-sm font-semibold text-gray-900">
                                {tableTab === 'billing' ? item.billId : item.equipmentName}
                              </div>
                              <div className="text-xs text-gray-500">
                                {tableTab === 'billing' ? item.equipmentId : item.group}
                              </div>
                            </div>
                          </div>
                        </td>

                        {tableTab === 'hireCharges' && (
                          <>
                            <td className="px-3 sm:px-6 py-4 text-right">
                              <div className="text-sm font-semibold text-gray-900">₹{item.charges.toLocaleString()}</div>
                              <div className="text-xs text-gray-500">Monthly</div>
                            </td>
                            <td className="px-3 sm:px-6 py-4 text-center">
                              <div className="text-sm font-semibold text-gray-900">{item.production.toLocaleString()}</div>
                              <div className="text-xs text-gray-500">Units</div>
                            </td>
                            <td className="px-3 sm:px-6 py-4 text-center">
                              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                {item.vendor}
                              </span>
                            </td>
                          </>
                        )}

                        {tableTab === 'debits' && (
                          <>
                            <td className="px-3 sm:px-6 py-4 text-right">
                              <div className="text-sm font-semibold text-gray-900">₹{item.amount.toLocaleString()}</div>
                              <div className="text-xs text-gray-500">Deducted</div>
                            </td>
                            <td className="px-3 sm:px-6 py-4 text-center">
                              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                {item.reason}
                              </span>
                            </td>
                            <td className="px-3 sm:px-6 py-4 text-center">
                              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                {item.project}
                              </span>
                            </td>
                          </>
                        )}

                        {tableTab === 'billing' && (
                          <>
                            <td className="px-3 sm:px-6 py-4 text-right">
                              <div className="text-sm font-semibold text-gray-900">₹{item.amount.toLocaleString()}</div>
                              <div className="text-xs text-gray-500">Billed</div>
                            </td>
                            <td className="px-3 sm:px-6 py-4 text-center">
                              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                                {getStatusIcon(item.status)}
                                <span className="ml-1">{item.status}</span>
                              </span>
                            </td>
                            <td className="px-3 sm:px-6 py-4 text-center">
                              <div className="text-sm text-gray-900">{new Date(item.date).toLocaleDateString()}</div>
                            </td>
                          </>
                        )}

                        {tableTab === 'chargesVsProduction' && (
                          <>
                            <td className="px-3 sm:px-6 py-4 text-right">
                              <div className="text-sm font-semibold text-gray-900">₹{item.ratio}</div>
                              <div className="text-xs text-gray-500">Per unit</div>
                            </td>
                            <td className="px-3 sm:px-6 py-4 text-center">
                              <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                                item.efficiency === 'High' ? 'bg-green-100 text-green-800' :
                                item.efficiency === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {item.efficiency}
                              </span>
                            </td>
                            <td className="px-3 sm:px-6 py-4 text-center">
                              <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                                {item.project}
                              </span>
                            </td>
                          </>
                        )}
                      </tr>
                    ))}

                    {pagedRows.length === 0 && !loading && (
                      <tr>
                        <td colSpan="4" className="px-6 py-10 text-center text-sm text-gray-500">No data available</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Pagination controls */}
              <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
                <div className="text-xs text-gray-600">
                  Showing {(pagedRows.length && (page - 1) * recordsPerPage + 1) || 0}
                  {'–'}
                  {Math.min(page * recordsPerPage, fullRows.length)} of {fullRows.length}
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-3 py-1.5 text-sm rounded-md border disabled:opacity-50 bg-white hover:bg-gray-50"
                  >
                    Prev
                  </button>
                  <span className="text-sm text-gray-700">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                    className="px-3 py-1.5 text-sm rounded-md border disabled:opacity-50 bg-white hover:bg-gray-50"
                  >
                    Next
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Group view */}
      {viewTab === 'group' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
          {groupWiseCards.map((group, index) => (
            <div key={index} className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 sm:p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-xl flex items-center justify-center border border-purple-200">
                    <span className="text-sm sm:text-lg">🏗️</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm sm:text-base">{group.name}</h3>
                    <p className="text-xs sm:text-sm text-gray-600">{group.count} equipment</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="bg-purple-50 rounded-lg p-3 sm:p-4 border border-purple-100">
                  <p className="text-xs font-medium text-purple-600 mb-2">Total Charges</p>
                  <p className="text-xl sm:text-2xl font-bold text-purple-900">₹{(group.totalCharges / 100000).toFixed(1)}L</p>
                </div>

                <div className="bg-blue-50 rounded-lg p-3 sm:p-4 border border-blue-100">
                  <p className="text-xs font-medium text-blue-600 mb-2">Total Production</p>
                  <p className="text-xl sm:text-2xl font-bold text-blue-900">{(group.totalProduction / 1000).toFixed(0)}K units</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Project view */}
      {viewTab === 'project' && (
        <div className="grid grid-cols-1 gap-4 sm:gap-6 mb-8">
          {projectWiseCards.map((project, index) => (
            <div key={index} className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 sm:p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                    <span className="text-sm sm:text-lg text-white">🏗️</span>
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-gray-900">{project.project}</h3>
                    <p className="text-xs sm:text-sm text-gray-600">{project.equipmentCount} equipment units</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-purple-50 rounded-lg p-3 sm:p-4 border border-purple-100">
                  <p className="text-xs font-medium text-purple-600 mb-2">Total Charges</p>
                  <p className="text-xl sm:text-2xl font-bold text-purple-900">₹{(project.totalCharges / 100000).toFixed(1)}L</p>
                </div>

                <div className="bg-blue-50 rounded-lg p-3 sm:p-4 border border-blue-100">
                  <p className="text-xs font-medium text-blue-600 mb-2">Total Production</p>
                  <p className="text-xl sm:text-2xl font-bold text-blue-900">{(project.totalProduction / 1000).toFixed(0)}K</p>
                </div>

                <div className="bg-green-50 rounded-lg p-3 sm:p-4 border border-green-100">
                  <p className="text-xs font-medium text-green-600 mb-2">Avg Cost per Unit</p>
                  <p className="text-xl sm:text-2xl font-bold text-green-900">₹{(project.totalCharges / project.totalProduction).toFixed(0)}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100">
                <button className="text-xs text-purple-600 hover:text-purple-800 font-medium">View Equipment Details</button>
                <button className="text-xs text-gray-600 hover:text-gray-800 font-medium">Export Project Report</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BillingReports;
