import React, { useState, useEffect, useRef } from 'react';
import { 
  Fuel, Truck, Users, BarChart3, Clock, MapPin, CheckCircle, 
  XCircle, Eye, Download, Filter, Calendar, RefreshCw, Zap, Settings, 
  TrendingUp, TrendingDown, Activity, Bell, Search, Plus, Edit, Trash2,
  PieChart, LineChart, DollarSign, Shield, Wrench, Navigation, Phone,
  User, Building, Gauge, Droplet, ThermometerSun, AlertOctagon,
  Target, Percent, Timer, Award, ArrowLeft, ArrowUpDown, CalendarIcon
} from 'lucide-react';
import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';
import { fetchPumpStatus } from '../Api/FuelApi';

const FDMS = () => {
  // Primary filter states
  const [selectedVehicleCategory, setSelectedVehicleCategory] = useState('both'); // both, hired, own
  const [selectedTagType, setSelectedTagType] = useState('both'); // both, master, rfid
  const [selectedPeriod, setSelectedPeriod] = useState('today');
  const [selectedView, setSelectedView] = useState('dashboard');
  const [fuelGraphPeriod, setFuelGraphPeriod] = useState('day');
  // --- Pump Status: filter state (like consumption) ---
const [pumpRange, setPumpRange] = useState('7days'); // 7days | 30days | 90days | custom
const [pumpShowCustom, setPumpShowCustom] = useState(false);
const [pumpCustomFrom, setPumpCustomFrom] = useState('');
const [pumpCustomTo, setPumpCustomTo] = useState('');
const [pumpFilterApplied, setPumpFilterApplied] = useState(false);

// --- Pump Status: api state ---
const [pumpLoading, setPumpLoading] = useState(false);
const [pumpError, setPumpError] = useState('');
const [pumpList, setPumpList] = useState([]);

// date helpers (UI uses YYYY-MM-DD; API needs DD/MM/YYYY handled in FuelApi)
const iso = (d) => d.toISOString().split('T')[0];
const getPumpRangeForPeriod = (period) => {
  const today = new Date();
  const start = new Date(today);
  if (period === '7days') start.setDate(start.getDate() - 7);
  else if (period === '30days') start.setDate(start.getDate() - 30);
  else if (period === '90days') start.setDate(start.getDate() - 90);
  return { fromDate: iso(start), toDate: iso(today) };
};
const getPumpEffectiveRange = () => {
  if (pumpRange === 'custom' && pumpFilterApplied && pumpCustomFrom && pumpCustomTo) {
    return { fromDate: pumpCustomFrom, toDate: pumpCustomTo };
  }
  return getPumpRangeForPeriod(pumpRange);
};
const handlePumpDateChange = (field, value) => {
  if (field === 'from') setPumpCustomFrom(value);
  if (field === 'to') setPumpCustomTo(value);
  setPumpFilterApplied(false);
};
const applyPumpDateFilter = () => {
  if (pumpCustomFrom && pumpCustomTo) {
    setPumpFilterApplied(true);
    setPumpShowCustom(false);
  }
};
const clearPumpDateFilter = () => {
  setPumpCustomFrom('');
  setPumpCustomTo('');
  setPumpFilterApplied(false);
  setPumpRange('7days');
  setPumpShowCustom(false);
};

// parse "DT04 (BR01GN3831)" or "DT01(BR01GJ9752)" safely
const parseTerminalForCard = (desc = '') => {
  const idMatch = desc.match(/^\s*([A-Za-z0-9]+)\s*/);
  const nameMatch = desc.match(/\(([^)]+)\)/);
  return {
    pumpId: idMatch ? idMatch[1] : (desc || 'NA'),
    pumpName: nameMatch ? nameMatch[1] : (desc || 'NA'),
  };
};

  
  // Graph drill-down states
  const [graphDrillDown, setGraphDrillDown] = useState({
    level: 'ownVsHired', // ownVsHired -> tagType -> vehicleCategory
    selectedCategory: null,
    selectedTag: null
  });
  const [hoveredData, setHoveredData] = useState(null);
  const tooltipRef = useRef(null);

  // Transaction filter states
  const [transactionFilters, setTransactionFilters] = useState({
    search: '',
    sortBy: 'timestamp',
    sortOrder: 'desc',
    fromDate: '2025-08-05', // Yesterday
    toDate: '2025-08-06', // Today
    project: 'all',
    vehicleType: 'all'
  });

  // Comprehensive FDMS data for Megha Engineering with enhanced analytics
  const fdmsData = {
    summary: {
      totalDispensed: 15847,
      totalTransactions: 456,
      activeVehicles: 178,
      activePumps: 12,
      ownVehicles: 102,
      hireVehicles: 76,
      fuelTheftAlerts: 3,
      avgFillTime: 7.2,
      avgEfficiency: 6.8,
      lowFuelVehicles: 12,
      maintenanceAlerts: 8,
      fuelNormVsActual: 95.8,
      surplusEquipment: 5,
      utilizationRate: 87.3,
      costPerLiter: 89.50,
      dailyBudget: 1500000,
      actualSpent: 1421435,
      fuelSaved: 2340,
      efficiencyImprovement: 12.5,
      // Enhanced breakdown data
      ownRfid: 6247,
      ownMaster: 3600,
      hiredRfid: 3800,
      hiredMaster: 2200
    },
    projects: [
      { id: 'HM3', name: 'Hyderabad Metro Phase-III', vehicles: 45, fuelUsed: 3456, budget: 450000, spent: 421435, efficiency: 95.2 },
      { id: 'KI', name: 'Kaleshwaram Irrigation', vehicles: 38, fuelUsed: 4567, budget: 520000, spent: 485670, efficiency: 89.7 },
      { id: 'PD', name: 'Polavaram Dam', vehicles: 32, fuelUsed: 2890, budget: 380000, spent: 342890, efficiency: 91.8 },
      { id: 'ACC', name: 'Amaravati Capital City', vehicles: 28, fuelUsed: 2134, budget: 320000, spent: 298134, efficiency: 88.3 },
      { id: 'VRR', name: 'Vijayawada Ring Road', vehicles: 35, fuelUsed: 2800, budget: 400000, spent: 378000, efficiency: 93.1 }
    ],
    realtimeTransactions: [
      {
        id: "TXN-2025-001234",
        timestamp: "2025-08-06 14:45:22",
        vehicleNumber: "TS09FA1234",
        vehicleType: "Tipper",
        category: "Own",
        tagType: "RFID",
        driverName: "Rajesh Kumar",
        driverId: "MEI-DR-001",
        driverPhone: "+91-9876543210",
        rfidTag: "RFID-001234",
        pumpNumber: "P-003",
        fuelType: "Diesel",
        quantityDispensed: 95.5,
        rate: 89.50,
        totalAmount: 8547.25,
        project: "Hyderabad Metro Phase-III",
        projectCode: "HM3",
        status: "Completed",
        mileage: 45234,
        fuelEfficiency: 4.2,
        fuelNorm: 4.5,
        variance: -6.7
      },
      {
        id: "TXN-2025-001235",
        timestamp: "2025-08-06 13:38:15",
        vehicleNumber: "AP29CK9876",
        vehicleType: "Excavator",
        category: "Hired",
        tagType: "Master",
        driverName: "Suresh Reddy",
        driverId: "HIRE-DR-045",
        driverPhone: "+91-9876543211",
        rfidTag: "MSTR-009876",
        pumpNumber: "P-001",
        fuelType: "Diesel",
        quantityDispensed: 145.0,
        rate: 89.50,
        totalAmount: 12977.50,
        project: "Kaleshwaram Irrigation",
        projectCode: "KI",
        status: "Completed",
        operatingHours: 1456,
        fuelEfficiency: 12.5,
        fuelNorm: 13.0,
        variance: -3.8
      },
      {
        id: "TXN-2025-001236",
        timestamp: "2025-08-06 12:15:30",
        vehicleNumber: "TG11AB5678",
        vehicleType: "Loader",
        category: "Own",
        tagType: "RFID",
        driverName: "Venkat Rao",
        driverId: "MEI-DR-025",
        driverPhone: "+91-9876543212",
        rfidTag: "RFID-005678",
        pumpNumber: "P-002",
        fuelType: "Diesel",
        quantityDispensed: 75.0,
        rate: 89.50,
        totalAmount: 6712.50,
        project: "Polavaram Dam",
        projectCode: "PD",
        status: "Completed",
        mileage: 23456,
        fuelEfficiency: 5.8,
        fuelNorm: 6.0,
        variance: -3.3
      },
      {
        id: "TXN-2025-001237",
        timestamp: "2025-08-06 11:45:18",
        vehicleNumber: "KA05MN7890",
        vehicleType: "Crane",
        category: "Hired",
        tagType: "RFID",
        driverName: "Prakash Singh",
        driverId: "HIRE-DR-089",
        driverPhone: "+91-9876543213",
        rfidTag: "RFID-007890",
        pumpNumber: "P-003",
        fuelType: "Diesel",
        quantityDispensed: 125.0,
        rate: 89.50,
        totalAmount: 11187.50,
        project: "Amaravati Capital City",
        projectCode: "ACC",
        status: "Completed",
        operatingHours: 2234,
        fuelEfficiency: 15.2,
        fuelNorm: 15.0,
        variance: 1.3
      },
      {
        id: "TXN-2025-001238",
        timestamp: "2025-08-06 10:30:45",
        vehicleNumber: "AP28BC7890",
        vehicleType: "Tipper",
        category: "Own",
        tagType: "Master",
        driverName: "Krishna Murthy",
        driverId: "MEI-DR-045",
        driverPhone: "+91-9876543214",
        rfidTag: "MSTR-007890",
        pumpNumber: "P-001",
        fuelType: "Diesel",
        quantityDispensed: 88.0,
        rate: 89.50,
        totalAmount: 7876.00,
        project: "Vijayawada Ring Road",
        projectCode: "VRR",
        status: "Completed",
        mileage: 38901,
        fuelEfficiency: 4.0,
        fuelNorm: 4.2,
        variance: -4.8
      },
      {
        id: "TXN-2025-001239",
        timestamp: "2025-08-06 09:15:22",
        vehicleNumber: "TG12CD3456",
        vehicleType: "Tipper",
        category: "Hired",
        tagType: "Master",
        driverName: "Ravi Kumar",
        driverId: "HIRE-DR-067",
        driverPhone: "+91-9876543215",
        rfidTag: "MSTR-003456",
        pumpNumber: "P-002",
        fuelType: "Diesel",
        quantityDispensed: 82.5,
        rate: 89.50,
        totalAmount: 7383.75,
        project: "Hyderabad Metro Phase-III",
        projectCode: "HM3",
        status: "Completed",
        mileage: 28745,
        fuelEfficiency: 3.8,
        fuelNorm: 4.0,
        variance: -5.0
      },
      {
        id: "TXN-2025-001240",
        timestamp: "2025-08-05 16:45:33",
        vehicleNumber: "KA09PQ2468",
        vehicleType: "Excavator",
        category: "Own",
        tagType: "RFID",
        driverName: "Sunil Reddy",
        driverId: "MEI-DR-089",
        driverPhone: "+91-9876543216",
        rfidTag: "RFID-002468",
        pumpNumber: "P-003",
        fuelType: "Diesel",
        quantityDispensed: 138.0,
        rate: 89.50,
        totalAmount: 12351.00,
        project: "Polavaram Dam",
        projectCode: "PD",
        status: "Completed",
        mileage: 52341,
        fuelEfficiency: 13.2,
        fuelNorm: 13.0,
        variance: 1.5
      },
      {
        id: "TXN-2025-001241",
        timestamp: "2025-08-05 15:30:18",
        vehicleNumber: "TS07EF2345",
        vehicleType: "Loader",
        category: "Hired",
        tagType: "Master",
        driverName: "Ramesh Babu",
        driverId: "HIRE-DR-123",
        driverPhone: "+91-9876543217",
        rfidTag: "MSTR-002345",
        pumpNumber: "P-001",
        fuelType: "Diesel",
        quantityDispensed: 68.5,
        rate: 89.50,
        totalAmount: 6130.75,
        project: "Kaleshwaram Irrigation",
        projectCode: "KI",
        status: "Completed",
        mileage: 34567,
        fuelEfficiency: 5.6,
        fuelNorm: 5.8,
        variance: -3.4
      },
      {
        id: "TXN-2025-001242",
        timestamp: "2025-08-05 14:15:45",
        vehicleNumber: "AP31GH9876",
        vehicleType: "Crane",
        category: "Own",
        tagType: "RFID",
        driverName: "Mahesh Kumar",
        driverId: "MEI-DR-156",
        driverPhone: "+91-9876543218",
        rfidTag: "RFID-009876",
        pumpNumber: "P-002",
        fuelType: "Diesel",
        quantityDispensed: 155.0,
        rate: 89.50,
        totalAmount: 13872.50,
        project: "Amaravati Capital City",
        projectCode: "ACC",
        status: "Completed",
        operatingHours: 1890,
        fuelEfficiency: 16.1,
        fuelNorm: 15.5,
        variance: 3.9
      },
      {
        id: "TXN-2025-001243",
        timestamp: "2025-08-05 13:45:12",
        vehicleNumber: "TG15JK4567",
        vehicleType: "Tipper",
        category: "Hired",
        tagType: "RFID",
        driverName: "Gopal Rao",
        driverId: "HIRE-DR-201",
        driverPhone: "+91-9876543219",
        rfidTag: "RFID-004567",
        pumpNumber: "P-003",
        fuelType: "Diesel",
        quantityDispensed: 92.0,
        rate: 89.50,
        totalAmount: 8234.00,
        project: "Vijayawada Ring Road",
        projectCode: "VRR",
        status: "Completed",
        mileage: 41289,
        fuelEfficiency: 4.3,
        fuelNorm: 4.1,
        variance: 4.9
      }
    ],
    vehicleTypeWise: [
      {
        type: "Tippers/Dumpers",
        icon: "🚛",
        total: 52,
        own: 32,
        hire: 20,
        totalFuel: 4156,
        ownFuel: 2540,
        hireFuel: 1616,
        avgConsumption: 79.9,
        efficiency: 4.2,
        activeToday: 45,
        transactions: 127,
        breakdown: 2,
        rfidTags: 28,
        masterTags: 24,
        costEfficiency: 92.1,
        fuelVariance: -2.3,
        ownRfid: 1580,
        ownMaster: 960,
        hiredRfid: 980,
        hiredMaster: 636,
        ownRfidVehicles: 18,
        ownMasterVehicles: 14,
        hiredRfidVehicles: 12,
        hiredMasterVehicles: 8
      },
      {
        type: "Excavators",
        icon: "🏗️",
        total: 34,
        own: 19,
        hire: 15,
        totalFuel: 5967,
        ownFuel: 3456,
        hireFuel: 2511,
        avgConsumption: 175.5,
        efficiency: 12.5,
        activeToday: 28,
        transactions: 78,
        breakdown: 1,
        rfidTags: 18,
        masterTags: 16,
        costEfficiency: 88.7,
        fuelVariance: 1.2,
        ownRfid: 2134,
        ownMaster: 1322,
        hiredRfid: 1523,
        hiredMaster: 988,
        ownRfidVehicles: 11,
        ownMasterVehicles: 8,
        hiredRfidVehicles: 9,
        hiredMasterVehicles: 6
      },
      {
        type: "Loaders",
        icon: "🚜",
        total: 28,
        own: 18,
        hire: 10,
        totalFuel: 2634,
        ownFuel: 1687,
        hireFuel: 947,
        avgConsumption: 94.1,
        efficiency: 5.8,
        activeToday: 24,
        transactions: 65,
        breakdown: 0,
        rfidTags: 15,
        masterTags: 13,
        costEfficiency: 94.3,
        fuelVariance: -1.8,
        ownRfid: 1043,
        ownMaster: 644,
        hiredRfid: 574,
        hiredMaster: 373,
        ownRfidVehicles: 10,
        ownMasterVehicles: 8,
        hiredRfidVehicles: 6,
        hiredMasterVehicles: 4
      },
      {
        type: "Cranes",
        icon: "🏗️",
        total: 22,
        own: 14,
        hire: 8,
        totalFuel: 2289,
        ownFuel: 1490,
        hireFuel: 799,
        avgConsumption: 104.0,
        efficiency: 15.2,
        activeToday: 18,
        transactions: 35,
        breakdown: 1,
        rfidTags: 12,
        masterTags: 10,
        costEfficiency: 85.9,
        fuelVariance: 3.1,
        ownRfid: 921,
        ownMaster: 569,
        hiredRfid: 484,
        hiredMaster: 315,
        ownRfidVehicles: 8,
        ownMasterVehicles: 6,
        hiredRfidVehicles: 5,
        hiredMasterVehicles: 3
      }
    ],
    pumpStatus: [
      {
        pumpId: "DT 01",
        pumpName: "BR01GN3831",
        location: "Hyderabad Metro - Site A",
        status: "Active",
        todayDispensed: 1756.5,
        totalTransactions: 52,
        tankLevel: 8500,
        tankCapacity: 12000,
        flowRate: 45.2,
        operator: "Sunil Kumar",
        operatorContact: "+91-9876543220",
        alerts: [],
        efficiency: 96.8
      },
      {
        pumpId: "DT 02",
        pumpName: "BR02GN4832",
        location: "Kaleshwaram - Site B",
        status: "Active",
        todayDispensed: 1434.0,
        totalTransactions: 41,
        tankLevel: 7200,
        tankCapacity: 10000,
        flowRate: 42.8,
        operator: "Ramesh Singh",
        operatorContact: "+91-9876543221",
        alerts: [],
        efficiency: 94.2
      },
      {
        pumpId: "DT 03",
        pumpName: "BR03GN5833",
        location: "Polavaram - Site C",
        status: "Maintenance",
        todayDispensed: 892.5,
        totalTransactions: 28,
        tankLevel: 6800,
        tankCapacity: 8000,
        flowRate: 0,
        operator: "Krishna Murthy",
        operatorContact: "+91-9876543222",
        alerts: ["Under maintenance - Filter replacement"],
        efficiency: 0
      },
      {
        pumpId: "DT 04",
        pumpName: "BR04GN6834",
        location: "Amaravati - Site D",
        status: "Active",
        todayDispensed: 1298.3,
        totalTransactions: 38,
        tankLevel: 9200,
        tankCapacity: 12000,
        flowRate: 46.1,
        operator: "Venkat Rao",
        operatorContact: "+91-9876543223",
        alerts: [],
        efficiency: 95.5
      }
    ],
    fuelConsumptionData: {
      day: [
        { 
          period: 'Mon', 
          ownVehicles: 2340, 
          hireVehicles: 1890, 
          ownRfid: 1450, 
          ownMaster: 890, 
          hiredRfid: 1134, 
          hiredMaster: 756,
          ownVehicleCount: 62,
          hiredVehicleCount: 48,
          ownRfidCount: 38,
          ownMasterCount: 24,
          hiredRfidCount: 29,
          hiredMasterCount: 19,
          vehicleBreakdown: {
            own: { 
              tippers: 890, excavators: 750, loaders: 450, cranes: 250,
              tippersCount: 18, excavatorsCount: 15, loadersCount: 12, cranesCount: 8
            },
            hired: { 
              tippers: 650, excavators: 580, loaders: 380, cranes: 280,
              tippersCount: 14, excavatorsCount: 12, loadersCount: 10, cranesCount: 6
            }
          }
        },
        { 
          period: 'Tue', 
          ownVehicles: 2180, 
          hireVehicles: 1650, 
          ownRfid: 1350, 
          ownMaster: 830, 
          hiredRfid: 990, 
          hiredMaster: 660,
          ownVehicleCount: 58,
          hiredVehicleCount: 44,
          ownRfidCount: 36,
          ownMasterCount: 22,
          hiredRfidCount: 27,
          hiredMasterCount: 17,
          vehicleBreakdown: {
            own: { 
              tippers: 830, excavators: 700, loaders: 420, cranes: 230,
              tippersCount: 17, excavatorsCount: 14, loadersCount: 11, cranesCount: 7
            },
            hired: { 
              tippers: 570, excavators: 520, loaders: 340, cranes: 220,
              tippersCount: 13, excavatorsCount: 11, loadersCount: 9, cranesCount: 5
            }
          }
        },
        { 
          period: 'Wed', 
          ownVehicles: 2560, 
          hireVehicles: 2100, 
          ownRfid: 1590, 
          ownMaster: 970, 
          hiredRfid: 1260, 
          hiredMaster: 840,
          ownVehicleCount: 64,
          hiredVehicleCount: 52,
          ownRfidCount: 40,
          ownMasterCount: 24,
          hiredRfidCount: 32,
          hiredMasterCount: 20,
          vehicleBreakdown: {
            own: { 
              tippers: 970, excavators: 820, loaders: 480, cranes: 290,
              tippersCount: 19, excavatorsCount: 16, loadersCount: 13, cranesCount: 9
            },
            hired: { 
              tippers: 720, excavators: 660, loaders: 420, cranes: 300,
              tippersCount: 15, excavatorsCount: 13, loadersCount: 11, cranesCount: 7
            }
          }
        },
        { 
          period: 'Thu', 
          ownVehicles: 2890, 
          hireVehicles: 2340, 
          ownRfid: 1790, 
          ownMaster: 1100, 
          hiredRfid: 1404, 
          hiredMaster: 936,
          ownVehicleCount: 68,
          hiredVehicleCount: 56,
          ownRfidCount: 42,
          ownMasterCount: 26,
          hiredRfidCount: 34,
          hiredMasterCount: 22,
          vehicleBreakdown: {
            own: { 
              tippers: 1100, excavators: 930, loaders: 540, cranes: 320,
              tippersCount: 20, excavatorsCount: 17, loadersCount: 14, cranesCount: 10
            },
            hired: { 
              tippers: 800, excavators: 730, loaders: 480, cranes: 330,
              tippersCount: 16, excavatorsCount: 14, loadersCount: 12, cranesCount: 8
            }
          }
        },
        { 
          period: 'Fri', 
          ownVehicles: 3120, 
          hireVehicles: 2580, 
          ownRfid: 1935, 
          ownMaster: 1185, 
          hiredRfid: 1548, 
          hiredMaster: 1032,
          ownVehicleCount: 72,
          hiredVehicleCount: 60,
          ownRfidCount: 44,
          ownMasterCount: 28,
          hiredRfidCount: 36,
          hiredMasterCount: 24,
          vehicleBreakdown: {
            own: { 
              tippers: 1180, excavators: 1000, loaders: 580, cranes: 360,
              tippersCount: 21, excavatorsCount: 18, loadersCount: 15, cranesCount: 11
            },
            hired: { 
              tippers: 880, excavators: 810, loaders: 520, cranes: 370,
              tippersCount: 17, excavatorsCount: 15, loadersCount: 13, cranesCount: 9
            }
          }
        },
        { 
          period: 'Sat', 
          ownVehicles: 2780, 
          hireVehicles: 2230, 
          ownRfid: 1725, 
          ownMaster: 1055, 
          hiredRfid: 1338, 
          hiredMaster: 892,
          ownVehicleCount: 66,
          hiredVehicleCount: 54,
          ownRfidCount: 41,
          ownMasterCount: 25,
          hiredRfidCount: 33,
          hiredMasterCount: 21,
          vehicleBreakdown: {
            own: { 
              tippers: 1050, excavators: 890, loaders: 520, cranes: 320,
              tippersCount: 19, excavatorsCount: 16, loadersCount: 13, cranesCount: 9
            },
            hired: { 
              tippers: 760, excavators: 700, loaders: 450, cranes: 320,
              tippersCount: 15, excavatorsCount: 13, loadersCount: 11, cranesCount: 7
            }
          }
        },
        { 
          period: 'Today', 
          ownVehicles: 1890, 
          hireVehicles: 1450, 
          ownRfid: 1173, 
          ownMaster: 717, 
          hiredRfid: 870, 
          hiredMaster: 580,
          ownVehicleCount: 58,
          hiredVehicleCount: 46,
          ownRfidCount: 36,
          ownMasterCount: 22,
          hiredRfidCount: 28,
          hiredMasterCount: 18,
          vehicleBreakdown: {
            own: { 
              tippers: 715, excavators: 605, loaders: 355, cranes: 215,
              tippersCount: 16, excavatorsCount: 14, loadersCount: 11, cranesCount: 8
            },
            hired: { 
              tippers: 495, excavators: 455, loaders: 290, cranes: 210,
              tippersCount: 12, excavatorsCount: 10, loadersCount: 8, cranesCount: 6
            }
          }
        }
      ],
      month: [
        { 
          period: 'Jan', 
          ownVehicles: 85400, 
          hireVehicles: 67800, 
          ownRfid: 52996, 
          ownMaster: 32404, 
          hiredRfid: 40680, 
          hiredMaster: 27120,
          ownVehicleCount: 1890,
          hiredVehicleCount: 1450,
          ownRfidCount: 1145,
          ownMasterCount: 745,
          hiredRfidCount: 870,
          hiredMasterCount: 580,
          vehicleBreakdown: {
            own: { 
              tippers: 32325, excavators: 27380, loaders: 15795, cranes: 9900,
              tippersCount: 715, excavatorsCount: 605, loadersCount: 355, cranesCount: 215
            },
            hired: { 
              tippers: 23154, excavators: 21252, loaders: 13560, cranes: 9834,
              tippersCount: 495, excavatorsCount: 455, loadersCount: 290, cranesCount: 210
            }
          }
        }
      ]
    }
  };

  // Scroll to transactions section ref
  const transactionSectionRef = useRef(null);

  // Add click outside handler for tooltip
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (tooltipRef.current && !tooltipRef.current.contains(event.target)) {
        setHoveredData(null);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  // --- Pump Status: fetch whenever range changes ---
useEffect(() => {
  const load = async () => {
    setPumpLoading(true);
    setPumpError('');
    try {
      const { fromDate, toDate } = getPumpEffectiveRange();
      const res = await fetchPumpStatus({ fromDate, toDate });
      const rows = Array.isArray(res) ? res : [];
      const mapped = rows.map((r) => {
        const { pumpId, pumpName } = parseTerminalForCard(r.terminalDescription || '');
        const tx = Number(r.numberOfTransactions || 0);
        return {
          pumpId,
          pumpName,
          project: r.project || 'NA',
          todayDispensed: Number(r.totalTransQuantity || 0), // liters in selected range
          totalTransactions: tx,
          operator: r.operator || 'NA',
          operatorContact: r.contact || 'NA',
          status: tx > 0 ? 'Active' : 'Idle',
          // API doesn’t provide tank/flow/efficiency; keep NA so design stays intact
          tankLevel: undefined,
          tankCapacity: undefined,
          flowRate: undefined,
          efficiency: undefined,
          alerts: [],
        };
      });
      setPumpList(mapped);
    } catch (e) {
      setPumpError(e?.message || 'Failed to fetch pump status');
      setPumpList([]);
    } finally {
      setPumpLoading(false);
    }
  };
  load();
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [pumpRange, pumpFilterApplied, pumpCustomFrom, pumpCustomTo]);



  // Filtering functions
  const getFilteredData = () => {
    let data = { ...fdmsData };
    
    // Apply vehicle category filter to summary
    if (selectedVehicleCategory === 'own') {
      data.summary.activeVehicles = data.summary.ownVehicles;
      data.summary.hireVehicles = 0;
      data.summary.totalDispensed = data.summary.ownRfid + data.summary.ownMaster;
    } else if (selectedVehicleCategory === 'hired') {
      data.summary.activeVehicles = data.summary.hireVehicles;
      data.summary.ownVehicles = 0;
      data.summary.totalDispensed = data.summary.hiredRfid + data.summary.hiredMaster;
    }
    
    // Apply tag type filter to summary
    if (selectedTagType === 'rfid') {
      data.summary.totalDispensed = selectedVehicleCategory === 'own' ? data.summary.ownRfid :
                                   selectedVehicleCategory === 'hired' ? data.summary.hiredRfid :
                                   data.summary.ownRfid + data.summary.hiredRfid;
    } else if (selectedTagType === 'master') {
      data.summary.totalDispensed = selectedVehicleCategory === 'own' ? data.summary.ownMaster :
                                   selectedVehicleCategory === 'hired' ? data.summary.hiredMaster :
                                   data.summary.ownMaster + data.summary.hiredMaster;
    }
    
    // Filter vehicle types
    data.vehicleTypeWise = data.vehicleTypeWise.map(vt => {
      let filteredVehicleType = { ...vt };
      
      if (selectedVehicleCategory === 'own') {
        filteredVehicleType.total = vt.own;
        filteredVehicleType.hire = 0;
        filteredVehicleType.totalFuel = vt.ownFuel;
        filteredVehicleType.hireFuel = 0;
      } else if (selectedVehicleCategory === 'hired') {
        filteredVehicleType.total = vt.hire;
        filteredVehicleType.own = 0;
        filteredVehicleType.totalFuel = vt.hireFuel;
        filteredVehicleType.ownFuel = 0;
      }
      
      if (selectedTagType === 'rfid') {
        filteredVehicleType.rfidTags = selectedVehicleCategory === 'own' ? vt.ownRfidVehicles :
                                      selectedVehicleCategory === 'hired' ? vt.hiredRfidVehicles :
                                      vt.ownRfidVehicles + vt.hiredRfidVehicles;
        filteredVehicleType.masterTags = 0;
      } else if (selectedTagType === 'master') {
        filteredVehicleType.masterTags = selectedVehicleCategory === 'own' ? vt.ownMasterVehicles :
                                        selectedVehicleCategory === 'hired' ? vt.hiredMasterVehicles :
                                        vt.ownMasterVehicles + vt.hiredMasterVehicles;
        filteredVehicleType.rfidTags = 0;
      }
      
      return filteredVehicleType;
    });
    
    // Apply filters to transactions
    data.realtimeTransactions = data.realtimeTransactions.filter(transaction => {
      const categoryMatch = selectedVehicleCategory === 'both' || 
                           (selectedVehicleCategory === 'own' && transaction.category === 'Own') ||
                           (selectedVehicleCategory === 'hired' && transaction.category === 'Hired');
      
      const tagMatch = selectedTagType === 'both' ||
                      (selectedTagType === 'master' && transaction.tagType === 'Master') ||
                      (selectedTagType === 'rfid' && transaction.tagType === 'RFID');
      
      const vehicleTypeMatch = transactionFilters.vehicleType === 'all' || 
                              transaction.vehicleType === transactionFilters.vehicleType;
      
      return categoryMatch && tagMatch && vehicleTypeMatch;
    });
    
    return data;
  };

  const filteredData = getFilteredData();

  // Handle clicks on dispensed fuel breakdown
  const handleFuelBreakdownClick = (category) => {
    setSelectedVehicleCategory(category);
  };

  // Handle tag type clicks
  const handleTagTypeClick = (tagType) => {
    setSelectedTagType(tagType);
  };

  // Handle vehicle type click from graph with scroll to transactions
  const handleVehicleTypeClick = (vehicleType) => {
    const typeMapping = {
      'tippers': 'Tipper',
      'excavators': 'Excavator', 
      'loaders': 'Loader',
      'cranes': 'Crane'
    };
    setTransactionFilters(prev => ({ ...prev, vehicleType: typeMapping[vehicleType] || vehicleType }));
    setSelectedView('dashboard');
    
    // Scroll to transactions section
    setTimeout(() => {
      if (transactionSectionRef.current) {
        transactionSectionRef.current.scrollIntoView({ 
          behavior: 'smooth',
          block: 'start'
        });
      }
    }, 100);
  };

  // Clickable link component
  const ClickableLink = ({ value, type, onClick, className = "", isSelected = false }) => (
    <button
      onClick={() => onClick(type)}
      className={`relative text-inherit hover:underline transition-all duration-300 cursor-pointer ${className} ${
        isSelected 
          ? 'bg-white bg-opacity-20 backdrop-blur-sm rounded-md px-2 py-1 border border-white border-opacity-30 shadow-lg' 
          : 'hover:bg-white hover:bg-opacity-10 hover:backdrop-blur-sm rounded-md px-2 py-1 hover:border hover:border-white hover:border-opacity-20'
      }`}
    >
      {value}
    </button>
  );

  // Enhanced Custom Tooltip Component with improved positioning
  const CustomTooltip = ({ data, position }) => {
    if (!data || !position) return null;

    // Calculate dynamic positioning to ensure tooltip stays within viewport
    const tooltipWidth = 400;
    const tooltipHeight = 300;
    const padding = 20;
    
    let xPosition = position.x + 15;
    let yPosition = position.y - 20;
    
    // Adjust horizontal position if tooltip would go off-screen
    if (xPosition + tooltipWidth > window.innerWidth - padding) {
      xPosition = position.x - tooltipWidth - 15;
    }
    
    // Adjust vertical position if tooltip would go off-screen
    if (yPosition + tooltipHeight > window.innerHeight - padding) {
      yPosition = window.innerHeight - tooltipHeight - padding;
    }
    
    if (yPosition < padding) {
      yPosition = padding;
    }

    return (
      <div 
        ref={tooltipRef}
        className="fixed bg-white border border-gray-300 rounded-lg shadow-2xl p-5 z-[1000] min-w-80 max-w-96"
        style={{ 
          left: xPosition, 
          top: yPosition,
        }}
        onClick={(e) => e.stopPropagation()} // Prevent tooltip from closing when clicked
      >
        <h4 className="font-bold text-gray-900 mb-3 border-b pb-2">{data.period} - Detailed Fuel Analytics</h4>
        
        {/* Total Fuel Information */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-blue-600">Total Fuel Dispensed:</span>
            <span className="font-bold text-lg text-gray-900">{(data.ownVehicles + data.hireVehicles).toLocaleString()}L</span>
          </div>
        </div>

        {/* Vehicle Category Breakdown */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-green-50 p-3 rounded-lg">
            <h5 className="font-semibold text-green-700 mb-2">Own Vehicles</h5>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-green-600">Fuel:</span>
                <span className="font-medium">{data.ownVehicles?.toLocaleString()}L</span>
              </div>
              <div className="flex justify-between">
                <span className="text-green-600">Vehicles:</span>
                <span className="font-medium">{data.ownVehicleCount || 0}</span>
              </div>
            </div>
          </div>
          
          <div className="bg-purple-50 p-3 rounded-lg">
            <h5 className="font-semibold text-purple-700 mb-2">Hired Vehicles</h5>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-purple-600">Fuel:</span>
                <span className="font-medium">{data.hireVehicles?.toLocaleString()}L</span>
              </div>
              <div className="flex justify-between">
                <span className="text-purple-600">Vehicles:</span>
                <span className="font-medium">{data.hiredVehicleCount || 0}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tag Type Breakdown */}
        {data.ownRfid !== undefined && (
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-blue-50 p-3 rounded-lg">
              <h5 className="font-semibold text-blue-700 mb-2">RFID Tags</h5>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-blue-600">Fuel:</span>
                  <span className="font-medium">{(data.ownRfid + data.hiredRfid).toLocaleString()}L</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-600">Vehicles:</span>
                  <span className="font-medium">{(data.ownRfidCount + data.hiredRfidCount) || 0}</span>
                </div>
              </div>
            </div>
            
            <div className="bg-orange-50 p-3 rounded-lg">
              <h5 className="font-semibold text-orange-700 mb-2">Master Tags</h5>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-orange-600">Fuel:</span>
                  <span className="font-medium">{(data.ownMaster + data.hiredMaster).toLocaleString()}L</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-orange-600">Vehicles:</span>
                  <span className="font-medium">{(data.ownMasterCount + data.hiredMasterCount) || 0}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Vehicle Type Breakdown - if available */}
        {data.vehicleBreakdown && (
          <div className="border-t pt-3">
            <h5 className="font-semibold text-gray-700 mb-2">Vehicle Types</h5>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {Object.entries(data.vehicleBreakdown.own).filter(([key]) => !key.includes('Count')).map(([type, fuel]) => (
                <div key={type} className="flex justify-between">
                  <button 
                    onClick={() => handleVehicleTypeClick(type)}
                    className="text-gray-600 hover:text-blue-600 hover:underline cursor-pointer capitalize"
                  >
                    {type}:
                  </button>
                  <span className="font-medium">
                    {fuel}L ({data.vehicleBreakdown.own[`${type}Count`] || 0}v)
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
        
        <button 
          onClick={() => setHoveredData(null)}
          className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 text-xl font-bold"
        >
          ×
        </button>
      </div>
    );
  };

  // Enhanced Interactive Fuel Consumption Graph
  const InteractiveFuelConsumptionGraph = () => {
    const data = filteredData.fuelConsumptionData[fuelGraphPeriod];
    
    const getGraphData = () => {
      switch (graphDrillDown.level) {
        case 'ownVsHired':
          return data.map(item => ({
            ...item,
            value1: item.ownVehicles,
            value2: item.hireVehicles,
            label1: 'Own Vehicles',
            label2: 'Hire Vehicles',
            color1: 'from-blue-500 to-blue-600',
            color2: 'from-purple-500 to-purple-600'
          }));
          
        case 'tagType':
          if (graphDrillDown.selectedCategory === 'own') {
            return data.map(item => ({
              ...item,
              value1: item.ownRfid,
              value2: item.ownMaster,
              label1: 'RFID Tags',
              label2: 'Master Tags',
              color1: 'from-green-500 to-green-600',
              color2: 'from-orange-500 to-orange-600'
            }));
          } else {
            return data.map(item => ({
              ...item,
              value1: item.hiredRfid,
              value2: item.hiredMaster,
              label1: 'RFID Tags',
              label2: 'Master Tags',
              color1: 'from-green-500 to-green-600',
              color2: 'from-orange-500 to-orange-600'
            }));
          }
          
        case 'vehicleCategory':
          const category = graphDrillDown.selectedCategory;
          return data.map(item => {
            const breakdown = item.vehicleBreakdown[category];
            return {
              ...item,
              value1: breakdown.tippers,
              value2: breakdown.excavators,
              value3: breakdown.loaders,
              value4: breakdown.cranes,
              label1: 'Tippers',
              label2: 'Excavators',
              label3: 'Loaders',
              label4: 'Cranes',
              color1: 'from-red-400 to-red-500',
              color2: 'from-yellow-400 to-yellow-500',
              color3: 'from-green-400 to-green-500',
              color4: 'from-indigo-400 to-indigo-500'
            };
          });
          
        default:
          return data;
      }
    };

    const graphData = getGraphData();
    const maxValue = Math.max(...graphData.map(d => {
      if (graphDrillDown.level === 'vehicleCategory') {
        return Math.max(d.value1 || 0, d.value2 || 0, d.value3 || 0, d.value4 || 0);
      }
      return Math.max(d.value1 || 0, d.value2 || 0);
    }));

    const handleBarClick = (item, valueType) => {
      if (graphDrillDown.level === 'ownVsHired') {
        setGraphDrillDown({
          level: 'tagType',
          selectedCategory: valueType === 'value1' ? 'own' : 'hired',
          selectedTag: null
        });
      } else if (graphDrillDown.level === 'tagType') {
        setGraphDrillDown({
          level: 'vehicleCategory',
          selectedCategory: graphDrillDown.selectedCategory,
          selectedTag: valueType === 'value1' ? 'rfid' : 'master'
        });
      } else if (graphDrillDown.level === 'vehicleCategory') {
        // Handle vehicle type selection
        const vehicleTypes = ['tippers', 'excavators', 'loaders', 'cranes'];
        const selectedType = vehicleTypes[parseInt(valueType.replace('value', '')) - 1];
        handleVehicleTypeClick(selectedType);
      }
    };

    const handleBack = () => {
      if (graphDrillDown.level === 'tagType') {
        setGraphDrillDown({ level: 'ownVsHired', selectedCategory: null, selectedTag: null });
      } else if (graphDrillDown.level === 'vehicleCategory') {
        setGraphDrillDown({ 
          level: 'tagType', 
          selectedCategory: graphDrillDown.selectedCategory, 
          selectedTag: null 
        });
      }
    };

    const getBreadcrumb = () => {
      let breadcrumb = ['Own vs Hired'];
      if (graphDrillDown.level === 'tagType') {
        breadcrumb.push(`${graphDrillDown.selectedCategory === 'own' ? 'Own' : 'Hired'} - RFID vs Master`);
      } else if (graphDrillDown.level === 'vehicleCategory') {
        breadcrumb.push(`${graphDrillDown.selectedCategory === 'own' ? 'Own' : 'Hired'} - ${graphDrillDown.selectedTag === 'rfid' ? 'RFID' : 'Master'} - Vehicle Types`);
      }
      return breadcrumb;
    };

    const handleMouseEnter = (e, item) => {
      const rect = e.target.getBoundingClientRect();
      setHoveredData({
        data: item,
        position: { x: rect.left + window.scrollX, y: rect.top + window.scrollY }
      });
    };

    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <h3 className="text-xl font-bold text-gray-900">Interactive Fuel Consumption Analytics</h3>
            {graphDrillDown.level !== 'ownVsHired' && (
              <button
                onClick={handleBack}
                className="flex items-center space-x-1 px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            )}
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-600">
              {getBreadcrumb().join(' → ')}
            </div>
            <select
              value={fuelGraphPeriod}
              onChange={(e) => setFuelGraphPeriod(e.target.value)}
              className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white"
            >
              <option value="day">Daily View</option>
              <option value="month">Monthly View</option>
            </select>
          </div>
        </div>
        
        <div className="h-80 mb-6 relative">
          <div className="flex items-end justify-between h-full space-x-3">
            {graphData.map((item, index) => (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div className="w-full flex justify-center space-x-2 mb-2" style={{ height: '300px' }}>
                  {graphDrillDown.level === 'vehicleCategory' ? (
                    // Show 4 bars for vehicle types with clickable names
                    <>
                      {[1, 2, 3, 4].map(num => (
                        <div key={num} className="flex flex-col justify-end">
                          <div className="text-xs text-gray-500 mb-1 text-center">
                            {(item[`value${num}`] / 1000).toFixed(1)}K
                          </div>
                          <button
                            className={`bg-gradient-to-t ${item[`color${num}`]} rounded-t-lg w-6 shadow-sm cursor-pointer hover:opacity-80 transition-opacity`}
                            style={{ height: `${(item[`value${num}`] / maxValue) * 260}px`, minHeight: '20px' }}
                            onClick={() => handleBarClick(item, `value${num}`)}
                            onMouseEnter={(e) => handleMouseEnter(e, item)}
                            onMouseLeave={() => setHoveredData(null)}
                          />
                        </div>
                      ))}
                    </>
                  ) : (
                    // Show 2 bars for other levels
                    <>
                      <div className="flex flex-col justify-end">
                        <div className="text-xs text-gray-500 mb-1 text-center">
                          {(item.value1 / 1000).toFixed(1)}K
                        </div>
                        <button
                          className={`bg-gradient-to-t ${item.color1} rounded-t-lg w-10 shadow-sm cursor-pointer hover:opacity-80 transition-opacity`}
                          style={{ height: `${(item.value1 / maxValue) * 260}px`, minHeight: '20px' }}
                          onClick={() => handleBarClick(item, 'value1')}
                          onMouseEnter={(e) => handleMouseEnter(e, item)}
                          onMouseLeave={() => setHoveredData(null)}
                        />
                      </div>
                      <div className="flex flex-col justify-end">
                        <div className="text-xs text-gray-500 mb-1 text-center">
                          {(item.value2 / 1000).toFixed(1)}K
                        </div>
                        <button
                          className={`bg-gradient-to-t ${item.color2} rounded-t-lg w-10 shadow-sm cursor-pointer hover:opacity-80 transition-opacity`}
                          style={{ height: `${(item.value2 / maxValue) * 260}px`, minHeight: '20px' }}
                          onClick={() => handleBarClick(item, 'value2')}
                          onMouseEnter={(e) => handleMouseEnter(e, item)}
                          onMouseLeave={() => setHoveredData(null)}
                        />
                      </div>
                    </>
                  )}
                </div>
                <span className="text-sm font-medium text-gray-700">{item.period}</span>
              </div>
            ))}
          </div>
        </div>
        
        {/* Legend with clickable vehicle types in vehicleCategory level */}
        <div className="flex items-center justify-center space-x-6 mb-4">
          {graphDrillDown.level === 'vehicleCategory' ? (
            <>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-gradient-to-r from-red-400 to-red-500 rounded"></div>
                <button 
                  onClick={() => handleVehicleTypeClick('tippers')}
                  className="text-sm text-gray-600 hover:text-blue-600 hover:underline cursor-pointer"
                >
                  Tippers
                </button>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-gradient-to-r from-yellow-400 to-yellow-500 rounded"></div>
                <button 
                  onClick={() => handleVehicleTypeClick('excavators')}
                  className="text-sm text-gray-600 hover:text-blue-600 hover:underline cursor-pointer"
                >
                  Excavators
                </button>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-gradient-to-r from-green-400 to-green-500 rounded"></div>
                <button 
                  onClick={() => handleVehicleTypeClick('loaders')}
                  className="text-sm text-gray-600 hover:text-blue-600 hover:underline cursor-pointer"
                >
                  Loaders
                </button>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-gradient-to-r from-indigo-400 to-indigo-500 rounded"></div>
                <button 
                  onClick={() => handleVehicleTypeClick('cranes')}
                  className="text-sm text-gray-600 hover:text-blue-600 hover:underline cursor-pointer"
                >
                  Cranes
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 bg-gradient-to-r ${graphData[0]?.color1} rounded`}></div>
                <span className="text-sm text-gray-600">{graphData[0]?.label1}</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 bg-gradient-to-r ${graphData[0]?.color2} rounded`}></div>
                <span className="text-sm text-gray-600">{graphData[0]?.label2}</span>
              </div>
            </>
          )}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg">
            <div className="text-lg font-bold text-blue-700">
              {graphData.reduce((sum, item) => sum + (item.value1 || 0), 0).toLocaleString()}L
            </div>
            <div className="text-sm text-blue-600">{graphData[0]?.label1 || 'Category 1'}</div>
          </div>
          <div className="p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg">
            <div className="text-lg font-bold text-purple-700">
              {graphData.reduce((sum, item) => sum + (item.value2 || 0), 0).toLocaleString()}L
            </div>
            <div className="text-sm text-purple-600">{graphData[0]?.label2 || 'Category 2'}</div>
          </div>
          {graphDrillDown.level === 'vehicleCategory' && (
            <>
              <div className="p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-lg">
                <div className="text-lg font-bold text-green-700">
                  {graphData.reduce((sum, item) => sum + (item.value3 || 0), 0).toLocaleString()}L
                </div>
                <div className="text-sm text-green-600">{graphData[0]?.label3}</div>
              </div>
              <div className="p-4 bg-gradient-to-r from-indigo-50 to-indigo-100 rounded-lg">
                <div className="text-lg font-bold text-indigo-700">
                  {graphData.reduce((sum, item) => sum + (item.value4 || 0), 0).toLocaleString()}L
                </div>
                <div className="text-sm text-indigo-600">{graphData[0]?.label4}</div>
              </div>
            </>
          )}
        </div>

        {/* Custom Tooltip */}
        {hoveredData && <CustomTooltip data={hoveredData.data} position={hoveredData.position} />}
      </div>
    );
  };

  // Enhanced Vehicle Type Analytics with liters
  const VehicleTypeAnalytics = () => {
    const filteredTypes = filteredData.vehicleTypeWise.filter(type => {
      if (selectedVehicleCategory === 'own') return type.own > 0;
      if (selectedVehicleCategory === 'hired') return type.hire > 0;
      return true;
    });

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredTypes.map((vehicleType) => (
          <div key={vehicleType.type} className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className="text-3xl">{vehicleType.icon}</div>
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900">{vehicleType.total}</div>
                <div className="text-sm text-gray-600">Total Units</div>
              </div>
            </div>
            
            <h3 className="font-bold text-gray-900 mb-3">{vehicleType.type}</h3>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Active Today:</span>
                <span className="font-semibold text-green-600">{vehicleType.activeToday}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">
                  <ClickableLink 
                    value="Own" 
                    type="own" 
                    onClick={handleFuelBreakdownClick}
                    className="text-green-600 hover:text-green-700"
                  />:
                </span>
                <span className="font-semibold text-green-600">
                  {vehicleType.own} ({vehicleType.ownFuel}L)
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">
                  <ClickableLink 
                    value="Hired" 
                    type="hired" 
                    onClick={handleFuelBreakdownClick}
                    className="text-purple-600 hover:text-purple-700"
                  />:
                </span>
                <span className="font-semibold text-purple-600">
                  {vehicleType.hire} ({vehicleType.hireFuel}L)
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">
                  <ClickableLink 
                    value="RFID" 
                    type="rfid" 
                    onClick={handleTagTypeClick}
                    className="text-blue-600 hover:text-blue-700"
                  />:
                </span>
                <span className="font-semibold text-blue-600">
                  {vehicleType.rfidTags} ({(vehicleType.ownRfid + vehicleType.hiredRfid).toLocaleString()}L)
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">
                  <ClickableLink 
                    value="Master" 
                    type="master" 
                    onClick={handleTagTypeClick}
                    className="text-orange-600 hover:text-orange-700"
                  />:
                </span>
                <span className="font-semibold text-orange-600">
                  {vehicleType.masterTags} ({(vehicleType.ownMaster + vehicleType.hiredMaster).toLocaleString()}L)
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-sm text-gray-600">Total Fuel:</span>
                <span className="font-semibold text-indigo-600">{vehicleType.totalFuel}L</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // Enhanced Recent Transactions with filters, sorting, and date range
  const RecentTransactions = () => {
    const filteredTransactions = filteredData.realtimeTransactions.filter(transaction => {
      const matchesSearch = transaction.vehicleNumber.toLowerCase().includes(transactionFilters.search.toLowerCase()) ||
                           transaction.driverName.toLowerCase().includes(transactionFilters.search.toLowerCase()) ||
                           transaction.project.toLowerCase().includes(transactionFilters.search.toLowerCase());
      
      const transactionDate = transaction.timestamp.split(' ')[0];
      const matchesDateRange = transactionDate >= transactionFilters.fromDate && 
                              transactionDate <= transactionFilters.toDate;
      
      const matchesProject = transactionFilters.project === 'all' || 
                            transaction.projectCode === transactionFilters.project;
      
      const matchesVehicleType = transactionFilters.vehicleType === 'all' || 
                                transaction.vehicleType === transactionFilters.vehicleType;
      
      return matchesSearch && matchesDateRange && matchesProject && matchesVehicleType;
    }).sort((a, b) => {
      const direction = transactionFilters.sortOrder === 'asc' ? 1 : -1;
      
      switch (transactionFilters.sortBy) {
        case 'timestamp':
          return direction * (new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        case 'vehicleNumber':
          return direction * a.vehicleNumber.localeCompare(b.vehicleNumber);
        case 'quantityDispensed':
          return direction * (a.quantityDispensed - b.quantityDispensed);
        case 'totalAmount':
          return direction * (a.totalAmount - b.totalAmount);
        default:
          return 0;
      }
    });
    
    return (
      <div ref={transactionSectionRef} className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Live Transaction Feed</h3>
          <div className="flex items-center space-x-2 text-green-600">
            <Activity className="w-4 h-4 animate-pulse" />
            <span className="text-sm font-medium">Real-time</span>
          </div>
        </div>

        {/* Enhanced Filters */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search transactions..."
              value={transactionFilters.search}
              onChange={(e) => setTransactionFilters(prev => ({ ...prev, search: e.target.value }))}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
          </div>

          <div className="flex items-center space-x-2">
            <CalendarIcon className="w-4 h-4 text-gray-500" />
            <input
              type="date"
              value={transactionFilters.fromDate}
              onChange={(e) => setTransactionFilters(prev => ({ ...prev, fromDate: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500">to</span>
            <input
              type="date"
              value={transactionFilters.toDate}
              onChange={(e) => setTransactionFilters(prev => ({ ...prev, toDate: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            />
          </div>

          <select
            value={transactionFilters.project}
            onChange={(e) => setTransactionFilters(prev => ({ ...prev, project: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
          >
            <option value="all">All Projects</option>
            {filteredData.projects.map(project => (
              <option key={project.id} value={project.id}>{project.name}</option>
            ))}
          </select>

          <select
            value={transactionFilters.vehicleType}
            onChange={(e) => setTransactionFilters(prev => ({ ...prev, vehicleType: e.target.value }))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
          >
            <option value="all">All Vehicle Types</option>
            <option value="Tipper">Tipper</option>
            <option value="Excavator">Excavator</option>
            <option value="Loader">Loader</option>
            <option value="Crane">Crane</option>
          </select>

          <div className="flex items-center space-x-2">
            <ArrowUpDown className="w-4 h-4 text-gray-500" />
            <select
              value={`${transactionFilters.sortBy}-${transactionFilters.sortOrder}`}
              onChange={(e) => {
                const [sortBy, sortOrder] = e.target.value.split('-');
                setTransactionFilters(prev => ({ ...prev, sortBy, sortOrder }));
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
            >
              <option value="timestamp-desc">Latest First</option>
              <option value="timestamp-asc">Oldest First</option>
              <option value="vehicleNumber-asc">Vehicle A-Z</option>
              <option value="vehicleNumber-desc">Vehicle Z-A</option>
              <option value="quantityDispensed-desc">Quantity High-Low</option>
              <option value="quantityDispensed-asc">Quantity Low-High</option>
              <option value="totalAmount-desc">Amount High-Low</option>
              <option value="totalAmount-asc">Amount Low-High</option>
            </select>
          </div>
        </div>

        {/* Results summary */}
        <div className="mb-4 text-sm text-gray-600">
          Showing {filteredTransactions.length} of {fdmsData.realtimeTransactions.length} transactions
          {transactionFilters.vehicleType !== 'all' && (
            <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-xs">
              Filtered by: {transactionFilters.vehicleType}
            </span>
          )}
        </div>
        
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {filteredTransactions.map((transaction) => (
            <div key={transaction.id} className="flex items-center space-x-4 p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg hover:from-blue-50 hover:to-blue-100 transition-all">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <Fuel className="w-6 h-6 text-white" />
              </div>
              
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <h4 className="font-bold text-gray-900">{transaction.vehicleNumber}</h4>
                  <span className="text-sm text-gray-500">({transaction.vehicleType})</span>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${transaction.category === 'Own' ? 'bg-green-100 text-green-700' : 'bg-purple-100 text-purple-700'}`}>
                    <ClickableLink 
                      value={transaction.category} 
                      type={transaction.category.toLowerCase() === 'own' ? 'own' : 'hired'} 
                      onClick={handleFuelBreakdownClick}
                    />
                  </span>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${transaction.tagType === 'RFID' ? 'bg-blue-100 text-blue-700' : 'bg-orange-100 text-orange-700'}`}>
                    <ClickableLink 
                      value={transaction.tagType} 
                      type={transaction.tagType.toLowerCase()} 
                      onClick={handleTagTypeClick}
                    />
                  </span>
                </div>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span>{transaction.driverName}</span>
                  <span>•</span>
                  <span>{transaction.project}</span>
                  <span>•</span>
                  <span>Pump: {transaction.pumpNumber}</span>
                </div>
                <p className="text-xs text-gray-500">{transaction.timestamp}</p>
              </div>
              
              <div className="text-right">
                <p className="font-bold text-lg text-gray-900">{transaction.quantityDispensed}L</p>
                <p className="text-sm text-gray-600">₹{transaction.totalAmount.toLocaleString()}</p>
                <p className={`text-xs ${transaction.variance < 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {transaction.variance < 0 ? '↓' : '↑'} {Math.abs(transaction.variance)}% var
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderDashboard = () => (
    <div className="space-y-6 lg:space-y-8">
      {/* Enhanced Key Performance Indicators with glass effects */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        {/* Total Fuel Dispensed Card */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg text-white p-4 lg:p-6">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-blue-100 text-sm font-medium">Total Fuel Dispensed</p>
              <div className="flex items-center space-x-2 mt-2">
                <p className="text-2xl lg:text-3xl font-bold">{filteredData.summary.totalDispensed.toLocaleString()}L</p>
                <TrendingUp className="w-4 h-4 lg:w-5 lg:h-5 text-blue-200" />
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs lg:text-sm">
                <div>
                  <div className="text-blue-200">
                    <ClickableLink 
                      value="Own" 
                      type="own" 
                      onClick={handleFuelBreakdownClick}
                      className="text-blue-200 hover:text-white"
                      isSelected={selectedVehicleCategory === 'own'}
                    />: {selectedVehicleCategory === 'hired' ? '0L' : (filteredData.summary.ownRfid + filteredData.summary.ownMaster).toLocaleString() + 'L'}
                  </div>
                  <div className="text-blue-200">
                    <ClickableLink 
                      value="Hired" 
                      type="hired" 
                      onClick={handleFuelBreakdownClick}
                      className="text-blue-200 hover:text-white"
                      isSelected={selectedVehicleCategory === 'hired'}
                    />: {selectedVehicleCategory === 'own' ? '0L' : (filteredData.summary.hiredRfid + filteredData.summary.hiredMaster).toLocaleString() + 'L'}
                  </div>
                </div>
                <div>
                  <div className="text-blue-200">
                    <ClickableLink 
                      value="RFID" 
                      type="rfid" 
                      onClick={handleTagTypeClick}
                      className="text-blue-200 hover:text-white"
                      isSelected={selectedTagType === 'rfid'}
                    />: {selectedTagType === 'master' ? '0L' : 
                         (selectedVehicleCategory === 'own' ? filteredData.summary.ownRfid :
                          selectedVehicleCategory === 'hired' ? filteredData.summary.hiredRfid :
                          filteredData.summary.ownRfid + filteredData.summary.hiredRfid).toLocaleString() + 'L'}
                  </div>
                  <div className="text-blue-200">
                    <ClickableLink 
                      value="Master" 
                      type="master" 
                      onClick={handleTagTypeClick}
                      className="text-blue-200 hover:text-white"
                      isSelected={selectedTagType === 'master'}
                    />: {selectedTagType === 'rfid' ? '0L' :
                         (selectedVehicleCategory === 'own' ? filteredData.summary.ownMaster :
                          selectedVehicleCategory === 'hired' ? filteredData.summary.hiredMaster :
                          filteredData.summary.ownMaster + filteredData.summary.hiredMaster).toLocaleString() + 'L'}
                  </div>
                </div>
              </div>
            </div>
            <div className="w-12 h-12 lg:w-16 lg:h-16 bg-blue-400 bg-opacity-30 rounded-xl flex items-center justify-center ml-4">
              <Fuel className="w-6 h-6 lg:w-8 lg:h-8" />
            </div>
          </div>
        </div>

        {/* Active Vehicles Card */}
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg text-white p-4 lg:p-6">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-green-100 text-sm font-medium">Active Vehicles</p>
              <p className="text-2xl lg:text-3xl font-bold mt-2">{filteredData.summary.activeVehicles}</p>
              <div className="mt-3 text-xs lg:text-sm space-y-1">
                <div className="text-green-200">
                  <ClickableLink 
                    value="Own" 
                    type="own" 
                    onClick={handleFuelBreakdownClick}
                    className="text-green-200 hover:text-white"
                    isSelected={selectedVehicleCategory === 'own'}
                  />: {selectedVehicleCategory === 'hired' ? 0 : filteredData.summary.ownVehicles}
                </div>
                <div className="text-green-200">
                  <ClickableLink 
                    value="Hired" 
                    type="hired" 
                    onClick={handleFuelBreakdownClick}
                    className="text-green-200 hover:text-white"
                    isSelected={selectedVehicleCategory === 'hired'}
                  />: {selectedVehicleCategory === 'own' ? 0 : filteredData.summary.hireVehicles}
                </div>
              </div>
            </div>
            <div className="w-12 h-12 lg:w-16 lg:h-16 bg-green-400 bg-opacity-30 rounded-xl flex items-center justify-center ml-4">
              <Truck className="w-6 h-6 lg:w-8 lg:h-8" />
            </div>
          </div>
        </div>

        {/* Total Transactions Card */}
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg text-white p-4 lg:p-6">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-purple-100 text-sm font-medium">Total Transactions</p>
              <p className="text-2xl lg:text-3xl font-bold mt-2">{filteredData.realtimeTransactions.length}</p>
              <div className="mt-3 grid grid-cols-2 gap-2 text-xs lg:text-sm">
                <div>
                  <div className="text-purple-200">
                    <ClickableLink 
                      value="Own" 
                      type="own" 
                      onClick={handleFuelBreakdownClick}
                      className="text-purple-200 hover:text-white"
                      isSelected={selectedVehicleCategory === 'own'}
                    />: {filteredData.realtimeTransactions.filter(t => t.category === 'Own').length}
                  </div>
                  <div className="text-purple-200">
                    <ClickableLink 
                      value="Hired" 
                      type="hired" 
                      onClick={handleFuelBreakdownClick}
                      className="text-purple-200 hover:text-white"
                      isSelected={selectedVehicleCategory === 'hired'}
                    />: {filteredData.realtimeTransactions.filter(t => t.category === 'Hired').length}
                  </div>
                </div>
                <div>
                  <div className="text-purple-200">
                    <ClickableLink 
                      value="RFID" 
                      type="rfid" 
                      onClick={handleTagTypeClick}
                      className="text-purple-200 hover:text-white"
                      isSelected={selectedTagType === 'rfid'}
                    />: {filteredData.realtimeTransactions.filter(t => t.tagType === 'RFID').length}
                  </div>
                  <div className="text-purple-200">
                    <ClickableLink 
                      value="Master" 
                      type="master" 
                      onClick={handleTagTypeClick}
                      className="text-purple-200 hover:text-white"
                      isSelected={selectedTagType === 'master'}
                    />: {filteredData.realtimeTransactions.filter(t => t.tagType === 'Master').length}
                  </div>
                </div>
              </div>
            </div>
            <div className="w-12 h-12 lg:w-16 lg:h-16 bg-purple-400 bg-opacity-30 rounded-xl flex items-center justify-center ml-4">
              <Activity className="w-6 h-6 lg:w-8 lg:h-8" />
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Fuel Consumption Graph */}
      <InteractiveFuelConsumptionGraph />

      {/* Vehicle Types Analytics */}
      <div>
        <h2 className="text-xl lg:text-2xl font-bold text-gray-900 mb-4 lg:mb-6">Fleet Analytics by Type</h2>
        <VehicleTypeAnalytics />
      </div>

      {/* Recent Transactions */}
      <RecentTransactions />
    </div>
  );


  const renderPumpStatus = () => {
  const { fromDate, toDate } = getPumpEffectiveRange();

  return (
    <div className="space-y-6">
      {/* Date Range Controls (like consumption) */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Pump Status</h3>
            <p className="text-sm text-gray-600">Filter by period or set a custom range. Data updates live from API.</p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <select
              value={pumpRange}
              onChange={(e) => {
                const v = e.target.value;
                setPumpRange(v);
                setPumpShowCustom(v === 'custom');
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
            >
              <option value="7days">Past 7 days</option>
              <option value="30days">Past 30 days</option>
              <option value="90days">Past 90 days</option>
              <option value="custom">Custom range</option>
            </select>

            <button
              onClick={() => setPumpShowCustom((s) => !s)}
              className={`px-3 py-2 rounded-lg text-sm border ${pumpShowCustom ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-gray-50 border-gray-200 text-gray-700'}`}
              disabled={pumpRange !== 'custom'}
            >
              {pumpShowCustom ? 'Hide Calendar' : 'Choose Dates'}
            </button>
          </div>
        </div>

        {/* Custom Date Range Picker */}
        {pumpShowCustom && pumpRange === 'custom' && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
                <input
                  type="date"
                  value={pumpCustomFrom}
                  onChange={(e) => handlePumpDateChange('from', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
                <input
                  type="date"
                  value={pumpCustomTo}
                  onChange={(e) => handlePumpDateChange('to', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex space-x-3">
                <button
                  onClick={applyPumpDateFilter}
                  disabled={!pumpCustomFrom || !pumpCustomTo}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
                >
                  Apply Filter
                </button>
                <button
                  onClick={clearPumpDateFilter}
                  className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  Clear
                </button>
              </div>
              {pumpFilterApplied && (
                <div className="flex items-center text-sm text-green-600 font-medium">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                  Filter Applied
                </div>
              )}
            </div>
          </div>
        )}
        {/* Current Date Range Display */}
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
          📅 Current Range:&nbsp;
          <span className="font-medium">
            {fromDate} to {toDate}
          </span>
        </div>
      </div>

      {/* Summary cards (same design) */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Pump Performance Overview</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg">
            <div className="text-3xl font-bold text-blue-600">
              {pumpList.reduce((s, p) => s + (p.todayDispensed || 0), 0).toLocaleString()}L
            </div>
            <div className="text-sm text-blue-600 mt-2">Total Dispensed (range)</div>
          </div>

          <div className="text-center p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-lg">
            <div className="text-3xl font-bold text-green-600">
              {pumpList.reduce((s, p) => s + (p.totalTransactions || 0), 0)}
            </div>
            <div className="text-sm text-green-600 mt-2">Total Transactions</div>
          </div>

          <div className="text-center p-6 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg">
            <div className="text-3xl font-bold text-purple-600">
              {pumpList.filter((p) => p.status === 'Active').length}/{pumpList.length}
            </div>
            <div className="text-sm text-purple-600 mt-2">Active Pumps</div>
          </div>
        </div>
      </div>

      {/* Cards grid (previous design; just swap data + add spinner + guard tank bar) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {pumpLoading ? (
          <div className="col-span-full">
            <LoadingSpinner label="Loading pump status..." />
          </div>
        ) : pumpError ? (
          <div className="col-span-full p-4 bg-red-50 text-red-700 rounded-lg border border-red-200">
            {pumpError}
          </div>
        ) : pumpList.length === 0 ? (
          <div className="col-span-full p-8 text-center bg-white rounded-xl border border-gray-100">
            <p className="text-gray-600">No data for the selected date range.</p>
          </div>
        ) : (
          pumpList.map((pump) => (
            <div
              key={`${pump.pumpId}-${pump.pumpName}`}
              className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-shadow"
            >
              <div className="text-center mb-4">
                <h3 className="font-bold text-gray-900 text-lg">{pump.pumpId}</h3>
                <p className="text-sm text-gray-600 font-medium">{pump.pumpName}</p>
                <span
                  className={`inline-block mt-2 px-3 py-1 text-sm font-medium rounded-full ${
                    pump.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                  }`}
                >
                  {pump.status}
                </span>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Project:</span>
                  <span className="font-medium text-right">{pump.project}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-600">Dispensed (range):</span>
                  <span className="font-bold text-blue-600">{(pump.todayDispensed || 0).toLocaleString()}L</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-600">Transactions:</span>
                  <span className="font-medium">{pump.totalTransactions}</span>
                </div>

                {/* Tank level gauge (guarded; only show if data exists) */}
                {Number.isFinite(pump.tankLevel) && Number.isFinite(pump.tankCapacity) && pump.tankCapacity > 0 && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Tank Level:</span>
                      <span className="font-medium">
                        {pump.tankLevel}L / {pump.tankCapacity}L
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          pump.tankLevel / pump.tankCapacity > 0.5
                            ? 'bg-green-500'
                            : pump.tankLevel / pump.tankCapacity > 0.25
                            ? 'bg-yellow-500'
                            : 'bg-red-500'
                        }`}
                        style={{ width: `${(pump.tankLevel / pump.tankCapacity) * 100}%` }}
                      />
                    </div>
                  </>
                )}

                <div className="pt-2 border-t">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Operator:</span>
                    <span className="font-medium">{pump.operator}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Contact:</span>
                    <span className="font-medium text-blue-600">{pump.operatorContact}</span>
                  </div>
                </div>

                {Array.isArray(pump.alerts) && pump.alerts.length > 0 && (
                  <div className="p-2 bg-red-50 rounded border border-red-200 mt-2">
                    <div className="flex items-center space-x-1">
                      <span className="text-xs text-red-600 font-medium">Alert</span>
                    </div>
                    {pump.alerts.map((a, idx) => (
                      <p key={idx} className="text-xs text-red-600 mt-1">
                        {a}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Enhanced Header */}
      <div className="bg-white shadow-lg border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                <Fuel className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">FDMS Dashboard</h1>
                <p className="text-gray-600">Megha Engineering & Infrastructure Ltd.</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600">Last Updated: {new Date().toLocaleTimeString()}</span>
              </div>
              <button className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 shadow-md transition-all">
                <RefreshCw className="w-4 h-4" />
                <span>Refresh</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Primary Navigation Tabs */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6">
          {/* Vehicle Category Filter */}
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center space-x-6">
              <span className="text-sm font-medium text-gray-700">Vehicle Category:</span>
              {['both', 'own', 'hired'].map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedVehicleCategory(category)}
                  className={`px-6 py-2 rounded-lg font-medium text-sm transition-all ${
                    selectedVehicleCategory === category
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {category === 'both' ? 'All Vehicles' : category === 'own' ? 'Own Vehicles' : 'Hired Vehicles'}
                </button>
              ))}
            </div>
            
            <div className="flex items-center space-x-6">
              <span className="text-sm font-medium text-gray-700">Tag Type:</span>
              {['both', 'rfid', 'master'].map((tagType) => (
                <button
                  key={tagType}
                  onClick={() => setSelectedTagType(tagType)}
                  className={`px-6 py-2 rounded-lg font-medium text-sm transition-all ${
                    selectedTagType === tagType
                      ? 'bg-purple-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {tagType === 'both' ? 'All Tags' : tagType === 'rfid' ? 'RFID Tags' : 'Master Tags'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Navigation */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6">
          <nav className="flex space-x-8">
            {[
              { id: 'dashboard', name: 'Dashboard', icon: BarChart3 },
              { id: 'pumps', name: 'Pump Status', icon: Fuel }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedView(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-all ${
                    selectedView === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {selectedView === 'dashboard' && renderDashboard()}
        {selectedView === 'pumps' && renderPumpStatus()}
      </div>
    </div>
  );
};

export default FDMS;