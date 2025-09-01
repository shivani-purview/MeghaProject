import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Package, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  AlertTriangle, 
  Download, 
  Filter, 
  ArrowUpDown,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  Wrench,
  FileText,
  BarChart3,
  PieChart as PieChartIcon,
  Calendar
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart as RechartsPieChart, Cell, Pie, LabelList, LineChart, Line, AreaChart, Area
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
      {Math.round(v)}
    </text>
  );
};

/* --------- pie smart label ---------- */
const RAD = Math.PI / 180;
const PieSmartLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent, value, name }) => {
  const v = Number(value);
  const labelText = `${titleCase(name)} ${Math.round(v)}`;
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
        <span className="text-gray-400">— {Math.round(Number(entry?.payload?.value || 0))}</span>
      </li>
    ))}
  </ul>
);

/* --------- MEIL FOC Spares Dummy Data --------- */
const dummyFOCSpares = [
  {
    id: 'FOC001',
    itemName: 'Engine Oil Filter',
    itemCode: 'EOF-2023-001',
    category: 'Filters',
    equipmentId: 'EQ001',
    equipmentName: 'Excavator PC200',
    equipmentGroup: 'Excavators',
    project: 'Polavaram Project',
    bu: 'Irrigation BU',
    vertical: 'Water Management',
    vendor: 'Caterpillar India',
    quantity: 25,
    unit: 'Pieces',
    value: 75000,
    status: 'Pending Supply',
    requestDate: '2025-08-15',
    expectedDate: '2025-09-10',
    actualDate: null,
    priority: 'High',
    warrantyStatus: 'Active',
    warrantyExpiry: '2026-08-15'
  },
  {
    id: 'FOC002',
    itemName: 'Hydraulic Pump Seal Kit',
    itemCode: 'HPS-2023-002',
    category: 'Hydraulics',
    equipmentId: 'EQ003',
    equipmentName: 'Tower Crane TC5013',
    equipmentGroup: 'Cranes',
    project: 'Samruddhi Mahamarg',
    bu: 'Roads BU',
    vertical: 'Transportation',
    vendor: 'Liebherr India',
    quantity: 5,
    unit: 'Sets',
    value: 125000,
    status: 'Issued',
    requestDate: '2025-08-10',
    expectedDate: '2025-09-05',
    actualDate: '2025-09-03',
    priority: 'Medium',
    warrantyStatus: 'Active',
    warrantyExpiry: '2026-08-10'
  },
  {
    id: 'FOC003',
    itemName: 'Air Compressor Belt',
    itemCode: 'ACB-2023-003',
    category: 'Belts & Chains',
    equipmentId: 'EQ004',
    equipmentName: 'Drilling Rig HH300',
    equipmentGroup: 'Drilling Rigs',
    project: 'Tuticorin Thermal Power Plant',
    bu: 'Power BU',
    vertical: 'Power',
    vendor: 'Atlas Copco India',
    quantity: 12,
    unit: 'Pieces',
    value: 45000,
    status: 'In Stock',
    requestDate: '2025-08-20',
    expectedDate: '2025-09-15',
    actualDate: '2025-09-12',
    priority: 'Low',
    warrantyStatus: 'Active',
    warrantyExpiry: '2026-08-20'
  },
  {
    id: 'FOC004',
    itemName: 'Transmission Fluid',
    itemCode: 'TF-2023-004',
    category: 'Fluids & Lubricants',
    equipmentId: 'EQ002',
    equipmentName: 'Bulldozer D155',
    equipmentGroup: 'Bulldozers',
    project: 'Zojila Road Tunnel',
    bu: 'Transport BU',
    vertical: 'Transportation',
    vendor: 'Shell India',
    quantity: 200,
    unit: 'Liters',
    value: 60000,
    status: 'Pending Supply',
    requestDate: '2025-08-12',
    expectedDate: '2025-09-08',
    actualDate: null,
    priority: 'High',
    warrantyStatus: 'Active',
    warrantyExpiry: '2026-08-12'
  },
  {
    id: 'FOC005',
    itemName: 'Brake Pads Set',
    itemCode: 'BPS-2023-005',
    category: 'Brakes',
    equipmentId: 'EQ006',
    equipmentName: 'Tipper Truck 20T',
    equipmentGroup: 'Trucks',
    project: 'Ramadugu Power Lines',
    bu: 'Power BU',
    vertical: 'Power',
    vendor: 'Bosch India',
    quantity: 8,
    unit: 'Sets',
    value: 32000,
    status: 'Delayed',
    requestDate: '2025-08-05',
    expectedDate: '2025-08-30',
    actualDate: null,
    priority: 'Critical',
    warrantyStatus: 'Active',
    warrantyExpiry: '2026-08-05'
  },
  {
    id: 'FOC006',
    itemName: 'Cooling Fan Motor',
    itemCode: 'CFM-2023-006',
    category: 'Electrical',
    equipmentId: 'EQ007',
    equipmentName: 'Excavator PC300',
    equipmentGroup: 'Excavators',
    project: 'Anantapur Drinking Water Project',
    bu: 'Water BU',
    vertical: 'Drinking Water',
    vendor: 'Denso India',
    quantity: 3,
    unit: 'Pieces',
    value: 90000,
    status: 'Issued',
    requestDate: '2025-08-18',
    expectedDate: '2025-09-12',
    actualDate: '2025-09-10',
    priority: 'Medium',
    warrantyStatus: 'Active',
    warrantyExpiry: '2026-08-18'
  },
  {
    id: 'FOC007',
    itemName: 'Fuel Injection Pump',
    itemCode: 'FIP-2023-007',
    category: 'Engine',
    equipmentId: 'EQ008',
    equipmentName: 'Mobile Crane 50T',
    equipmentGroup: 'Cranes',
    project: 'Mongol Oil Refinery',
    bu: 'Hydrocarbons BU',
    vertical: 'Hydrocarbons',
    vendor: 'Bosch India',
    quantity: 2,
    unit: 'Pieces',
    value: 180000,
    status: 'Pending Supply',
    requestDate: '2025-08-25',
    expectedDate: '2025-09-20',
    actualDate: null,
    priority: 'High',
    warrantyStatus: 'Active',
    warrantyExpiry: '2026-08-25'
  },
  {
    id: 'FOC008',
    itemName: 'Track Chain Links',
    itemCode: 'TCL-2023-008',
    category: 'Tracks & Chains',
    equipmentId: 'EQ009',
    equipmentName: 'Bulldozer D275',
    equipmentGroup: 'Bulldozers',
    project: 'Polavaram Project',
    bu: 'Irrigation BU',
    vertical: 'Water Management',
    vendor: 'Komatsu India',
    quantity: 20,
    unit: 'Links',
    value: 150000,
    status: 'In Stock',
    requestDate: '2025-08-22',
    expectedDate: '2025-09-18',
    actualDate: '2025-09-15',
    priority: 'Medium',
    warrantyStatus: 'Active',
    warrantyExpiry: '2026-08-22'
  },
  {
    id: 'FOC009',
    itemName: 'Radiator Core',
    itemCode: 'RC-2023-009',
    category: 'Cooling System',
    equipmentId: 'EQ010',
    equipmentName: 'Drilling Rig MR8000',
    equipmentGroup: 'Drilling Rigs',
    project: 'Zojila Road Tunnel',
    bu: 'Transport BU',
    vertical: 'Transportation',
    vendor: 'Mahle India',
    quantity: 1,
    unit: 'Piece',
    value: 85000,
    status: 'Delayed',
    requestDate: '2025-08-08',
    expectedDate: '2025-09-02',
    actualDate: null,
    priority: 'Critical',
    warrantyStatus: 'Active',
    warrantyExpiry: '2026-08-08'
  },
  {
    id: 'FOC010',
    itemName: 'Alternator Assembly',
    itemCode: 'AA-2023-010',
    category: 'Electrical',
    equipmentId: 'EQ011',
    equipmentName: 'Submersible Pump 50HP',
    equipmentGroup: 'Pumps',
    project: 'Tuticorin Thermal Power Plant',
    bu: 'Power BU',
    vertical: 'Power',
    vendor: 'Lucas TVS India',
    quantity: 4,
    unit: 'Pieces',
    value: 120000,
    status: 'Issued',
    requestDate: '2025-08-14',
    expectedDate: '2025-09-09',
    actualDate: '2025-09-07',
    priority: 'Medium',
    warrantyStatus: 'Active',
    warrantyExpiry: '2026-08-14'
  },
  {
    id: 'FOC011',
    itemName: 'Pneumatic Valve Kit',
    itemCode: 'PVK-2023-011',
    category: 'Pneumatics',
    equipmentId: 'EQ012',
    equipmentName: 'Dump Truck 30T',
    equipmentGroup: 'Trucks',
    project: 'Samruddhi Mahamarg',
    bu: 'Roads BU',
    vertical: 'Transportation',
    vendor: 'Parker Hannifin India',
    quantity: 6,
    unit: 'Sets',
    value: 42000,
    status: 'Pending Supply',
    requestDate: '2025-08-28',
    expectedDate: '2025-09-25',
    actualDate: null,
    priority: 'Low',
    warrantyStatus: 'Active',
    warrantyExpiry: '2026-08-28'
  },
  {
    id: 'FOC012',
    itemName: 'Swing Motor Seal',
    itemCode: 'SMS-2023-012',
    category: 'Hydraulics',
    equipmentId: 'EQ013',
    equipmentName: 'Excavator PC400',
    equipmentGroup: 'Excavators',
    project: 'Gayatri Pumphouse Kaleshwaram',
    bu: 'Irrigation BU',
    vertical: 'Water Management',
    vendor: 'Rexroth India',
    quantity: 10,
    unit: 'Pieces',
    value: 95000,
    status: 'In Stock',
    requestDate: '2025-08-16',
    expectedDate: '2025-09-11',
    actualDate: '2025-09-08',
    priority: 'Medium',
    warrantyStatus: 'Active',
    warrantyExpiry: '2026-08-16'
  },
  {
    id: 'FOC013',
    itemName: 'Turbocharger',
    itemCode: 'TC-2023-013',
    category: 'Engine',
    equipmentId: 'EQ014',
    equipmentName: 'Crawler Crane 100T',
    equipmentGroup: 'Cranes',
    project: 'Ramadugu Power Lines',
    bu: 'Power BU',
    vertical: 'Power',
    vendor: 'Holset India',
    quantity: 1,
    unit: 'Piece',
    value: 250000,
    status: 'Delayed',
    requestDate: '2025-08-01',
    expectedDate: '2025-08-25',
    actualDate: null,
    priority: 'Critical',
    warrantyStatus: 'Active',
    warrantyExpiry: '2026-08-01'
  },
  {
    id: 'FOC014',
    itemName: 'Drive Sprocket',
    itemCode: 'DS-2023-014',
    category: 'Tracks & Chains',
    equipmentId: 'EQ015',
    equipmentName: 'Rotary Drilling Rig',
    equipmentGroup: 'Drilling Rigs',
    project: 'Anantapur Drinking Water Project',
    bu: 'Water BU',
    vertical: 'Drinking Water',
    vendor: 'Sandvik India',
    quantity: 2,
    unit: 'Pieces',
    value: 175000,
    status: 'Issued',
    requestDate: '2025-08-19',
    expectedDate: '2025-09-14',
    actualDate: '2025-09-11',
    priority: 'High',
    warrantyStatus: 'Active',
    warrantyExpiry: '2026-08-19'
  },
  {
    id: 'FOC015',
    itemName: 'Control Valve Body',
    itemCode: 'CVB-2023-015',
    category: 'Hydraulics',
    equipmentId: 'EQ016',
    equipmentName: 'Booster Pump 200HP',
    equipmentGroup: 'Pumps',
    project: 'Mongol Oil Refinery',
    bu: 'Hydrocarbons BU',
    vertical: 'Hydrocarbons',
    vendor: 'Danfoss India',
    quantity: 3,
    unit: 'Pieces',
    value: 135000,
    status: 'Pending Supply',
    requestDate: '2025-08-26',
    expectedDate: '2025-09-22',
    actualDate: null,
    priority: 'Medium',
    warrantyStatus: 'Active',
    warrantyExpiry: '2026-08-26'
  }
];

