import { useState, useMemo, useCallback, useEffect } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from "recharts"
import { fetchdailylogs, getIdlingHours } from '../Api/UtilityApi'
import ApiService from '../Services/ApiService'
import { useNavigate } from "react-router-dom"

// Enhanced SVG Icons including the ArrowUpDown fix
const Car = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M3 11l1.5-4.5h15L21 11v5c0 .55-.45 1-1 1h-1c-.55 0-1-.45-1-1v-1H6v1c0 .55-.45 1-1 1H4c-.55 0-1-.45-1-1v-5zM6.5 16c.83 0 1.5-.67 1.5-1.5S7.33 13 6.5 13 5 13.67 5 14.5 5.67 16 6.5 16zm11 0c.83 0 1.5-.67 1.5-1.5S18.33 13 17.5 13 16 13.67 16 14.5 16.67 16 17.5 16z" />
  </svg>
)

const UserX = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M14 8c0-2.21-1.79-4-4-4S6 5.79 6 8s1.79 4 4 4 4-1.79 4-4zm-5 7c-2.67 0-8 1.34-8 4v3h9.5l-1.5-1.5-1.5 1.5H9v-1c0-.35.11-.65.28-.93L9 19c-.55 0-1-.45-1-1s.45-1 1-1h.72L9 16.28c-.17-.28-.28-.58-.28-.93v-1.5C9 13.34 8.66 13 8.25 13H8c-2.67 0-8 1.34-8 4v3h16v-3c0-2.66-5.33-4-8-4z" />
  </svg>
)

const Wrench = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z" />
  </svg>
)

const Package = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M16.5 9.4l-5-2.9-5 2.9L12 4l4.5 5.4zM21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
  </svg>
)

const ArrowLeft = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="m12 19-7-7 7-7 1.41 1.41L7.83 12l5.58 5.59L12 19z" />
  </svg>
)

const AlertTriangle = ({ size = 24, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <path d="M12 9v4" />
    <path d="m12 17 .01 0" />
  </svg>
)

const ChevronDown = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m6 9 6 6 6-6" />
  </svg>
)

const ChevronUp = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m18 15-6-6-6 6" />
  </svg>
)

const Download = ({ size = 24, className = "" }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" x2="12" y1="15" y2="3" />
  </svg>
);

const ArrowUpDown = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m21 16-4 4-4-4" />
    <path d="M17 20V4" />
    <path d="m3 8 4-4 4 4" />
    <path d="M7 4v16" />
  </svg>
)

const Search = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="11" cy="11" r="8"/>
    <path d="m21 21-4.35-4.35"/>
  </svg>
)

const Filter = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>
  </svg>
)

const Eye = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
  </svg>
)

const Check = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="20 6 9 17 4 12"/>
  </svg>
)