const FOCSparesMonitoring = () => {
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
  const [tableTab, setTableTab] = useState('pending');

  const [statusChartMode, setStatusChartMode] = useState('overview');
  const [selectedStatus, setSelectedStatus] = useState(null);

  const [categoryPieMode, setCategoryPieMode] = useState('pie');
  const [selectedCategory, setSelectedCategory] = useState(null);

  const [filterBy, setFilterBy] = useState('all');
  const [sortBy, setSortBy] = useState('value');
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
    const totalItems = dummyFOCSpares.length;
    const totalValue = dummyFOCSpares.reduce((s, x) => s + x.value, 0);
    const pendingSupply = dummyFOCSpares.filter(s => s.status === 'Pending Supply').length;
    const issued = dummyFOCSpares.filter(s => s.status === 'Issued').length;
    const inStock = dummyFOCSpares.filter(s => s.status === 'In Stock').length;
    const delayed = dummyFOCSpares.filter(s => s.status === 'Delayed').length;
    const critical = dummyFOCSpares.filter(s => s.priority === 'Critical').length;
    
    return { totalItems, totalValue, pendingSupply, issued, inStock, delayed, critical };
  }, []);

  /* -------- Status distribution data -------- */
  const statusDistribution = useMemo(() => {
    const statusMap = new Map();
    dummyFOCSpares.forEach(item => {
      const status = item.status;
      if (!statusMap.has(status)) {
        statusMap.set(status, { name: status, count: 0, value: 0 });
      }
      const s = statusMap.get(status);
      s.count += 1;
      s.value += item.value;
    });
    return Array.from(statusMap.values()).sort((a, b) => b.count - a.count);
  }, []);

  /* -------- Category pie data -------- */
  const categoryPieData = useMemo(() => {
    const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#8b5cf6', '#ec4899'];
    const categoryMap = new Map();
    dummyFOCSpares.forEach(item => {
      const category = item.category;
      if (!categoryMap.has(category)) {
        categoryMap.set(category, { name: category, count: 0, value: 0, color: colors[categoryMap.size % colors.length] });
      }
      const c = categoryMap.get(category);
      c.count += 1;
      c.value += item.value;
    });
    return Array.from(categoryMap.values()).sort((a, b) => b.value - a.value);
  }, []);

  /* -------- Detail data for selected status/category -------- */
  const statusDetails = useMemo(() => {
    if (!selectedStatus || statusChartMode !== 'detail') return [];
    return dummyFOCSpares
      .filter(s => s.status === selectedStatus)
      .map(s => ({ name: s.itemName, value: s.value, quantity: s.quantity, equipment: s.equipmentName }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
  }, [selectedStatus, statusChartMode]);

  const categoryDetails = useMemo(() => {
    if (!selectedCategory || categoryPieMode !== 'detail') return [];
    return dummyFOCSpares
      .filter(s => s.category === selectedCategory)
      .map(s => ({ name: s.itemName, value: s.value, quantity: s.quantity, equipment: s.equipmentName }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
  }, [selectedCategory, categoryPieMode]);

  /* -------- Full rows for table -------- */
  const fullRows = useMemo(() => {
    let rows = dummyFOCSpares;

    if (tableTab === 'pending') {
      rows = rows.filter(r => r.status === 'Pending Supply');
    } else if (tableTab === 'delayed') {
      rows = rows.filter(r => r.status === 'Delayed');
    } else if (tableTab === 'issued') {
      rows = rows.filter(r => r.status === 'Issued');
    } else if (tableTab === 'stock') {
      rows = rows.filter(r => r.status === 'In Stock');
    } else if (tableTab === 'critical') {
      rows = rows.filter(r => r.priority === 'Critical');
    }

    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      rows = rows.filter(r =>
        (r.itemName?.toLowerCase().includes(q) ||
         r.itemCode?.toLowerCase().includes(q) ||
         r.equipmentName?.toLowerCase().includes(q) ||
         r.vendor?.toLowerCase().includes(q) ||
         r.project?.toLowerCase().includes(q))
      );
    }

    const key = sortBy === 'value' ? 'value' : 
                sortBy === 'quantity' ? 'quantity' :
                sortBy === 'requestDate' ? 'requestDate' : 'value';
    
    rows.sort((a, b) => {
      let av = a[key], bv = b[key];
      if (key === 'requestDate') {
        av = new Date(av).getTime();
        bv = new Date(bv).getTime();
      } else {
        av = Number(av);
        bv = Number(bv);
      }
      if (!Number.isFinite(av)) av = 0;
      if (!Number.isFinite(bv)) bv = 0;
      return sortOrder === 'asc' ? av - bv : bv - av;
    });
    return rows;
  }, [tableTab, searchQuery, sortBy, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(fullRows.length / recordsPerPage));
  const pagedRows = useMemo(() => fullRows.slice((page - 1) * recordsPerPage, page * recordsPerPage), [fullRows, page, recordsPerPage]);

  useEffect(() => setPage(1), [recordsPerPage, sortBy, sortOrder, tableTab, searchQuery]);

  /* -------- Group-wise and Project-wise data -------- */
  const groupWiseCards = useMemo(() => {
    const groupMap = new Map();
    dummyFOCSpares.forEach(item => {
      const group = item.equipmentGroup;
      if (!groupMap.has(group)) {
        groupMap.set(group, { group, totalItems: 0, totalValue: 0, pendingItems: 0 });
      }
      const g = groupMap.get(group);
      g.totalItems += 1;
      g.totalValue += item.value;
      if (item.status === 'Pending Supply' || item.status === 'Delayed') {
        g.pendingItems += 1;
      }
    });
    return Array.from(groupMap.values()).sort((a, b) => b.totalValue - a.totalValue);
  }, []);

  const projectWiseCards = useMemo(() => {
    const projectMap = new Map();
    dummyFOCSpares.forEach(item => {
      const project = item.project;
      if (!projectMap.has(project)) {
        projectMap.set(project, { project, totalItems: 0, totalValue: 0, criticalItems: 0 });
      }
      const p = projectMap.get(project);
      p.totalItems += 1;
      p.totalValue += item.value;
      if (item.priority === 'Critical' || item.priority === 'High') {
        p.criticalItems += 1;
      }
    });
    return Array.from(projectMap.values()).sort((a, b) => b.totalValue - a.totalValue);
  }, []);

  /* -------- Status and Priority helpers -------- */
  const getStatusColor = (status) => {
    switch (status) {
      case 'Issued': return 'bg-green-100 text-green-800';
      case 'Pending Supply': return 'bg-yellow-100 text-yellow-800';
      case 'In Stock': return 'bg-blue-100 text-blue-800';
      case 'Delayed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Issued': return <CheckCircle className="w-4 h-4" />;
      case 'Pending Supply': return <Clock className="w-4 h-4" />;
      case 'In Stock': return <Package className="w-4 h-4" />;
      case 'Delayed': return <XCircle className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'Critical': return 'bg-red-100 text-red-800';
      case 'High': return 'bg-orange-100 text-orange-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  /* -------- Handlers -------- */
  const handleBarClick = (data) => {
    if (data && data.name) {
      setSelectedStatus(data.name);
      setStatusChartMode('detail');
      setViewTab('equipment');
      setTableTab('all');
    }
  };

  const handlePieClick = (data) => {
    if (data && data.name) {
      setSelectedCategory(data.name);
      setCategoryPieMode('detail');
      setViewTab('equipment');
      setTableTab('all');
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
            <h2 className="text-xl font-semibold text-gray-900">FOC Spares Monitoring</h2>
            <p className="text-sm text-gray-500">Track Free of Cost spares supplies, issues, stock availability for MEIL equipment</p>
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 mb-8">
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-4 sm:p-6 border border-purple-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-purple-600 mb-2">Total FOC Items</p>
              <p className="text-2xl sm:text-3xl font-bold text-purple-900">{totals.totalItems}</p>
              <p className="text-xs text-purple-600 mt-2">Across all projects</p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <Package className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-teal-50 rounded-xl p-4 sm:p-6 border border-green-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-green-600 mb-2">Total Value</p>
              <p className="text-2xl sm:text-3xl font-bold text-green-900">₹{(totals.totalValue / 100000).toFixed(1)}L</p>
              <p className="text-xs text-green-600 mt-2 flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" />FOC inventory
              </p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
              <Activity className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-4 sm:p-6 border border-yellow-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-yellow-600 mb-2">Pending Supply</p>
              <p className="text-2xl sm:text-3xl font-bold text-yellow-900">{totals.pendingSupply}</p>
              <p className="text-xs text-yellow-600 mt-2">Awaiting delivery</p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl flex items-center justify-center shadow-lg">
              <Clock className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 sm:p-6 border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-blue-600 mb-2">In Stock</p>
              <p className="text-2xl sm:text-3xl font-bold text-blue-900">{totals.inStock}</p>
              <p className="text-xs text-blue-600 mt-2">Ready for issue</p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <Package className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-4 sm:p-6 border border-red-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-red-600 mb-2">Delayed</p>
              <p className="text-2xl sm:text-3xl font-bold text-red-900">{totals.delayed}</p>
              <p className="text-xs text-red-600 mt-2">Past due date</p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
              <AlertTriangle className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-4 sm:p-6 border border-orange-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-orange-600 mb-2">Critical Priority</p>
              <p className="text-2xl sm:text-3xl font-bold text-orange-900">{totals.critical}</p>
              <p className="text-xs text-orange-600 mt-2">Requires urgent attention</p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
              <Wrench className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Status Distribution */}
        <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />
              {statusChartMode === 'overview' 
                ? 'FOC Spares by Status' 
                : `${selectedStatus} - Item Details`}
            </h3>
            {statusChartMode === 'detail' && (
              <button
                onClick={() => {
                  setStatusChartMode('overview');
                  setSelectedStatus(null);
                }}
                className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Back to Overview
              </button>
            )}
          </div>

          {loading ? (
            <LoadingSpinner label="Loading status distribution..." />
          ) : (
            <ResponsiveContainer width="100%" height={400}>
              {statusChartMode === 'overview' ? (
                statusDistribution.length === 0 ? (
                  <div className="w-full h-full flex items-center justify-center">
                    <p className="text-sm text-gray-500">No data available</p>
                  </div>
                ) : (
                  <BarChart data={statusDistribution} margin={{ top: 32, right: 24, bottom: 60, left: 16 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" fontSize={12} angle={-45} textAnchor="end" height={80} />
                    <YAxis fontSize={12} />
                    <Tooltip 
                      formatter={(value, name) => [value, name === 'count' ? 'Items' : 'Value (₹)']}
                      labelFormatter={(label) => `Status: ${label}`}
                    />
                    <Legend />
                    <Bar 
                      dataKey="count" 
                      fill="#8b5cf6" 
                      radius={[4, 4, 0, 0]}
                      cursor="pointer"
                      onClick={(_, index) => handleBarClick(statusDistribution[index])}
                      name="Number of Items"
                    >
                      <LabelList dataKey="count" content={<BarSmartLabel />} />
                    </Bar>
                  </BarChart>
                )
              ) : (
                <BarChart data={statusDetails} margin={{ top: 32, right: 24, bottom: 120, left: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" fontSize={10} angle={-45} textAnchor="end" height={120} interval={0} />
                  <YAxis 
                    tickFormatter={(v) => `₹${(v/1000).toFixed(0)}K`}
                    fontSize={12}
                  />
                  <Tooltip 
                    formatter={(value) => [`₹${value.toLocaleString()}`, 'Value']}
                  />
                  <Bar dataKey="value" fill="#8b5cf6" radius={[4, 4, 0, 0]}>
                    <LabelList dataKey="value" content={<BarSmartLabel />} />
                  </Bar>
                </BarChart>
              )}
            </ResponsiveContainer>
          )}
        </div>

        {/* Category Pie */}
        <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center">
              <PieChartIcon className="w-5 h-5 mr-2 text-blue-600" />
              {categoryPieMode === 'pie' ? 'FOC Spares by Category' : `Top Items in ${selectedCategory}`}
            </h3>
            {categoryPieMode === 'detail' && (
              <button
                onClick={() => { setCategoryPieMode('pie'); setSelectedCategory(null); }}
                className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Back to Pie
              </button>
            )}
          </div>

          <ResponsiveContainer width="100%" height={400}>
            {categoryPieMode === 'pie' ? (
              categoryPieData.length === 0 ? (
                <div className="w-full h-full flex items-center justify-center">
                  <p className="text-sm text-gray-500">No data available</p>
                </div>
              ) : (
                <RechartsPieChart>
                  <Pie 
                    data={categoryPieData}
                    cx="50%" 
                    cy="50%"
                    nameKey="name"
                    dataKey="value"
                    labelLine={false}
                    label={<PieSmartLabel />}
                    outerRadius={120}
                    minAngle={4}
                    paddingAngle={2}
                    onClick={(_, index) => handlePieClick(categoryPieData[index])}
                  >
                    {categoryPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} style={{ cursor: 'pointer' }} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value) => [`₹${(value/1000).toFixed(0)}K`, 'Total Value']}
                  />
                  <Legend content={<PieLegend />} />
                </RechartsPieChart>
              )
            ) : (
              <BarChart data={categoryDetails} margin={{ top: 32, right: 24, bottom: 120, left: 16 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" fontSize={10} angle={-45} textAnchor="end" height={120} interval={0} />
                <YAxis 
                  tickFormatter={(v) => `₹${(v/1000).toFixed(0)}K`}
                  fontSize={12}
                />
                <Tooltip 
                  formatter={(value) => [`₹${value.toLocaleString()}`, 'Value']}
                />
                <Bar dataKey="value" fill="#06b6d4" radius={[4, 4, 0, 0]}>
                  <LabelList dataKey="value" content={<BarSmartLabel />} />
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
              onClick={() => setTableTab('pending')}
              className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                tableTab === 'pending' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Pending Supply
            </button>
            <button
              onClick={() => setTableTab('delayed')}
              className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                tableTab === 'delayed' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Delayed
            </button>
            <button
              onClick={() => setTableTab('issued')}
              className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                tableTab === 'issued' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Issued
            </button>
            <button
              onClick={() => setTableTab('stock')}
              className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                tableTab === 'stock' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              In Stock
            </button>
            <button
              onClick={() => setTableTab('critical')}
              className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                tableTab === 'critical' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Critical
            </button>
          </div>

          {/* Search */}
          {viewTab === 'equipment' && (
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search items, equipment, vendor..."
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
            <LoadingSpinner label={`Loading ${tableTab} spares...`} />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b border-gray-200">
                      <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Spare Item Details
                      </th>
                      <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Equipment
                      </th>
                      <th 
                        className="px-3 sm:px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => {
                          if (sortBy === 'value') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                          else { setSortBy('value'); setSortOrder('desc'); }
                        }}
                      >
                        <div className="flex items-center justify-end space-x-1">
                          <span>Value</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </div>
                      </th>
                      <th 
                        className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                        onClick={() => {
                          if (sortBy === 'quantity') setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
                          else { setSortBy('quantity'); setSortOrder('desc'); }
                        }}
                      >
                        <div className="flex items-center justify-center space-x-1">
                          <span>Quantity</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </div>
                      </th>
                      <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Priority
                      </th>
                      <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                        Expected Date
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {pagedRows.map((item, index) => (
                      <tr key={index} className="hover:bg-gray-50 transition-colors duration-150">
                        <td className="px-3 sm:px-6 py-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-lg flex items-center justify-center">
                              <span className="text-sm">🔧</span>
                            </div>
                            <div>
                              <div className="text-sm font-semibold text-gray-900">{item.itemName}</div>
                              <div className="text-xs text-gray-500">{item.itemCode} • {item.category}</div>
                              <div className="text-xs text-gray-400">{item.vendor}</div>
                            </div>
                          </div>
                        </td>

                        <td className="px-3 sm:px-6 py-4 text-center">
                          <div className="text-sm font-medium text-gray-900">{item.equipmentName}</div>
                          <div className="text-xs text-gray-500">{item.equipmentGroup}</div>
                        </td>

                        <td className="px-3 sm:px-6 py-4 text-right">
                          <div className="text-sm font-semibold text-gray-900">₹{item.value.toLocaleString()}</div>
                          <div className="text-xs text-gray-500">FOC Value</div>
                        </td>

                        <td className="px-3 sm:px-6 py-4 text-center">
                          <div className="text-sm font-semibold text-gray-900">{item.quantity}</div>
                          <div className="text-xs text-gray-500">{item.unit}</div>
                        </td>

                        <td className="px-3 sm:px-6 py-4 text-center">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(item.status)}`}>
                            {getStatusIcon(item.status)}
                            <span className="ml-1">{item.status}</span>
                          </span>
                        </td>

                        <td className="px-3 sm:px-6 py-4 text-center">
                          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getPriorityColor(item.priority)}`}>
                            {item.priority}
                          </span>
                        </td>

                        <td className="px-3 sm:px-6 py-4 text-center">
                          <div className="text-sm text-gray-900">{new Date(item.expectedDate).toLocaleDateString()}</div>
                          {item.actualDate && (
                            <div className="text-xs text-green-600">Delivered: {new Date(item.actualDate).toLocaleDateString()}</div>
                          )}
                        </td>
                      </tr>
                    ))}

                    {pagedRows.length === 0 && !loading && (
                      <tr>
                        <td colSpan="7" className="px-6 py-10 text-center text-sm text-gray-500">No data available</td>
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
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-blue-100 to-cyan-100 rounded-xl flex items-center justify-center border border-blue-200">
                    <span className="text-sm sm:text-lg">🔧</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-sm sm:text-base">{group.group}</h3>
                    <p className="text-xs sm:text-sm text-gray-600">{group.totalItems} FOC items</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="bg-blue-50 rounded-lg p-3 sm:p-4 border border-blue-100">
                  <p className="text-xs font-medium text-blue-600 mb-2">Total FOC Value</p>
                  <p className="text-xl sm:text-2xl font-bold text-blue-900">₹{(group.totalValue / 100000).toFixed(1)}L</p>
                </div>

                <div className="bg-orange-50 rounded-lg p-3 sm:p-4 border border-orange-100">
                  <p className="text-xs font-medium text-orange-600 mb-2">Pending Items</p>
                  <p className="text-xl sm:text-2xl font-bold text-orange-900">{group.pendingItems}</p>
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
                    <p className="text-xs sm:text-sm text-gray-600">{project.totalItems} FOC spares items</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-blue-50 rounded-lg p-3 sm:p-4 border border-blue-100">
                  <p className="text-xs font-medium text-blue-600 mb-2">Total FOC Value</p>
                  <p className="text-xl sm:text-2xl font-bold text-blue-900">₹{(project.totalValue / 100000).toFixed(1)}L</p>
                </div>

                <div className="bg-green-50 rounded-lg p-3 sm:p-4 border border-green-100">
                  <p className="text-xs font-medium text-green-600 mb-2">Total Items</p>
                  <p className="text-xl sm:text-2xl font-bold text-green-900">{project.totalItems}</p>
                </div>

                <div className="bg-red-50 rounded-lg p-3 sm:p-4 border border-red-100">
                  <p className="text-xs font-medium text-red-600 mb-2">Critical/High Priority</p>
                  <p className="text-xl sm:text-2xl font-bold text-red-900">{project.criticalItems}</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100">
                <button className="text-xs text-purple-600 hover:text-purple-800 font-medium">View Spares Details</button>
                <button className="text-xs text-gray-600 hover:text-gray-800 font-medium">Export Project Report</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FOCSparesMonitoring;