const X = ({ size = 24, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
)

// Helper to get yesterday's date
const getYesterdayDate = () => {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return formatDate(yesterday);
};

const toDDMMYYYY = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}${month}${year}`;
};

// Helper to format date consistently
const formatDate = (dateInput) => {
  if (!dateInput) return "N/A";
  let date;
  if (dateInput instanceof Date && !isNaN(dateInput)) {
    date = dateInput;
  } else {
    date = new Date(dateInput);
  }
  if (isNaN(date.getTime())) return "Invalid Date";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const formatDateDDMMYYYY = (dateInput) => {
  const date = new Date(dateInput);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

// Helper to convert idlingHours "HH:MM" format to decimal hours
const parseIdlingHours = (idlingHours) => {
  if (!idlingHours || idlingHours === "N/A") return 0;
  
  try {
    const [hours, minutes] = idlingHours.split(':').map(Number);
    return hours + (minutes / 60);
  } catch {
    return 0;
  }
};

const COLORS = {
  operational: '#10b981',
  idle: '#f59e0b',
  owned: '#3b82f6',
  hired: '#8b5cf6',
  critical: '#ef4444',
  warning: '#f97316',
  primary: '#6366f1',
  secondary: '#64748b',
  over6: '#ef4444',
  under6: '#10b981',
  category: '#9333ea',
  equipment: '#f59e0b'
};

const reasonMap = {
  'nowork': 'No Work Front',
  'nooperator': 'Operator Not Available',
  'breakdown': 'Breakdown',
  'surplus': 'Surplus'
};

const IdleReason = () => {
  const navigate = useNavigate();
  const [filterOwnership, setFilterOwnership] = useState("All");
  const [equipmentTypeFilter, setEquipmentTypeFilter] = useState("All");
  const [mainSearchTerm, setMainSearchTerm] = useState("");
  const [selectedDate, setSelectedDate] = useState(getYesterdayDate());
  const [filterTopLow, setFilterTopLow] = useState("All");
  const [chartMode, setChartMode] = useState('overview');
  const [chartLevel, setChartLevel] = useState(1);
  const [chartFilters, setChartFilters] = useState({});
  const [chartBreadcrumb, setChartBreadcrumb] = useState(['Fleet Overview']);
  const [sortField, setSortField] = useState('vehicleName');
  const [sortDirection, setSortDirection] = useState('asc');
  const [idlingData, setIdlingData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [alertReasonAssignments, setAlertReasonAssignments] = useState({});
  const [expandedAlertRows, setExpandedAlertRows] = useState({});
  const idleReasonOptions = ["No Work Front", "Operator Not Available", "Breakdown", 'Surplus'];
  const surplusReasonOptions = ["Project Completion", "Contract Ended", "Equipment Upgrade", "Market Demand Low", "Other"];

  const DAILY_IDLE_THRESHOLD_HOURS = 6;
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Export states
  const [showExportModal, setShowExportModal] = useState(false);
  const [selectedExportFormat, setSelectedExportFormat] = useState('csv');
  const [customExportCount, setCustomExportCount] = useState('');
  const [isExporting, setIsExporting] = useState(false);
const [idleReasonsSummary, setIdleReasonsSummary] = useState(null);
const [loadingSummary, setLoadingSummary] = useState(false);

const fetchIdleReasonsSummary = async (selectedDate) => {
  try {
    const formattedDate = toDDMMYYYY(selectedDate);
    const summaryData = await ApiService.getIdleReasonsSummary(formattedDate, formattedDate);
    return summaryData;
  } catch (error) {
    console.error('Failed to fetch idle reasons summary:', error);
    return null; 
  }
};

const fetchIdlingData = useCallback(async (date) => {
  setLoading(true);
  setError(null);
  
  try {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      throw new Error('No authentication token found. Please login.');
    }

    if (ApiService.isTokenExpired()) {
      throw new Error('Authentication token expired. Please login again.');
    }

    console.log('🔄 Fetching idling data for date:', date);
    const response = await getIdlingHours(date, date);
    console.log('📊 Idling data retrieved:', response);
    
    const transformedData = response.map((item, index) => ({
        id: item.id || `V${index + 1000}`,
      equipmentNumber: item.vehicleName,
      vehicleName: item.vehicleName,
      type: item.vehicleCategory || "Unknown",
      ownHire: item.ownedOrHired,
      status: "Idle",
      reason: item.assignedReason || "",
      agingHours: parseIdlingHours(item.idlingHours),
      idleSince: item.date ? new Date(item.date).toISOString() : new Date().toISOString(),
      project: item.project,
      idlingHoursDisplay: item.idlingHours,
        assignedHours: item.assignedHours || "0",
        clientId: item.clientId || "N/A",
      originalData: item
    }));

    setIdlingData(transformedData);
    
    const initialAssignments = {};
    response.forEach((item, index) => {
      if (item.assignedReason && (item.assignedHours || item.assignedHours === 0) && item.date) {
        const vehicleId = `V${index + 1000}`;
        initialAssignments[vehicleId] = {
          reason: item.assignedReason,
          hours: parseInt(item.assignedHours) || 0,
          date: item.date
        };
      }
    });
    setAlertReasonAssignments(initialAssignments);
    
  } catch (error) {
    console.error('❌ Failed to fetch idling data:', error);
  } finally {
    setLoading(false);
  }
}, []);

  // Load data on component mount and when date changes
  useEffect(() => {
    fetchIdlingData(selectedDate);
  }, [selectedDate, fetchIdlingData]);

 useEffect(() => {
  const loadSummary = async () => {
    const summaryData = await fetchIdleReasonsSummary(selectedDate);
    setIdleReasonsSummary(summaryData);
  };
  
  loadSummary();
}, [selectedDate]);

  useEffect(() => {
    const initialAssignments = {};
    idlingData.forEach(vehicle => {
      if (vehicle.reason && vehicle.assignedHours && vehicle.idleSince) {
        initialAssignments[vehicle.id] = {
          reason: vehicle.reason,
          hours: parseInt(vehicle.assignedHours) || 0,
          date: vehicle.idleSince.split('T')[0]
        };
      }
    });
    setAlertReasonAssignments(initialAssignments);
  }, [idlingData]);

  // Sort handler
  const handleSort = useCallback((field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  }, [sortField, sortDirection]);

const enhancedIdlingData = useMemo(() => {
  return idlingData.map(vehicle => {
    const assignment = alertReasonAssignments[vehicle.id];
    if (assignment) {
      return {
        ...vehicle,
        reason: assignment.reason,
        idleSince: assignment.date + 'T' + String(assignment.hours).padStart(2, '0') + ':00:00.000Z'
      };
    }
    return vehicle;
  });
}, [idlingData, alertReasonAssignments]);

  const uniqueEquipmentTypes = useMemo(() => {
    const types = new Set(enhancedIdlingData.map(v => v.type));
    return ["All", ...Array.from(types).sort()];
  }, [enhancedIdlingData]);

  const chartFilteredData = useMemo(() => {
    let filtered = [...enhancedIdlingData];

    Object.entries(chartFilters).forEach(([key, value]) => {
      switch (key) {
        case 'idleThreshold':
          filtered = value === 'over6'
            ? filtered.filter(v => v.agingHours >= 6)
            : filtered.filter(v => v.agingHours < 6);
          break;
        case 'ownership':
          filtered = filtered.filter(v => v.ownHire === value);
          break;
        case 'category':
          filtered = filtered.filter(v => v.type === value);
          break;
        case 'equipment':
          filtered = filtered.filter(v => v.id === value);
          break;
        case 'reason':
          filtered = filtered.filter(v => v.reason === value);
          break;
      }
    });

    return filtered;
  }, [enhancedIdlingData, chartFilters]);

  // Filtered data for table (includes chart filters + regular filters)
  const filteredTableData = useMemo(() => {
    let vehicles = [...chartFilteredData];
    if (chartMode !== 'overview' && chartMode !== 'idle' && reasonMap[chartMode]) {
      vehicles = vehicles.filter(
        v => (v.reason || '').toLowerCase() === reasonMap[chartMode].toLowerCase()
      );
    } else if (chartMode === 'idle') {
      vehicles = vehicles.filter(v => v.status === 'Idle');
    }
    if (filterOwnership !== "All") {
      vehicles = vehicles.filter(v => v.ownHire === filterOwnership);
    }

    if (equipmentTypeFilter !== "All") {
      vehicles = vehicles.filter(v => v.type === equipmentTypeFilter);
    }

    if (mainSearchTerm) {
      const searchLower = mainSearchTerm.toLowerCase();
      vehicles = vehicles.filter(item =>
        (item.vehicleName && item.vehicleName.toLowerCase().includes(searchLower)) ||
        (item.equipmentNumber && item.equipmentNumber.toLowerCase().includes(searchLower)) ||
        (item.type && item.type.toLowerCase().includes(searchLower)) ||
        (item.reason && item.reason.toLowerCase().includes(searchLower)) ||
        (item.project && item.project.toLowerCase().includes(searchLower))
      );
    }

    // Apply Top/Low filters
    if (filterTopLow === "Top 5") {
      vehicles = [...vehicles].sort((a, b) => b.agingHours - a.agingHours).slice(0, 5);
    } else if (filterTopLow === "Low 5") {
      vehicles = [...vehicles].sort((a, b) => a.agingHours - b.agingHours).slice(0, 5);
    }

    // Apply sorting
    if (sortField) {
      vehicles.sort((a, b) => {
        let aVal = a[sortField];
        let bVal = b[sortField];
        
        // Handle different data types
        if (typeof aVal === 'string') aVal = aVal.toLowerCase();
        if (typeof bVal === 'string') bVal = bVal.toLowerCase();
        
        if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return vehicles;
  }, [chartFilteredData, chartMode, filterOwnership, equipmentTypeFilter, mainSearchTerm, filterTopLow, sortField, sortDirection]);

// const stats = useMemo(() => {
//   const totalVehicles = enhancedIdlingData.length;
//   const idle = enhancedIdlingData.filter(v => v.status === "Idle");
  
//   // Extract values from the API response format
//   const noWork = {
//     total: (idleReasonsSummary?.owned?.noWorkFront || 0) + (idleReasonsSummary?.hired?.noWorkFront || 0),
//     owned: idleReasonsSummary?.owned?.noWorkFront || 0,
//     hired: idleReasonsSummary?.hired?.noWorkFront || 0
//   };
  
//   const noOperator = {
//     total: (idleReasonsSummary?.owned?.noOperator || 0) + (idleReasonsSummary?.hired?.noOperator || 0),
//     owned: idleReasonsSummary?.owned?.noOperator || 0,
//     hired: idleReasonsSummary?.hired?.noOperator || 0
//   };
  
//   const breakdown = {
//     total: (idleReasonsSummary?.owned?.breakdown || 0) + (idleReasonsSummary?.hired?.breakdown || 0),
//     owned: idleReasonsSummary?.owned?.breakdown || 0,
//     hired: idleReasonsSummary?.hired?.breakdown || 0
//   };
  
//   const surplus = {
//     total: (idleReasonsSummary?.owned?.surplus || 0) + (idleReasonsSummary?.hired?.surplus || 0),
//     owned: idleReasonsSummary?.owned?.surplus || 0,
//     hired: idleReasonsSummary?.hired?.surplus || 0
//   };

//   return {
//     total: totalVehicles,
//     idle: {
//       total: idle.length,
//       owned: idle.filter(v => v.ownHire === "Owned").length,
//       hired: idle.filter(v => v.ownHire === "Hired").length,
//     },
//     surplus,
//     operational: {
//       total: totalVehicles,
//       owned: Math.round(totalVehicles * 0.5),
//       hired: totalVehicles - Math.round(totalVehicles * 0.5),
//       active: totalVehicles - idle.length
//     },
//     noWork,
//     noOperator,
//     breakdown
//   };
// }, [enhancedIdlingData, idleReasonsSummary]);


const stats = useMemo(() => {
    const totalVehicles = enhancedIdlingData.length;
    const idle = enhancedIdlingData.filter(v => v.status === "Idle");
    const noWork = idleReasonsSummary ? {
      total: (idleReasonsSummary.owned?.noWorkFront || 0) + (idleReasonsSummary.hired?.noWorkFront || 0),
      owned: idleReasonsSummary.owned?.noWorkFront || 0,
      hired: idleReasonsSummary.hired?.noWorkFront || 0
    } : {
      total: enhancedIdlingData.filter(v => v.reason === "No Work Front").length,
      owned: enhancedIdlingData.filter(v => v.reason === "No Work Front" && v.ownHire === "Owned").length,
      hired: enhancedIdlingData.filter(v => v.reason === "No Work Front" && v.ownHire === "Hired").length
    };
    const noOperator = idleReasonsSummary ? {
      total: (idleReasonsSummary.owned?.noOperator || 0) + (idleReasonsSummary.hired?.noOperator || 0),
      owned: idleReasonsSummary.owned?.noOperator || 0,
      hired: idleReasonsSummary.hired?.noOperator || 0
    } : {
      total: enhancedIdlingData.filter(v => v.reason === "Operator Not Available").length,
      owned: enhancedIdlingData.filter(v => v.reason === "Operator Not Available" && v.ownHire === "Owned").length,
      hired: enhancedIdlingData.filter(v => v.reason === "Operator Not Available" && v.ownHire === "Hired").length
    };
    const breakdown = idleReasonsSummary ? {
      total: (idleReasonsSummary.owned?.breakdown || 0) + (idleReasonsSummary.hired?.breakdown || 0),
      owned: idleReasonsSummary.owned?.breakdown || 0,
      hired: idleReasonsSummary.hired?.breakdown || 0
    } : {
      total: enhancedIdlingData.filter(v => v.reason === "Breakdown").length,
      owned: enhancedIdlingData.filter(v => v.reason === "Breakdown" && v.ownHire === "Owned").length,
      hired: enhancedIdlingData.filter(v => v.reason === "Breakdown" && v.ownHire === "Hired").length
    };
    const surplus = idleReasonsSummary ? {
      total: (idleReasonsSummary.owned?.surplus || 0) + (idleReasonsSummary.hired?.surplus || 0),
      owned: idleReasonsSummary.owned?.surplus || 0,
      hired: idleReasonsSummary.hired?.surplus || 0
    } : {
      total: enhancedIdlingData.filter(v => v.reason === "Surplus").length,
      owned: enhancedIdlingData.filter(v => v.reason === "Surplus" && v.ownHire === "Owned").length,
      hired: enhancedIdlingData.filter(v => v.reason === "Surplus" && v.ownHire === "Hired").length
    };
    return {
      total: totalVehicles,
      idle: {
        total: idle.length,
        owned: idle.filter(v => v.ownHire === "Owned").length,
        hired: idle.filter(v => v.ownHire === "Hired").length,
      },
      surplus,
      operational: {
        total: totalVehicles,
        owned: Math.round(totalVehicles * 0.5),
        hired: totalVehicles - Math.round(totalVehicles * 0.5),
        active: totalVehicles - idle.length
      },
      noWork,
      noOperator,
      breakdown
    };
  }, [enhancedIdlingData, idleReasonsSummary]);



  const getChartData = useCallback(() => {
    if (chartLevel === 1) {
      if (chartMode === 'overview') {
        const over6 = enhancedIdlingData.filter(v => v.agingHours >= 6).length;
        const under6 = stats.total - over6;
        
        const data = [
          { name: 'Idle ≥ 6 Hours', value: over6, color: COLORS.over6, key: 'over6' },
          { name: 'Idle < 6 Hours', value: under6, color: COLORS.under6, key: 'under6' }
        ].sort((a, b) => b.value - a.value);
        return {
          type: 'pie',
          title: `Fleet Idle Duration Overview (Total: ${stats.total} Vehicles)`,
          data
        };
      } else {
        const modeToStat = {
          'idle': 'idle',
          'nowork': 'noWork',
          'nooperator': 'noOperator',
          'breakdown': 'breakdown',
          'surplus': 'surplus'
        };
        const statKey = modeToStat[chartMode];
        const owned = stats[statKey].owned;
        const hired = stats[statKey].hired;
        const data = [
          { name: 'Owned', value: owned, color: COLORS.owned, key: 'owned' },
          { name: 'Hired', value: hired, color: COLORS.hired, key: 'hired' }
        ].sort((a, b) => b.value - a.value);
        const modeTitle = {
          'idle': 'Idle Vehicles',
          'nowork': 'No Work Front Vehicles',
          'nooperator': 'No Operator Vehicles',
          'breakdown': 'Breakdown Vehicles',
          'surplus': 'Surplus Vehicles'
        };
        
        return {
          type: 'bar',
          title: `${modeTitle[chartMode]} by Ownership`,
          data
        };
      }
    } else if (chartLevel === 2) {
      // Level 2: BAR CHART - Hired vs Owned for selected threshold OR duration breakdown
      if (chartMode === 'overview') {
        const thresholdFilter = chartFilters.idleThreshold;
        const targetVehicles = enhancedIdlingData.filter(v => 
          thresholdFilter === 'over6' ? v.agingHours >= 6 : v.agingHours < 6
        );
        
        const owned = targetVehicles.filter(v => v.ownHire === "Owned").length;
        const hired = targetVehicles.filter(v => v.ownHire === "Hired").length;
        
        const data = [
          { name: 'Owned', value: owned, color: COLORS.owned, key: 'owned' },
          { name: 'Hired', value: hired, color: COLORS.hired, key: 'hired' }
        ].sort((a, b) => b.value - a.value);
        return {
          type: 'bar',
          title: `${thresholdFilter === 'over6' ? 'Vehicles ≥ 6 Hours' : 'Vehicles < 6 Hours'} by Ownership`,
          data
        };
      } else {
        // Show idle duration breakdown for specific card mode
        const reasonMap = {
          'idle': null,
          'nowork': 'No Work Front',
          'nooperator': 'Operator Not Available',
          'breakdown': 'Breakdown',
          'surplus': 'Surplus'
        };
        
        const ownershipFilter = chartFilters.ownership;
        
        let targetVehicles = enhancedIdlingData;
        if (reasonMap[chartMode]) {
          targetVehicles = targetVehicles.filter(v => v.reason === reasonMap[chartMode]);
        } else if (chartMode === 'idle') {
          targetVehicles = targetVehicles.filter(v => v.status === 'Idle');
        }
        if (ownershipFilter) {
          targetVehicles = targetVehicles.filter(v => v.ownHire === ownershipFilter);
        }
        
        const over6 = targetVehicles.filter(v => v.agingHours >= 6).length;
        const under6 = targetVehicles.filter(v => v.agingHours < 6).length;
        
        const data = [
          { name: 'Idle ≥ 6 Hours', value: over6, color: COLORS.over6, key: 'over6' },
          { name: 'Idle < 6 Hours', value: under6, color: COLORS.under6, key: 'under6' }
        ].sort((a, b) => b.value - a.value); // ADDED: Sort descending
        
        return {
          type: 'bar',
          title: `${ownershipFilter || 'All'} - Idle Duration Breakdown`,
          data
        };
      }
    } else if (chartLevel === 3) {
      const reasonMap = {
        'idle': null,
        'nowork': 'No Work Front',
        'nooperator': 'Operator Not Available',
        'breakdown': 'Breakdown',
        'surplus': 'Surplus'
      };
      
      let targetVehicles = enhancedIdlingData;
      if (chartMode !== 'overview') {
        if (reasonMap[chartMode]) {
          targetVehicles = targetVehicles.filter(v => v.reason === reasonMap[chartMode]);
        } else if (chartMode === 'idle') {
          targetVehicles = targetVehicles.filter(v => v.status === 'Idle');
        }
      }
      if (chartFilters.idleThreshold) {
        targetVehicles = targetVehicles.filter(v => 
          chartFilters.idleThreshold === 'over6' ? v.agingHours >= 6 : v.agingHours < 6
        );
      }
      if (chartFilters.ownership) {
        targetVehicles = targetVehicles.filter(v => v.ownHire === chartFilters.ownership);
      }
      const categoryGroups = {};
      targetVehicles.forEach(v => {
        const category = v.type || 'Unknown';
        categoryGroups[category] = (categoryGroups[category] || 0) + 1;
      });
      
      const data = Object.entries(categoryGroups).map(([category, count]) => ({
        name: category,
        value: count,
        color: COLORS.category,
        key: category
      })).sort((a, b) => b.value - a.value);
      return {
        type: 'bar',
        title: `Vehicle Categories - ${chartFilters.ownership || 'All'} (${chartFilters.idleThreshold === 'over6' ? '≥6hrs' : chartFilters.idleThreshold === 'under6' ? '<6hrs' : 'All'})`,
        data
      };
    } else if (chartLevel === 4) {
      const reasonMap = {
        'idle': null,
        'nowork': 'No Work Front',
        'nooperator': 'Operator Not Available',
        'breakdown': 'Breakdown',
        'surplus': 'Surplus'
      };
      let targetVehicles = enhancedIdlingData;
      if (chartMode !== 'overview') {
        if (reasonMap[chartMode]) {
          targetVehicles = targetVehicles.filter(v => (v.reason || '').toLowerCase() === reasonMap[chartMode].toLowerCase());
        } else if (chartMode === 'idle') {
          targetVehicles = targetVehicles.filter(v => v.status === 'Idle');
        }
      }
      
      if (chartFilters.idleThreshold) {
        targetVehicles = targetVehicles.filter(v => 
          chartFilters.idleThreshold === 'over6' ? v.agingHours >= 6 : v.agingHours < 6
        );
      }
      if (chartFilters.ownership) {
        targetVehicles = targetVehicles.filter(v => v.ownHire === chartFilters.ownership);
      }
      if (chartFilters.category) {
        targetVehicles = targetVehicles.filter(v => v.type === chartFilters.category);
      }
      const sortedVehicles = targetVehicles
        .sort((a, b) => b.agingHours - a.agingHours)
        .slice(0, 15);
      const data = sortedVehicles.map(v => ({
        name: v.vehicleName || v.equipmentNumber,
        value: Math.round(v.agingHours * 10) / 10,
        color: COLORS.equipment,
        key: v.id
      }));
      return {
        type: 'bar',
        title: `Individual Equipment - ${chartFilters.category || 'All Categories'} (Top 15 by Idle Hours)`,
        data
      };
    }

    return { type: 'bar', title: 'No Data', data: [] };
  }, [chartLevel, chartFilters, enhancedIdlingData, stats.total, chartMode, stats]);

  const handleChartClick = useCallback((data) => {
    const newFilters = { ...chartFilters };
    let breadcrumbItem = '';
    if (chartLevel === 1) {
      if (data.key === 'over6' || data.key === 'under6') {
        newFilters.idleThreshold = data.key;
        breadcrumbItem = data.name;
      } else if (data.key === 'owned' || data.key === 'hired') {
        newFilters.ownership = data.key === 'owned' ? 'Owned' : 'Hired';
        breadcrumbItem = data.name;
      }
      setChartLevel(2);
    } else if (chartLevel === 2) {
      if (data.key === 'owned' || data.key === 'hired') {
        newFilters.ownership = data.key === 'owned' ? 'Owned' : 'Hired';
        breadcrumbItem = data.name;
        setChartLevel(3);
      } else if (data.key === 'over6' || data.key === 'under6') {
        newFilters.idleThreshold = data.key;
        breadcrumbItem = data.name;
        setChartLevel(3);
      }
    } else if (chartLevel === 3) {
      newFilters.category = data.key;
      breadcrumbItem = data.name;
      setChartLevel(4);
    } else if (chartLevel === 4) {
      newFilters.equipment = data.key;
      breadcrumbItem = data.name;
      scrollToTable();
    }
    setChartFilters(newFilters);
    if (breadcrumbItem) {
      setChartBreadcrumb(prev => [...prev, breadcrumbItem]);
    }
  }, [chartLevel, chartFilters]);

  const scrollToTable = () => {
    setTimeout(() => {
      const tableElement = document.getElementById('vehicles-table');
      if (tableElement) {
        tableElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  };

  const handleCardClick = useCallback((cardType) => {
    setChartMode(cardType);
    setChartLevel(1);
    setChartFilters({});
    let breadcrumbItem = '';
    switch (cardType) {
      case 'idle':
        breadcrumbItem = 'Idle Vehicles Analysis';
        break;
      case 'nowork':
        breadcrumbItem = 'No Work Front Analysis';
        break;
      case 'nooperator':
        breadcrumbItem = 'No Operator Analysis';
        break;
      case 'breakdown':
        breadcrumbItem = 'Breakdown Analysis';
        break;
      case 'surplus':
        breadcrumbItem = 'Surplus Analysis';
        break;
      default:
        breadcrumbItem = 'Fleet Overview';
    }
    setChartBreadcrumb(['Fleet Overview', breadcrumbItem]);
    setTimeout(() => {
      const chartElement = document.getElementById('analytics-chart');
      if (chartElement) {
        chartElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  }, []);

  const clearChartFilters = useCallback(() => {
    setChartMode('overview');
    setChartLevel(1);
    setChartFilters({});
    setChartBreadcrumb(['Fleet Overview']);
  }, []);

  const navigateToBreadcrumb = useCallback((index) => {
    if (index === 0) {
      clearChartFilters();
    } else {
      const newBreadcrumb = chartBreadcrumb.slice(0, index + 1);
      setChartBreadcrumb(newBreadcrumb);
      setChartLevel(index + 1);
      const newFilters = {};
      if (index >= 1 && chartFilters.idleThreshold) {
        newFilters.idleThreshold = chartFilters.idleThreshold;
      }
      if (index >= 2 && chartFilters.ownership) {
        newFilters.ownership = chartFilters.ownership;
      }
      if (index >= 3 && chartFilters.category) {
        newFilters.category = chartFilters.category;
      }
      setChartFilters(newFilters);
    }
  }, [chartBreadcrumb, chartFilters, clearChartFilters]);

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-xl">
          <p className="font-semibold text-gray-900 mb-2">{`${label}: ${data.value}`}</p>
          <div className="mt-2 pt-2 border-t">
            <p className="text-xs text-blue-600 font-medium">
              {chartLevel < 4 ? 'Click to drill down' : 'Click to view in table'}
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  const CustomPieTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-4 border border-gray-200 rounded-lg shadow-xl">
          <p className="font-semibold text-gray-900 mb-2">{`${data.name}: ${data.value}`}</p>
          <div className="mt-2 pt-2 border-t">
            <p className="text-xs text-blue-600 font-medium">
              Click to drill down
            </p>
          </div>
        </div>
      );
    }
    return null;
  };

  const totalPages = useMemo(() => Math.ceil(filteredTableData.length / itemsPerPage), [filteredTableData.length, itemsPerPage]);
  const currentTableData = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredTableData.slice(startIndex, endIndex);
  }, [filteredTableData, currentPage, itemsPerPage]);

  const getExportData = () => {
    const maxExport = parseInt(customExportCount) || filteredTableData.length;
    return filteredTableData.slice(0, maxExport);
  };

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

  const exportToCSV = (data, filename) => {
    const headers = [
      'Vehicle ID', 'Vehicle Name', 'Equipment Number', 'Type', 'Own/Hire', 'Status',
      'Reason', 'Project', 'Date', 'Idling Hours', 'Assigned Hours', 'Client ID'
    ];
    const csvData = data.map(item => [
      item.id, item.vehicleName, item.equipmentNumber, item.type, item.ownHire,
      item.status, item.reason || 'N/A', item.project || 'N/A',
      item.idleSince.split('T')[0], item.idlingHoursDisplay, item.assignedHours, item.clientId
    ]);
    const csvContent = [headers, ...csvData]
      .map(row => row.map(field => `"${field}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    downloadFile(blob, filename);
  };

  const exportToHTML = (data, filename) => {
    const tableRows = data.map(item => `
      <tr>
        <td>${item.id}</td>
        <td>${item.vehicleName}</td>
        <td>${item.equipmentNumber}</td>
        <td>${item.type}</td>
        <td>${item.ownHire}</td>
        <td>${item.status}</td>
        <td>${item.reason || 'N/A'}</td>
        <td>${item.project || 'N/A'}</td>
        <td>${item.idleSince.split('T')[0]}</td>
        <td>${item.idlingHoursDisplay}</td>
        <td>${item.assignedHours}</td>
        <td>${item.clientId}</td>
      </tr>`).join('');
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Fleet Idle Vehicle Report</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          h1 { color: #3b82f6; text-align: center; }
          .header-info { background: #f3f4f6; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          th { background-color: #3b82f6; color: white; }
          tr:nth-child(even) { background-color: #f9f9f9; }
          .summary { background: #ecfdf5; padding: 15px; border-radius: 5px; margin-bottom: 20px; }
        </style>
      </head>
      <body>
        <hkeyboard_arrow_right
        <h1>Fleet Idle Vehicle Report</h1>
        <div class="header-info">
          <p><strong>Report Generated:</strong> ${new Date().toLocaleString()}</p>
          <p><strong>Date:</strong> ${selectedDate}</p>
          <p><strong>Total Records:</strong> ${data.length}</p>
        </div>
        <div class="summary">
          <h3>Summary Statistics:</h3>
          <p><strong>Total Idle Vehicles:</strong> ${data.length}</p>
          <p><strong>Average Idle Hours:</strong> ${(data.reduce((sum, item) => sum + item.agingHours, 0) / data.length).toFixed(2)} hours</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>Vehicle ID</th>
              <th>Vehicle Name</th>
              <th>Equipment Number</th>
              <th>Type</th>
              <th>Own/Hire</th>
              <th>Status</th>
              <th>Reason</th>
              <th>Project</th>
              <th>Date</th>
              <th>Idling Hours</th>
              <th>Assigned Hours</th>
              <th>Client ID</th>
            </tr>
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
      
      const worksheet_data = [
        ['Fleet Idle Vehicle Report'],
        [`Report Generated: ${new Date().toLocaleString()}`],
        [`Date: ${selectedDate}`],
        [`Total Records: ${data.length}`],
        [],
        ['Summary Statistics:'],
        [`Total Idle Vehicles: ${data.length}`],
        [`Average Idle Hours: ${(data.reduce((sum, item) => sum + item.agingHours, 0) / data.length).toFixed(2)} hours`],
        [],
        ['Vehicle ID', 'Vehicle Name', 'Equipment Number', 'Type', 'Own/Hire', 'Status',
          'Reason', 'Project', 'Date', 'Idling Hours', 'Assigned Hours', 'Client ID'],
        ...data.map(item => [
          item.id, item.vehicleName, item.equipmentNumber, item.type, item.ownHire,
          item.status, item.reason || 'N/A', item.project || 'N/A',
          item.idleSince.split('T')[0], item.idlingHoursDisplay, item.assignedHours, item.clientId
        ])
      ];

      const worksheet = XLSX.utils.aoa_to_sheet(worksheet_data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Fleet Report');
      XLSX.writeFile(workbook, filename);
      
    } catch (error) {
      console.error('XLS export error:', error);
      alert('XLS export failed. Please install: npm install xlsx');
    }
  };

  const handleExport = async () => {
    const exportData = getExportData();
    
    if (exportData.length === 0) {
      alert('No data available to export.');
      return;
    }

    setIsExporting(true);
    
    try {
      const timestamp = new Date().toISOString().split('T')[0];
      let filename;
      
      switch (selectedExportFormat) {
        case 'csv':
          filename = `fleet-idle-vehicles-${timestamp}.csv`;
          exportToCSV(exportData, filename);
          break;
        case 'html':
          filename = `fleet-idle-vehicles-${timestamp}.html`;
          exportToHTML(exportData, filename);
          break;
        case 'xls':
          filename = `fleet-idle-vehicles-${timestamp}.xlsx`;
          await exportToXLS(exportData, filename);
          break;
        default:
          throw new Error('Invalid export format selected');
      }
      
      alert(`Export completed successfully! File: ${filename} (${exportData.length} records)`);
      setShowExportModal(false);
      
    } catch (error) {
      console.error('Export error:', error);
      alert('Export failed: ' + error.message);
    } finally {
      setIsExporting(false);
    }
  };

  // Export Modal Component with custom count
  const ExportModal = () => (
    <div className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 ${showExportModal ? 'block' : 'hidden'}`}>
      <div className="bg-white rounded-lg p-6 w-96 max-w-md mx-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Data</h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Export Count:
            </label>
            <input
              type="number"
              min="1"
              max={filteredTableData.length}
              placeholder={`Max: ${filteredTableData.length}`}
              value={customExportCount}
              onChange={(e) => setCustomExportCount(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <p className="text-xs text-gray-500 mt-1">
              Leave empty to export all {filteredTableData.length} filtered records
            </p>
          </div>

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
                    checked={selectedExportFormat === format.value}
                    onChange={(e) => setSelectedExportFormat(e.target.value)}
                    className="text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm">{format.icon} {format.label}</span>
                </label>
              ))}
            </div>
          </div>
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-sm text-blue-700">
              <strong>Records to export:</strong> {parseInt(customExportCount) || filteredTableData.length} vehicles
            </p>
            <p className="text-xs text-blue-600 mt-1">
              Date: {selectedDate}
            </p>
          </div>
        </div>
        
        <div className="flex space-x-3 mt-6">
          <button
            onClick={handleExport}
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
            onClick={() => {
              setShowExportModal(false);
              setCustomExportCount('');
            }}
            disabled={isExporting}
            className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors text-sm font-medium"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );

  // Event handlers
  const handleAlertReasonAssignment = useCallback((vehicleId, date, hours, reason) => {
    setAlertReasonAssignments((prev) => ({
      ...prev,
      [vehicleId]: { date, hours, reason }
    }));
  }, []);

// const refreshIdleReasonsSummary = useCallback(async () => {
//   setLoadingSummary(true);
//   try {
//     const token = localStorage.getItem('accessToken');
//     if (!token) {
//       setLoadingSummary(false);
//       return;
//     }
    
//     if (ApiService.isTokenExpired()) {
//       ApiService.clearAuthData();
//       window.location.href = '/login';
//       setLoadingSummary(false);
//       return;
//     }

//     console.log('Refreshing idle reasons summary for date:', selectedDate);
//     const summaryData = await ApiService.getIdleReasonsSummary(selectedDate);
//     console.log('Idle reasons summary retrieved:', summaryData);
    
//     setIdleReasonsSummary(summaryData);
//   } catch (error) {
//     console.error('Failed to fetch idle reasons summary:', error);
//     setIdleReasonsSummary(null);
//   } finally {
//     setLoadingSummary(false);
//   }
// }, [selectedDate]);


const refreshIdleReasonsSummary = useCallback(async () => {
  setLoadingSummary(true);
  try {
    const token = localStorage.getItem('accessToken');
    if (!token) {
      setLoadingSummary(false);
      return;
    }
    
    if (ApiService.isTokenExpired()) {
      ApiService.clearAuthData();
      window.location.href = '/login';
      setLoadingSummary(false);
      return;
    }

    console.log('Refreshing idle reasons summary for date:', selectedDate);
    // Use the correct date format - toDDMMYYYY instead of selectedDate directly
    const formattedDate = toDDMMYYYY(selectedDate);
    const summaryData = await ApiService.getIdleReasonsSummary(formattedDate, formattedDate);
    console.log('Idle reasons summary retrieved:', summaryData);
    
    setIdleReasonsSummary(summaryData);
  } catch (error) {
    console.error('Failed to fetch idle reasons summary:', error);
    setIdleReasonsSummary(null);
  } finally {
    setLoadingSummary(false);
  }
}, [selectedDate]);


const handleUpdateAlertReason = useCallback(async (vehicleId) => {
  const { date, hours, reason } = alertReasonAssignments[vehicleId] || {};
  if (!date || reason === undefined || hours === undefined) {
    alert("Please select a date, hours, and a reason.");
    return;
  }

  try {
    const vehicle = idlingData.find(v => v.id === vehicleId);
    if (!vehicle) {
      alert("Vehicle not found!");
      return;
    }

    const updateData = {
      id: vehicle.originalData?.id,
      createdAt: vehicle.originalData?.createdAt,
      updatedAt: new Date().toISOString(),
      isActive: true,
      vehicleName: vehicle.vehicleName,
      vehicleCategory: vehicle.type,
      idlingHours: vehicle.idlingHoursDisplay,
      project: vehicle.project || "",
      ownedOrHired: vehicle.ownHire,
      date: date,
      assignedHours: hours.toString(),
      assignedReason: reason,
      clientId: vehicle.originalData?.clientId || "MEIL-5432"
    };

    console.log('Sending update data:', updateData);
    
    await ApiService.updateIdleReason(updateData);
    
    setAlertReasonAssignments(prev => ({
      ...prev,
      [vehicleId]: { date, hours, reason }
    }));
      await refreshIdleReasonsSummary();
    fetchIdlingData(selectedDate);
    
    alert("Reason assigned successfully! Data refreshed.");
    
  } catch (error) {
    console.error("Failed to update reason:", error);
    alert("Failed to update reason. Please try again.");
  }
}, [alertReasonAssignments, idlingData, selectedDate]);
useEffect(() => {

}, [alertReasonAssignments]);


useEffect(() => {
  const loadSummary = async () => {
    const summaryData = await fetchIdleReasonsSummary(selectedDate);
    setIdleReasonsSummary(summaryData);
  };
  
  loadSummary();
}, [selectedDate]);



useEffect(() => {
  const initialAssignments = {};
  idlingData.forEach(vehicle => {
    if (vehicle.assignedReason && vehicle.assignedHours && vehicle.date) {
      initialAssignments[vehicle.id] = {
        reason: vehicle.assignedReason,
        hours: parseInt(vehicle.assignedHours) || 0,
        date: vehicle.date
      };
    }
  });
  setAlertReasonAssignments(initialAssignments);
}, [idlingData]);

  const toggleAlertRowExpand = useCallback((vehicleId) => {
    setExpandedAlertRows(prev => ({
      ...prev,
      [vehicleId]: !prev[vehicleId]
    }));
  }, []);

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
  };

  const handleItemsPerPageChange = (e) => {
    setItemsPerPage(Number(e.target.value));
    setCurrentPage(1);
  };

  if (loading && idlingData.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 p-6 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading vehicle data...</p>
        </div>
      </div>
    );
  }

  const currentChartData = getChartData();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Fleet Analytics Dashboard</h1>
          <p className="text-gray-600">Comprehensive fleet monitoring and analytics platform</p>
          
          {error && idlingData.length > 0 && (
            <div className="mt-4 bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
              <strong className="font-bold">Warning: </strong>
              <span className="block sm:inline">API connection failed. Showing sample data. {error}</span>
            </div>
          )}

          {error && idlingData.length === 0 && (
            <div className="mt-4 bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded">
              <strong className="font-bold">No Data: </strong>
              <span className="block sm:inline">{error}</span>
            </div>
          )}
          
          <div className="mt-4">
            <label htmlFor="selected-date" className="block text-sm font-medium text-gray-700 mb-2">
              Select Date
            </label>
            <input
              type="date"
              id="selected-date"
              value={selectedDate}
              // max={formatDate(new Date())}
              max={formatDate(new Date(Date.now() - 24 * 60 * 60 * 1000))}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <p className="mt-1 text-xs text-gray-500">Default date is yesterday</p>
          </div>
        </div>

        {/* Main Dashboard Cards */}
       
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <button
            onClick={() => navigate("/dashboard/utilization/daily-log")}
            className="p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left bg-gradient-to-br from-blue-500 to-blue-600 text-white"
          >
            <div className="flex items-center justify-between mb-4">
              <Car size={32} />
              <span className="text-3xl font-bold">{stats.idle.total}</span>
            </div>
            <h3 className="text-lg font-semibold mb-1">Idle Vehicles</h3>
            <div className="flex justify-between text-blue-100 text-sm">
              <span>Own: {stats.idle.owned}</span>
              <span>Hire: {stats.idle.hired}</span>
            </div>
          </button>
          <button
            onClick={() => navigate("/dashboard/utilization/daily-log")}
            className="p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left bg-gradient-to-br from-orange-500 to-orange-600 text-white"
          >
            <div className="flex items-center justify-between mb-4">
              <Package size={32} />
              <span className="text-3xl font-bold">{stats.noWork.total}</span>
            </div>
            <h3 className="text-lg font-semibold mb-1">No Work Front</h3>
            <div className="flex justify-between text-orange-100 text-sm">
              <span>Own: {stats.noWork.owned}</span>
              <span>Hire: {stats.noWork.hired}</span>
            </div>
          </button>
          <button
            onClick={() => navigate("/dashboard/utilization/daily-log")}
            className="p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left bg-gradient-to-br from-purple-500 to-purple-600 text-white"
          >
            <div className="flex items-center justify-between mb-4">
              <UserX size={32} />
              <span className="text-3xl font-bold">{stats.noOperator.total}</span>
            </div>
            <h3 className="text-lg font-semibold mb-1">No Operator</h3>
            <div className="flex justify-between text-purple-100 text-sm">
              <span>Own: {stats.noOperator.owned}</span>
              <span>Hire: {stats.noOperator.hired}</span>
            </div>
          </button>
          <button
            onClick={() => navigate("/dashboard/utilization/daily-log")}
            className="p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left bg-gradient-to-br from-red-500 to-red-600 text-white"
          >
            <div className="flex items-center justify-between mb-4">
              <Wrench size={32} />
              <span className="text-3xl font-bold">{stats.breakdown.total}</span>
            </div>
            <h3 className="text-lg font-semibold mb-1">Breakdown</h3>
            <div className="flex justify-between text-red-100 text-sm">
              <span>Own: {stats.breakdown.owned}</span>
              <span>Hire: {stats.breakdown.hired}</span>
            </div>
          </button>
          <button
            disabled
            className="p-6 rounded-xl shadow-lg text-left bg-gradient-to-br from-green-500 to-green-600 text-white opacity-60 cursor-not-allowed"
            style={{ pointerEvents: "none" }}
          >
            <div className="flex items-center justify-between mb-4">
              <Package size={32} />
              <span className="text-3xl font-bold">{stats.surplus.total}</span>
            </div>
            <h3 className="text-lg font-semibold mb-1">Surplus</h3>
            <div className="flex justify-between text-green-100 text-sm">
              <span>Own: {stats.surplus.owned}</span>
              <span>Hire: {stats.surplus.hired}</span>
            </div>
          </button>
        </div>


             {/* <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
  <button
    onClick={() => handleCardClick("idle")}
    className="p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left bg-gradient-to-br from-blue-500 to-blue-600 text-white"
  >
    <div className="flex items-center justify-between mb-4">
      <Car size={32} />
      <span className="text-3xl font-bold">{stats.idle.total}</span>
    </div>
    <h3 className="text-lg font-semibold mb-1">Idle Vehicles</h3>
    <div className="flex justify-between text-blue-100 text-sm">
      <span>Own: {stats.idle.owned}</span>
      <span>Hire: {stats.idle.hired}</span>
    </div>
  </button>

  <button
    onClick={() => handleCardClick("nowork")}
    className="p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left bg-gradient-to-br from-orange-500 to-orange-600 text-white"
  >
    <div className="flex items-center justify-between mb-4">
      <Package size={32} />
      <span className="text-3xl font-bold">{stats.noWork.total}</span>
    </div>
    <h3 className="text-lg font-semibold mb-1">No Work Front</h3>
    <div className="flex justify-between text-orange-100 text-sm">
      <span>Own: {stats.noWork.owned}</span>
      <span>Hire: {stats.noWork.hired}</span>
    </div>
  </button>

  <button
    onClick={() => handleCardClick("nooperator")}
    className="p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left bg-gradient-to-br from-purple-500 to-purple-600 text-white"
  >
    <div className="flex items-center justify-between mb-4">
      <UserX size={32} />
      <span className="text-3xl font-bold">{stats.noOperator.total}</span>
    </div>
    <h3 className="text-lg font-semibold mb-1">No Operator</h3>
    <div className="flex justify-between text-purple-100 text-sm">
      <span>Own: {stats.noOperator.owned}</span>
      <span>Hire: {stats.noOperator.hired}</span>
    </div>
  </button>

  <button
    onClick={() => handleCardClick("breakdown")}
    className="p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left bg-gradient-to-br from-red-500 to-red-600 text-white"
  >
    <div className="flex items-center justify-between mb-4">
      <Wrench size={32} />
      <span className="text-3xl font-bold">{stats.breakdown.total}</span>
    </div>
    <h3 className="text-lg font-semibold mb-1">Breakdown</h3>
    <div className="flex justify-between text-red-100 text-sm">
      <span>Own: {stats.breakdown.owned}</span>
      <span>Hire: {stats.breakdown.hired}</span>
    </div>
  </button>

  <button
    onClick={() => handleCardClick("surplus")}
    className="p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left bg-gradient-to-br from-green-500 to-green-600 text-white"
  >
    <div className="flex items-center justify-between mb-4">
      <Package size={32} />
      <span className="text-3xl font-bold">{stats.surplus.total}</span>
    </div>
    <h3 className="text-lg font-semibold mb-1">Surplus</h3>
    <div className="flex justify-between text-green-100 text-sm">
      <span>Own: {stats.surplus.owned}</span>
      <span>Hire: {stats.surplus.hired}</span>
    </div>
  </button>
</div> */}

        {/* Dynamic Analytics Chart */}
        <div id="analytics-chart" className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">{currentChartData.title}</h2>
              <p className="text-gray-600">Interactive drill-down analytics (Level {chartLevel}/4) - Sorted High to Low</p>
            </div>
            <div className="flex items-center space-x-2 text-sm">
              {chartBreadcrumb.map((crumb, index) => (
                <div key={index} className="flex items-center">
                  {index > 0 && <span className="text-gray-400 mx-2">/</span>}
                  <button
                    onClick={() => navigateToBreadcrumb(index)}
                    className={`px-3 py-1 rounded-md transition-colors ${
                      index === chartBreadcrumb.length - 1
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:text-blue-600'
                    }`}
                  >
                    {crumb}
                  </button>
                </div>
              ))}
              {chartBreadcrumb.length > 1 && (
                <button
                  onClick={clearChartFilters}
                  className="ml-4 px-3 py-1 bg-gray-100 text-gray-600 rounded-md hover:bg-gray-200 transition-colors"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Chart */}
          <div className="h-80">
            {currentChartData.data.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Data Available</h3>
                  <p className="text-sm text-gray-500">Select a different date or check your filters</p>
                </div>
              </div>
            ) : (
              currentChartData.type === 'pie' ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={currentChartData.data}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={110}
                      label={({ name, value }) => `${name} (${value})`}
                      onClick={handleChartClick}
                    >
                      {currentChartData.data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Legend />
                    <Tooltip content={<CustomPieTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={currentChartData.data} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fontSize: 12 }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar 
                      dataKey="value" 
                      radius={[4, 4, 0, 0]}
                      cursor="pointer"
                      onClick={handleChartClick}
                    >
                      {currentChartData.data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )
            )}
          </div>

          {/* Active Filters Display */}
          {Object.keys(chartFilters).length > 0 && (
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h4 className="text-sm font-medium text-blue-800 mb-2">Active Filters:</h4>
              <div className="flex flex-wrap gap-2">
                {Object.entries(chartFilters).map(([key, value]) => (
                  <span key={key} className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                    {key === 'idleThreshold' && (value === 'over6' ? 'Idle ≥ 6 Hours' : 'Idle < 6 Hours')}
                    {key === 'ownership' && `${value} Vehicles`}
                    {key === 'category' && `Category: ${value}`}
                    {key === 'equipment' && `Equipment Selected`}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600 bg-gray-50 border border-gray-200 rounded-lg p-3">
              💡 <strong>Tip:</strong> Navigate through 4 levels: Duration → Ownership → Category → Equipment. 
              Charts are sorted from highest to lowest values for better insights.
            </p>
          </div>
        </div>

        {/* Enhanced Vehicles Table with Sorting */}
        <div id="vehicles-table" className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">
            {Object.keys(chartFilters).length > 0 ? 'Filtered Vehicle Overview' : 'Idle Vehicles Overview'}
          </h2>

          {/* Filters */}
          <div className="mb-6 flex flex-wrap gap-4 items-end">
            <div className="flex-1 min-w-[200px]">
              <label htmlFor="search-main" className="block text-sm font-medium text-gray-700 mb-1">
                Search Equipment
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  id="search-main"
                  placeholder="Search by name, type, or project..."
                  value={mainSearchTerm}
                  onChange={(e) => {
                    setMainSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
            
            <div className="flex-1 min-w-[150px]">
              <label htmlFor="filter-ownership" className="block text-sm font-medium text-gray-700 mb-1">
                Ownership
              </label>
              <select
                id="filter-ownership"
                value={filterOwnership}
                onChange={(e) => {
                  setFilterOwnership(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                <option value="All">All Ownerships</option>
                <option value="Owned">Owned</option>
                <option value="Hired">Hired</option>
              </select>
            </div>
            
            <div className="flex-1 min-w-[150px]">
              <label htmlFor="filter-equipment-type" className="block text-sm font-medium text-gray-700 mb-1">
                Equipment Type
              </label>
              <select
                id="filter-equipment-type"
                value={equipmentTypeFilter}
                onChange={(e) => {
                  setEquipmentTypeFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                {uniqueEquipmentTypes.map((type) => (
                  <option key={type} value={type}>
                    {type === "All" ? "All Equipment Types" : type}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="flex-1 min-w-[150px]">
              <label htmlFor="filter-top-low" className="block text-sm font-medium text-gray-700 mb-1">
                Aging Filter
              </label>
              <select
                id="filter-top-low"
                value={filterTopLow}
                onChange={(e) => {
                  setFilterTopLow(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              >
                <option value="All">All Aging</option>
                <option value="Top 5">Top 5 Aging</option>
                <option value="Low 5">Low 5 Aging</option>
              </select>
            </div>
            
            <div className="flex items-center space-x-2">
              <button 
                onClick={() => {
                  setFilterOwnership("All");
                  setEquipmentTypeFilter("All");
                  setMainSearchTerm("");
                  setFilterTopLow("All");
                  setCurrentPage(1);
                }}
                className="flex items-center space-x-1 px-4 py-2 text-blue-600 hover:text-blue-800 text-sm font-medium bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
              >
                <Eye className="w-4 h-4" />
                <span>View All ({enhancedIdlingData.length})</span>
              </button>
              
              <button 
                onClick={() => setShowExportModal(true)}
                disabled={loading || filteredTableData.length === 0}
                className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm font-medium"
              >
                <Download className="w-4 h-4" />
                <span>Export ({filteredTableData.length})</span>
              </button>
            </div>
          </div>

          {/* Pagination Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 space-y-4 sm:space-y-0">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-700">Records per page:</span>
              <select
                value={itemsPerPage}
                onChange={handleItemsPerPageChange}
                className="px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
              <span className="text-sm text-gray-700">
                Showing {((currentPage - 1) * itemsPerPage) + 1} to {Math.min(currentPage * itemsPerPage, filteredTableData.length)} of {filteredTableData.length} results
              </span>
            </div>
            
            {totalPages > 1 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Previous
                </button>
                {[...Array(Math.min(5, totalPages))].map((_, index) => {
                  const pageNumber = index + 1;
                  return (
                    <button
                      key={pageNumber}
                      onClick={() => handlePageChange(pageNumber)}
                      className={`px-4 py-2 rounded-lg transition-colors ${
                        currentPage === pageNumber 
                          ? "bg-blue-500 text-white" 
                          : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                      }`}
                    >
                      {pageNumber}
                    </button>
                  );
                })}
                <button
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </div>

          {/* Enhanced Table with Sorting */}
          <div className="overflow-x-auto rounded-lg shadow">
            {currentTableData.length === 0 ? (
              <div className="p-12 text-center">
                <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Vehicles Found</h3>
                <p className="text-sm text-gray-500">
                  {Object.keys(chartFilters).length > 0 
                    ? 'No vehicles match the current chart filters and table filters.'
                    : 'No idle vehicles found for the selected date. Try adjusting your date or filters.'
                  }
                </p>
                <button 
                  onClick={() => {
                    setFilterOwnership("All");
                    setEquipmentTypeFilter("All");
                    setMainSearchTerm("");
                    setFilterTopLow("All");
                    clearChartFilters();
                    setCurrentPage(1);
                  }}
                  className="mt-4 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <table className="min-w-full leading-normal">
                <thead>
                  <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                    <th 
                      className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-200"
                      onClick={() => handleSort('vehicleName')}
                    >
                      <div className="flex items-center">
                        Vehicle Name
                        <ArrowUpDown className={`w-3 h-3 ml-1 ${sortField === 'vehicleName' ? 'text-blue-600' : 'text-gray-400'}`} />
                      </div>
                    </th>
                    <th 
                      className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-200"
                      onClick={() => handleSort('type')}
                    >
                      <div className="flex items-center">
                        Type
                        <ArrowUpDown className={`w-3 h-3 ml-1 ${sortField === 'type' ? 'text-blue-600' : 'text-gray-400'}`} />
                      </div>
                    </th>
                    <th 
                      className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-200"
                      onClick={() => handleSort('ownHire')}
                    >
                      <div className="flex items-center">
                        Own/Hire
                        <ArrowUpDown className={`w-3 h-3 ml-1 ${sortField === 'ownHire' ? 'text-blue-600' : 'text-gray-400'}`} />
                      </div>
                    </th>
                    <th 
                      className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-200"
                      onClick={() => handleSort('project')}
                    >
                      <div className="flex items-center">
                        Project
                        <ArrowUpDown className={`w-3 h-3 ml-1 ${sortField === 'project' ? 'text-blue-600' : 'text-gray-400'}`} />
                      </div>
                    </th>
                    <th 
                      className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-200"
                      onClick={() => handleSort('createdAt')}
                    >
                      <div className="flex items-center">
                        Date (Idle Since)
                        <ArrowUpDown className={`w-3 h-3 ml-1 ${sortField === 'createdAt' ? 'text-blue-600' : 'text-gray-400'}`} />
                      </div>
                    </th>
                    {/* <th 
                      className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-200"
                      onClick={() => handleSort('project')}
                    >
                      <div className="flex items-center">
                        Project
                        <ArrowUpDown className={`w-3 h-3 ml-1 ${sortField === 'project' ? 'text-blue-600' : 'text-gray-400'}`} />
                      </div>
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Date (Idle Since)
                    </th> */}
                    <th 
                      className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider cursor-pointer hover:bg-gray-200"
                      onClick={() => handleSort('agingHours')}
                    >
                      <div className="flex items-center">
                        Idling Hours
                        <ArrowUpDown className={`w-3 h-3 ml-1 ${sortField === 'agingHours' ? 'text-blue-600' : 'text-gray-400'}`} />
                      </div>
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Reason
                    </th>
                    <th className="px-5 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Reason
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {currentTableData.map((vehicle) => [
                    <tr key={vehicle.id} className="bg-white hover:bg-gray-50">
                      <td className="px-5 py-5 border-b border-gray-200 text-sm">{vehicle.vehicleName}</td>
                      <td className="px-5 py-5 border-b border-gray-200 text-sm">{vehicle.type}</td>
                      <td className="px-5 py-5 border-b border-gray-200 text-sm">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${vehicle.ownHire === 'Owned' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                          }`}>{vehicle.ownHire}</span>
                      </td>
                      <td className="px-5 py-5 border-b border-gray-200 text-sm">{vehicle.project || "N/A"}</td>
                      <td className="px-5 py-5 border-b border-gray-200 text-sm">{vehicle.idleSince ? formatDate(vehicle.idleSince) : selectedDate}</td>
                      <td className="px-5 py-5 border-b border-gray-200 text-sm">
                        <div className="flex items-center gap-1">
                          <span className="text-gray-900 whitespace-no-wrap">{vehicle.idlingHoursDisplay}</span>
                          {vehicle.agingHours >= DAILY_IDLE_THRESHOLD_HOURS && (
                            <AlertTriangle size={18} className="text-red-500" />
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-5 border-b border-gray-200 text-sm">
                        <span className="relative inline-block px-3 py-1 font-semibold text-orange-900 leading-tight">
                          <span aria-hidden className="absolute inset-0 bg-orange-200 opacity-50 rounded-full"></span>
                          <span className="relative">{vehicle.status}</span>
                        </span>
                      </td>
                      {/* <td className="px-5 py-5 border-b border-gray-200 text-sm">
                        <span className="relative inline-block px-3 py-1 font-semibold text-orange-900 leading-tight">
                          <span aria-hidden className="absolute inset-0 bg-orange-200 opacity-50 rounded-full"></span>
                          <span className="relative">{vehicle.status}</span>
                        </span>
                      </td>
                      <td className="px-5 py-5 border-b border-gray-200 text-sm">
                        <p className="text-gray-900 whitespace-no-wrap">{vehicle.reason || "Unassigned"}</p>
                      </td> */}
                      <td className="px-5 py-5 border-b border-gray-200 text-sm">
                        <p className="text-gray-900 whitespace-no-wrap">{vehicle.project || "N/A"}</p>
                      </td>
                      {/* <td className="px-5 py-5 border-b border-gray-200 text-sm">
                        <p className="text-gray-900 whitespace-no-wrap">{selectedDate}</p>
                      </td> */}
                      {/* <td className="px-5 py-5 border-b border-gray-200 text-sm">
                        <div className="flex items-center gap-1">
                          <span className="text-gray-900 whitespace-no-wrap">{vehicle.idlingHoursDisplay}</span>
                          {vehicle.agingHours >= DAILY_IDLE_THRESHOLD_HOURS && (
                            <AlertTriangle 
                              size={18} 
                              className="text-red-500" 
                              title={`Idle for ${vehicle.idlingHoursDisplay}, exceeding ${DAILY_IDLE_THRESHOLD_HOURS} hours threshold`} 
                            />
                          )}
                        </div>
                      </td> */}
                      <td className="px-5 py-5 border-b border-gray-200 text-center text-sm">
                        <button
                  onClick={() => setExpandedAlertRows(prev => ({ ...prev, [vehicle.id]: !prev[vehicle.id] }))}
                          className="inline-flex items-center px-3 py-1 bg-blue-100 text-blue-700 rounded-md hover:bg-blue-200 transition-colors text-xs font-medium"
                        >
                          {expandedAlertRows[vehicle.id] ? "Collapse" : "Manage"}
                          {expandedAlertRows[vehicle.id] ? <ChevronUp size={14} className="ml-1" /> : <ChevronDown size={14} className="ml-1" />}
                        </button>
                      </td>
                    </tr>,
                    ...(expandedAlertRows[vehicle.id] ? [
                      <tr key={`${vehicle.id}-expanded`} className="bg-gray-50 border-b border-gray-200">
                        <td colSpan="9" className="p-4">
                          <div className="bg-white p-4 rounded-lg shadow-inner">
                            <h5 className="font-semibold text-gray-800 mb-3">Manage Alert for {vehicle.equipmentNumber}</h5>
                            <div className="flex flex-wrap gap-3 items-center">
                              <label className="text-sm text-gray-700">Assign New Reason:</label>
                              
                              <input
                                type="date"
                                 disabled
                                 readOnly
                                max={selectedDate}
                                value={alertReasonAssignments[vehicle.id]?.date || selectedDate}
                                onChange={(e) => handleAlertReasonAssignment(
                                  vehicle.id,
                                  e.target.value,
                                  alertReasonAssignments[vehicle.id]?.hours || 0,
                                  alertReasonAssignments[vehicle.id]?.reason || ""
                                )}
                                className="border border-gray-300 rounded-md p-1 text-sm w-32"
                              />
      
<input
  type="number"
  min="0"
  max={Math.min(23, Math.floor(vehicle.agingHours))}
  value={alertReasonAssignments[vehicle.id]?.hours ?? 0}
  onChange={(e) => {
    const inputHours = Math.max(0, Number(e.target.value));
    const maxHours = Math.min(23, Math.floor(vehicle.agingHours));
    const clampedHours = Math.min(inputHours, maxHours);
    
    handleAlertReasonAssignment(
      vehicle.id,
      alertReasonAssignments[vehicle.id]?.date || selectedDate,
      clampedHours,
      alertReasonAssignments[vehicle.id]?.reason || ""
    );
  }}
  className="border border-gray-300 rounded-md p-1 text-sm w-20"
  placeholder="Hrs"
/>
                              <select
                                value={alertReasonAssignments[vehicle.id]?.reason || ""}
                                onChange={(e) => handleAlertReasonAssignment(
                                  vehicle.id,
                                  alertReasonAssignments[vehicle.id]?.date || selectedDate,
                                  alertReasonAssignments[vehicle.id]?.hours || 0,
                                  e.target.value
                                )}
                                className="border border-gray-300 rounded-md p-1 text-sm"
                              >
                                <option value="">Select Reason</option>
                                {idleReasonOptions.map(option => (
                                  <option key={option} value={option}>
                                    {option}
                                  </option>
                                ))}
                              </select>
                              
                              <button
                                onClick={() => handleUpdateAlertReason(vehicle.id)}
                                className="px-3 py-1 bg-blue-500 text-white rounded-md text-sm hover:bg-blue-600 transition-colors"
                              >
                                Update
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ] : [])
                  ]).flat()}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Export Modal */}
      {showExportModal && <ExportModal />}
    </div>
  )
}

export default IdleReason;