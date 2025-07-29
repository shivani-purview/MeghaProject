import React, { useState, useEffect } from 'react';
import { 
  Fuel, Truck, Users, BarChart3, Clock, MapPin, AlertTriangle, CheckCircle, 
  XCircle, Eye, Download, Filter, Calendar, RefreshCw, Zap, Settings, 
  TrendingUp, TrendingDown, Activity, Bell, Search, Plus, Edit, Trash2,
  PieChart, LineChart, DollarSign, Shield, Wrench, Navigation, Phone,
  User, Building, Gauge, Droplet, ThermometerSun, AlertOctagon
} from 'lucide-react';

const FDMS = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedVehicleType, setSelectedVehicleType] = useState('all');
  const [selectedPeriod, setSelectedPeriod] = useState('today');
  const [expandedVehicle, setExpandedVehicle] = useState(null);
  const [selectedView, setSelectedView] = useState('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProject, setSelectedProject] = useState('all');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [alertsFilter, setAlertsFilter] = useState('all');

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Comprehensive FDMS data for Megha Engineering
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
      totalFuelCost: 1421435,
      avgEfficiency: 6.8,
      lowFuelVehicles: 12,
      maintenanceAlerts: 8,
      fuelNormVsActual: 95.8,
      surplusEquipment: 5,
      utilizationRate: 87.3
    },
    projects: [
      { id: 'HM3', name: 'Hyderabad Metro Phase-III', vehicles: 45, fuelUsed: 3456, budget: 450000, spent: 421435 },
      { id: 'KI', name: 'Kaleshwaram Irrigation', vehicles: 38, fuelUsed: 4567, budget: 520000, spent: 485670 },
      { id: 'PD', name: 'Polavaram Dam', vehicles: 32, fuelUsed: 2890, budget: 380000, spent: 342890 },
      { id: 'ACC', name: 'Amaravati Capital City', vehicles: 28, fuelUsed: 2134, budget: 320000, spent: 298134 },
      { id: 'VRR', name: 'Vijayawada Ring Road', vehicles: 35, fuelUsed: 2800, budget: 400000, spent: 378000 }
    ],
    realtimeTransactions: [
      {
        id: "TXN-2025-001234",
        timestamp: "2025-07-29 14:45:22",
        vehicleNumber: "TS09FA1234",
        vehicleType: "Tipper",
        category: "Own",
        driverName: "Rajesh Kumar",
        driverId: "MEI-DR-001",
        driverPhone: "+91-9876543210",
        rfidTag: "RFID-001234",
        pumpNumber: "P-003",
        dispenserId: "D-003A",
        fuelType: "Diesel",
        quantityDispensed: 95.5,
        rate: 89.50,
        totalAmount: 8547.25,
        project: "Hyderabad Metro Phase-III",
        projectCode: "HM3",
        location: "Site-A Main Station",
        gpsLocation: "17.4065, 78.4772",
        beforeFillLevel: 12,
        afterFillLevel: 98,
        status: "Completed",
        mileage: 45234,
        fuelEfficiency: 4.2,
        operator: "Sunil Kumar",
        operatorId: "OP-001",
        approvedBy: "Site Manager",
        approvalTime: "2025-07-29 14:46:15",
        remarks: "Regular Fill - End of Shift",
        workingHours: 8.5,
        trips: 6,
        costCenter: "CC-HM3-001",
        issues: [],
        authMethod: "RFID + Biometric",
        fuelNorm: 4.5,
        variance: -6.7
      },
      {
        id: "TXN-2025-001235",
        timestamp: "2025-07-29 14:38:15",
        vehicleNumber: "AP29CK9876",
        vehicleType: "Excavator",
        category: "Hire",
        driverName: "Suresh Reddy",
        driverId: "HIRE-DR-045",
        driverPhone: "+91-9876543211",
        rfidTag: "RFID-009876",
        pumpNumber: "P-001",
        dispenserId: "D-001B",
        fuelType: "Diesel",
        quantityDispensed: 145.0,
        rate: 89.50,
        totalAmount: 12977.50,
        project: "Kaleshwaram Irrigation",
        projectCode: "KI",
        location: "Site-B Secondary Station",
        gpsLocation: "18.2543, 79.8371",
        beforeFillLevel: 18,
        afterFillLevel: 95,
        status: "Completed",
        operatingHours: 1456,
        fuelEfficiency: 12.5,
        operator: "Ramesh Singh",
        operatorId: "OP-002",
        approvedBy: "Project Engineer",
        approvalTime: "2025-07-29 14:39:08",
        remarks: "Regular Fill - Heavy Operation Day",
        vendorName: "L&T Construction Equipment",
        vendorCode: "VND-001",
        workingHours: 9.2,
        costCenter: "CC-KI-002",
        hireRate: 2500,
        issues: [],
        authMethod: "RFID + PIN",
        fuelNorm: 13.0,
        variance: -3.8
      }
      // Additional transactions...
    ],
    vehicleTypeWise: [
      {
        type: "Tippers/Dumpers",
        icon: "🚛",
        total: 52,
        own: 32,
        hire: 20,
        totalFuel: 4156,
        avgConsumption: 79.9,
        efficiency: 4.2,
        activeToday: 45,
        fuelCost: 371964,
        transactions: 127,
        alerts: 2,
        utilization: 89.5,
        breakdown: 2,
        details: [
          {
            vehicleNumber: "TS09FA1234",
            category: "Own",
            driver: "Rajesh Kumar",
            driverPhone: "+91-9876543210",
            project: "Hyderabad Metro Phase-III",
            lastFill: "2025-07-29 14:45:22",
            quantity: 95.5,
            mileage: 45234,
            fuelLevel: 98,
            status: "Active",
            location: "Under Operation - Site A",
            efficiency: 4.2,
            totalFuelToday: 95.5,
            trips: 6,
            workingHours: 8.5,
            nextMaintenance: "2025-08-15",
            issues: [],
            costCenter: "CC-HM3-001",
            rfidTag: "RFID-001234",
            engineTemp: 87,
            oilPressure: 45,
            hydraulicTemp: 65,
            batteryVoltage: 12.8,
            gpsStatus: "Active",
            lastService: "2025-07-15",
            operatorLicense: "HMV-2024-001",
            insuranceExpiry: "2025-12-15",
            rtaExpiry: "2025-11-20"
          },
          {
            vehicleNumber: "AP28BC7890",
            category: "Own",
            driver: "Krishna Murthy",
            driverPhone: "+91-9876543214",
            project: "Vijayawada Ring Road",
            lastFill: "2025-07-29 13:45:18",
            quantity: 88.0,
            mileage: 38901,
            fuelLevel: 92,
            status: "Active",
            location: "Under Operation - Site B",
            efficiency: 4.0,
            totalFuelToday: 88.0,
            trips: 7,
            workingHours: 8.0,
            nextMaintenance: "2025-08-20",
            issues: [],
            costCenter: "CC-VRR-001",
            rfidTag: "RFID-007890",
            engineTemp: 82,
            oilPressure: 42,
            hydraulicTemp: 62,
            batteryVoltage: 12.6,
            gpsStatus: "Active",
            lastService: "2025-07-10",
            operatorLicense: "HMV-2024-045",
            insuranceExpiry: "2025-10-30",
            rtaExpiry: "2025-09-25"
          },
          {
            vehicleNumber: "TG11CD3456",
            category: "Hire",
            driver: "Ravi Kumar",
            driverPhone: "+91-9876543215",
            vendor: "Delta Logistics Pvt Ltd",
            vendorCode: "VND-003",
            project: "Warangal Industrial Park",
            lastFill: "2025-07-29 12:30:45",
            quantity: 82.5,
            mileage: 28745,
            fuelLevel: 85,
            status: "Active",
            location: "Under Operation - Site C",
            efficiency: 3.8,
            totalFuelToday: 165.0,
            trips: 9,
            workingHours: 9.5,
            hireRate: 1800,
            issues: ["Tire pressure low - addressed"],
            costCenter: "CC-WIP-002",
            rfidTag: "RFID-003456",
            engineTemp: 89,
            oilPressure: 38,
            hydraulicTemp: 68,
            batteryVoltage: 12.4,
            gpsStatus: "Active",
            vendorInsurance: "Valid till 2025-12-31",
            vendorRTA: "Valid till 2025-11-15"
          },
          {
            vehicleNumber: "KA09PQ2468",
            category: "Own",
            driver: "Sunil Reddy",
            driverPhone: "+91-9876543216",
            project: "Polavaram Dam",
            lastFill: "2025-07-29 11:15:30",
            quantity: 90.0,
            mileage: 52341,
            fuelLevel: 25,
            status: "Low Fuel Alert",
            location: "Returning to Base",
            efficiency: 4.1,
            totalFuelToday: 90.0,
            trips: 5,
            workingHours: 7.5,
            nextMaintenance: "2025-08-10",
            issues: ["Low fuel - requires immediate fill"],
            costCenter: "CC-PD-003",
            rfidTag: "RFID-002468",
            engineTemp: 91,
            oilPressure: 35,
            hydraulicTemp: 70,
            batteryVoltage: 12.2,
            gpsStatus: "Active",
            lastService: "2025-07-08",
            operatorLicense: "HMV-2024-089",
            insuranceExpiry: "2025-11-10",
            rtaExpiry: "2025-10-05"
          }
        ]
      },
      {
        type: "Excavators",
        icon: "🏗️",
        total: 34,
        own: 19,
        hire: 15,
        totalFuel: 5967,
        avgConsumption: 175.5,
        efficiency: 12.5,
        activeToday: 28,
        fuelCost: 534146,
        transactions: 78,
        alerts: 1,
        utilization: 92.1,
        breakdown: 1,
        details: [
          {
            vehicleNumber: "AP29CK9876",
            category: "Hire",
            driver: "Suresh Reddy",
            driverPhone: "+91-9876543211",
            vendor: "L&T Construction Equipment",
            vendorCode: "VND-001",
            project: "Kaleshwaram Irrigation",
            lastFill: "2025-07-29 14:38:15",
            quantity: 145.0,
            operatingHours: 1456,
            fuelLevel: 95,
            status: "Active",
            location: "Under Operation - Dam Site",
            efficiency: 12.5,
            totalFuelToday: 145.0,
            workingHours: 9.2,
            hireRate: 2500,
            nextMaintenance: "2025-08-05",
            issues: [],
            costCenter: "CC-KI-002",
            rfidTag: "RFID-009876",
            engineTemp: 86,
            oilPressure: 48,
            hydraulicTemp: 72,
            batteryVoltage: 13.1,
            gpsStatus: "Active",
            vendorInsurance: "Valid till 2025-12-20",
            vendorRTA: "Valid till 2025-10-30"
          },
          {
            vehicleNumber: "TS07EF2345",
            category: "Own",
            driver: "Prakash Singh",
            driverPhone: "+91-9876543217",
            project: "Amaravati Capital City",
            lastFill: "2025-07-29 13:15:30",
            quantity: 138.0,
            operatingHours: 2234,
            fuelLevel: 89,
            status: "Active",
            location: "Under Operation - Foundation Work",
            efficiency: 13.2,
            totalFuelToday: 138.0,
            workingHours: 8.2,
            nextMaintenance: "2025-08-12",
            issues: [],
            costCenter: "CC-ACC-001",
            rfidTag: "RFID-002345",
            engineTemp: 84,
            oilPressure: 46,
            hydraulicTemp: 69,
            batteryVoltage: 12.9,
            gpsStatus: "Active",
            lastService: "2025-07-12",
            operatorLicense: "HMV-2024-123",
            insuranceExpiry: "2025-12-05",
            rtaExpiry: "2025-11-18"
          }
        ]
      },
      {
        type: "Loaders",
        icon: "🚜",
        total: 28,
        own: 18,
        hire: 10,
        totalFuel: 2634,
        avgConsumption: 94.1,
        efficiency: 5.8,
        activeToday: 24,
        fuelCost: 235743,
        transactions: 65,
        alerts: 0,
        utilization: 85.7,
        breakdown: 0,
        details: [
          {
            vehicleNumber: "TG12AB5678",
            category: "Own",
            driver: "Venkat Rao",
            driverPhone: "+91-9876543212",
            project: "Polavaram Dam",
            lastFill: "2025-07-29 14:32:08",
            quantity: 75.0,
            mileage: 23456,
            fuelLevel: 88,
            status: "Active",
            location: "Under Operation - Material Loading",
            efficiency: 5.8,
            totalFuelToday: 75.0,
            trips: 8,
            workingHours: 7.8,
            nextMaintenance: "2025-08-18",
            issues: [],
            costCenter: "CC-PD-003",
            rfidTag: "RFID-005678",
            engineTemp: 80,
            oilPressure: 44,
            hydraulicTemp: 63,
            batteryVoltage: 12.7,
            gpsStatus: "Active",
            lastService: "2025-07-18",
            operatorLicense: "HMV-2024-067",
            insuranceExpiry: "2025-11-25",
            rtaExpiry: "2025-10-12"
          }
        ]
      },
      {
        type: "Cranes",
        icon: "🏗️",
        total: 22,
        own: 14,
        hire: 8,
        totalFuel: 2289,
        avgConsumption: 104.0,
        efficiency: 15.2,
        activeToday: 18,
        fuelCost: 204866,
        transactions: 35,
        alerts: 1,
        utilization: 78.3,
        breakdown: 1,
        details: [
          {
            vehicleNumber: "KA05MN7890",
            category: "Hire",
            driver: "Prakash Singh",
            driverPhone: "+91-9876543213",
            vendor: "ACE Crane Services",
            vendorCode: "VND-002",
            project: "Amaravati Capital City",
            lastFill: "2025-07-29 14:25:45",
            quantity: 125.0,
            operatingHours: 2234,
            fuelLevel: 92,
            status: "Active",
            location: "Under Operation - Heavy Lifting",
            efficiency: 15.2,
            totalFuelToday: 125.0,
            workingHours: 8.0,
            hireRate: 3500,
            nextMaintenance: "2025-08-08",
            issues: ["Minor hydraulic oil leak - reported"],
            costCenter: "CC-ACC-004",
            rfidTag: "RFID-007890",
            engineTemp: 88,
            oilPressure: 50,
            hydraulicTemp: 75,
            batteryVoltage: 13.0,
            gpsStatus: "Active",
            vendorInsurance: "Valid till 2025-12-15",
            vendorRTA: "Valid till 2025-11-08"
          }
        ]
      }
    ],
    pumpStatus: [
      {
        pumpId: "P-001",
        pumpName: "Main Station - Site A",
        dispensers: ["D-001A", "D-001B", "D-001C"],
        location: "Hyderabad Metro - Site A",
        coordinates: "17.4065, 78.4772",
        status: "Active",
        fuelType: "Diesel",
        todayDispensed: 1756.5,
        totalTransactions: 52,
        lastTransaction: "2025-07-29 14:45:22",
        tankLevel: 8500,
        tankCapacity: 12000,
        flowRate: 45.2,
        operator: "Sunil Kumar",
        operatorContact: "+91-9876543220",
        lastMaintenance: "2025-07-15",
        nextMaintenance: "2025-08-15",
        alerts: [],
        tankTemperature: 28,
        pumpPressure: 3.2,
        filterStatus: "Good",
        lastCalibration: "2025-07-01"
      },
      {
        pumpId: "P-002",
        pumpName: "Secondary Station - Site B",
        dispensers: ["D-002A", "D-002B"],
        location: "Kaleshwaram - Site B",
        coordinates: "18.2543, 79.8371",
        status: "Active",
        fuelType: "Diesel",
        todayDispensed: 1434.0,
        totalTransactions: 41,
        lastTransaction: "2025-07-29 14:32:08",
        tankLevel: 7200,
        tankCapacity: 10000,
        flowRate: 42.8,
        operator: "Ramesh Singh",
        operatorContact: "+91-9876543221",
        lastMaintenance: "2025-07-12",
        nextMaintenance: "2025-08-12",
        alerts: [],
        tankTemperature: 26,
        pumpPressure: 3.1,
        filterStatus: "Good",
        lastCalibration: "2025-06-28"
      },
      {
        pumpId: "P-003",
        pumpName: "Mobile Station - Site C",
        dispensers: ["D-003A"],
        location: "Polavaram - Site C",
        coordinates: "17.2403, 81.6412",
        status: "Maintenance",
        fuelType: "Diesel",
        todayDispensed: 892.5,
        totalTransactions: 28,
        lastTransaction: "2025-07-29 12:45:15",
        tankLevel: 6800,
        tankCapacity: 8000,
        flowRate: 0,
        operator: "Krishna Murthy",
        operatorContact: "+91-9876543222",
        lastMaintenance: "2025-07-29",
        nextMaintenance: "2025-08-29",
        alerts: ["Under maintenance - Filter replacement"],
        tankTemperature: 30,
        pumpPressure: 0,
        filterStatus: "Needs Replacement",
        lastCalibration: "2025-06-15"
      }
    ],
    alerts: [
      {
        id: "ALT-001",
        type: "theft",
        severity: "high",
        message: "Potential fuel theft detected - Vehicle TG09XY1234 - Unusual consumption pattern",
        timestamp: "2025-07-29 13:45:30",
        location: "Site-B",
        vehicleNumber: "TG09XY1234",
        status: "Active",
        assignedTo: "Security Team",
        details: "Vehicle consumed 40% more fuel than average for similar operations",
        action: "Investigation initiated"
      },
      {
        id: "ALT-002",
        type: "maintenance",
        severity: "medium",
        message: "Pump P-003 requires immediate maintenance - Filter clogged",
        timestamp: "2025-07-29 12:30:15",
        location: "Site-C",
        pumpId: "P-003",
        status: "In Progress",
        assignedTo: "Maintenance Team",
        details: "Fuel flow rate reduced by 60%, filter replacement required",
        action: "Maintenance crew dispatched"
      },
      {
        id: "ALT-003",
        type: "level",
        severity: "medium",
        message: "Multiple vehicles with low fuel levels - Immediate refill required",
        timestamp: "2025-07-29 11:15:45",
        location: "Multiple Sites",
        vehicleCount: 12,
        status: "Active",
        assignedTo: "Operations Team",
        details: "12 vehicles below 30% fuel level, 3 below 15%",
        action: "Fuel trucks dispatched"
      },
      {
        id: "ALT-004",
        type: "efficiency",
        severity: "low",
        message: "Vehicle AP28BC7890 showing reduced fuel efficiency",
        timestamp: "2025-07-29 10:22:18",
        location: "Site-B",
        vehicleNumber: "AP28BC7890",
        status: "Acknowledged",
        assignedTo: "Maintenance Team",
        details: "Fuel efficiency dropped from 4.2 to 3.8 L/Hr over past week",
        action: "Scheduled for inspection"
      },
      {
        id: "ALT-005",
        type: "security",
        severity: "high",
        message: "Unauthorized RFID access attempt detected",
        timestamp: "2025-07-29 09:45:12",
        location: "Site-A",
        rfidTag: "RFID-999999",
        status: "Resolved",
        assignedTo: "Security Team",
        details: "Unknown RFID tag attempted access to Pump P-001",
        action: "Security protocols updated"
      }
    ],
    fuelConsumptionTrends: [
      { date: '2025-07-23', ownVehicles: 12450, hireVehicles: 8920, total: 21370 },
      { date: '2025-07-24', ownVehicles: 13200, hireVehicles: 9340, total: 22540 },
      { date: '2025-07-25', ownVehicles: 11890, hireVehicles: 8760, total: 20650 },
      { date: '2025-07-26', ownVehicles: 12780, hireVehicles: 9120, total: 21900 },
      { date: '2025-07-27', ownVehicles: 13540, hireVehicles: 9680, total: 23220 },
      { date: '2025-07-28', ownVehicles: 12980, hireVehicles: 9230, total: 22210 },
      { date: '2025-07-29', ownVehicles: 13847, hireVehicles: 9456, total: 23303 }
    ]
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'active': return 'text-green-600 bg-green-100 border-green-200';
      case 'completed': return 'text-blue-600 bg-blue-100 border-blue-200';
      case 'maintenance': return 'text-orange-600 bg-orange-100 border-orange-200';
      case 'inactive': return 'text-gray-600 bg-gray-100 border-gray-200';
      case 'low fuel alert': return 'text-red-600 bg-red-100 border-red-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getCategoryColor = (category) => {
    return category === 'Own' ? 'text-green-600 bg-green-100 border-green-200' : 'text-purple-600 bg-purple-100 border-purple-200';
  };

  const getAlertColor = (severity) => {
    switch (severity) {
      case 'high': return 'text-red-600 bg-red-50 border-red-200';
      case 'medium': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'low': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const filteredVehicleTypes = fdmsData.vehicleTypeWise.filter(vehicleType => {
    if (selectedCategory === 'all') return true;
    return selectedCategory === 'own' ? vehicleType.own > 0 : vehicleType.hire > 0;
  });

  const filteredTransactions = fdmsData.realtimeTransactions.filter(transaction => {
    const matchesSearch = transaction.vehicleNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.driverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.project.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesProject = selectedProject === 'all' || transaction.projectCode === selectedProject;
    const matchesCategory = selectedCategory === 'all' || 
                           (selectedCategory === 'own' && transaction.category === 'Own') ||
                           (selectedCategory === 'hire' && transaction.category === 'Hire');
    return matchesSearch && matchesProject && matchesCategory;
  });

  const filteredAlerts = fdmsData.alerts.filter(alert => {
    if (alertsFilter === 'all') return true;
    return alert.severity === alertsFilter;
  });

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Fuel Dispensed</p>
              <p className="text-2xl font-bold text-gray-900">{fdmsData.summary.totalDispensed.toLocaleString()} L</p>
              <p className="text-sm text-green-600">+12.3% from yesterday</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Fuel className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Vehicles</p>
              <p className="text-2xl font-bold text-gray-900">{fdmsData.summary.activeVehicles}</p>
              <p className="text-sm text-blue-600">{fdmsData.summary.ownVehicles} Own, {fdmsData.summary.hireVehicles} Hire</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Truck className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Fuel Cost Today</p>
              <p className="text-2xl font-bold text-gray-900">₹{fdmsData.summary.totalFuelCost.toLocaleString()}</p>
              <p className="text-sm text-gray-600">Avg. ₹{fdmsData.summary.avgEfficiency}/L efficiency</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Alerts</p>
              <p className="text-2xl font-bold text-gray-900">{fdmsData.alerts.filter(a => a.status === 'Active').length}</p>
              <p className="text-sm text-red-600">{fdmsData.summary.fuelTheftAlerts} theft alerts</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Project Overview */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Project-wise Fuel Consumption</h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            {fdmsData.projects.map((project) => (
              <div key={project.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <h4 className="font-medium text-gray-900">{project.name}</h4>
                  <p className="text-sm text-gray-600">{project.vehicles} vehicles • {project.fuelUsed}L fuel</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">₹{project.spent.toLocaleString()}</p>
                  <p className="text-xs text-gray-500">{((project.spent/project.budget)*100).toFixed(1)}% of budget</p>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-center">
            <div className="text-center">
              <div className="w-32 h-32 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mb-4">
                <div className="text-white text-center">
                  <div className="text-2xl font-bold">{fdmsData.summary.utilizationRate}%</div>
                  <div className="text-sm">Utilization</div>
                </div>
              </div>
              <p className="text-sm text-gray-600">Overall Equipment Utilization</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Recent Fuel Transactions</h3>
          <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">View All</button>
        </div>
        <div className="space-y-4">
          {fdmsData.realtimeTransactions.slice(0, 3).map((transaction) => (
            <div key={transaction.id} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Fuel className="w-6 h-6 text-blue-600" />
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <h4 className="font-medium text-gray-900">{transaction.vehicleNumber}</h4>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getCategoryColor(transaction.category)}`}>
                    {transaction.category}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{transaction.driverName} • {transaction.project}</p>
                <p className="text-xs text-gray-500">{transaction.timestamp}</p>
              </div>
              <div className="text-right">
                <p className="font-medium text-gray-900">{transaction.quantityDispensed}L</p>
                <p className="text-sm text-gray-600">₹{transaction.totalAmount.toLocaleString()}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderVehicleTypeDetails = () => (
    <div className="space-y-6">
      {/* Vehicle Type Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredVehicleTypes.map((vehicleType) => (
          <div key={vehicleType.type} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="text-2xl">{vehicleType.icon}</div>
                <div>
                  <h3 className="font-semibold text-gray-900">{vehicleType.type}</h3>
                  <p className="text-sm text-gray-600">{vehicleType.total} total vehicles</p>
                </div>
              </div>
              <button
                onClick={() => setExpandedVehicle(expandedVehicle === vehicleType.type ? null : vehicleType.type)}
                className="text-blue-600 hover:text-blue-700"
              >
                <Eye className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center p-3 bg-green-50 rounded-lg">
                <p className="text-lg font-bold text-green-600">{vehicleType.own}</p>
                <p className="text-xs text-green-600">Own</p>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded-lg">
                <p className="text-lg font-bold text-purple-600">{vehicleType.hire}</p>
                <p className="text-xs text-purple-600">Hire</p>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Fuel Used:</span>
                <span className="font-medium">{vehicleType.totalFuel}L</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Efficiency:</span>
                <span className="font-medium">{vehicleType.efficiency}L/Hr</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Active Today:</span>
                <span className="font-medium">{vehicleType.activeToday}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Utilization:</span>
                <span className="font-medium">{vehicleType.utilization}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Fuel Cost:</span>
                <span className="font-medium">₹{vehicleType.fuelCost.toLocaleString()}</span>
              </div>
              {vehicleType.alerts > 0 && (
                <div className="flex justify-between">
                  <span className="text-red-600">Alerts:</span>
                  <span className="font-medium text-red-600">{vehicleType.alerts}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Expanded Vehicle Details */}
      {expandedVehicle && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            {expandedVehicle} - Detailed Vehicle Information
          </h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehicle</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Category</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Driver</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Project</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fuel Level</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Last Fill</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {fdmsData.vehicleTypeWise
                  .find(vt => vt.type === expandedVehicle)
                  ?.details.map((vehicle) => (
                    <tr key={vehicle.vehicleNumber} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{vehicle.vehicleNumber}</div>
                          <div className="text-sm text-gray-500">RFID: {vehicle.rfidTag}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getCategoryColor(vehicle.category)}`}>
                          {vehicle.category}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm font-medium text-gray-900">{vehicle.driver}</div>
                          <div className="text-sm text-gray-500">{vehicle.driverPhone}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{vehicle.project}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(vehicle.status)}`}>
                          {vehicle.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${vehicle.fuelLevel > 50 ? 'bg-green-500' : vehicle.fuelLevel > 25 ? 'bg-yellow-500' : 'bg-red-500'}`}
                              style={{ width: `${vehicle.fuelLevel}%` }}
                            ></div>
                          </div>
                          <span className="ml-2 text-sm text-gray-600">{vehicle.fuelLevel}%</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <div className="text-sm text-gray-900">{vehicle.lastFill.split(' ')[1]}</div>
                          <div className="text-sm text-gray-500">{vehicle.quantity}L</div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button className="text-blue-600 hover:text-blue-900 mr-3">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button className="text-green-600 hover:text-green-900 mr-3">
                          <MapPin className="w-4 h-4" />
                        </button>
                        <button className="text-purple-600 hover:text-purple-900">
                          <Phone className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );

  const renderTransactions = () => (
    <div className="space-y-6">
      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search vehicles, drivers, projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Projects</option>
            {fdmsData.projects.map(project => (
              <option key={project.id} value={project.id}>{project.name}</option>
            ))}
          </select>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="all">All Categories</option>
            <option value="own">Own Vehicles</option>
            <option value="hire">Hire Vehicles</option>
          </select>

          <button className="flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Real-time Fuel Transactions</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transaction</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehicle Details</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Driver</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fuel Details</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Project</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTransactions.map((transaction) => (
                <tr key={transaction.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{transaction.id}</div>
                      <div className="text-sm text-gray-500">{transaction.timestamp}</div>
                      <div className="text-xs text-gray-400">Pump: {transaction.pumpNumber}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{transaction.vehicleNumber}</div>
                      <div className="text-sm text-gray-500">{transaction.vehicleType}</div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getCategoryColor(transaction.category)}`}>
                        {transaction.category}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{transaction.driverName}</div>
                      <div className="text-sm text-gray-500">{transaction.driverId}</div>
                      <div className="text-xs text-gray-400">{transaction.driverPhone}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{transaction.quantityDispensed}L</div>
                      <div className="text-sm text-gray-500">₹{transaction.totalAmount.toLocaleString()}</div>
                      <div className="text-xs text-gray-400">Rate: ₹{transaction.rate}/L</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{transaction.projectCode}</div>
                      <div className="text-sm text-gray-500">{transaction.location}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(transaction.status)}`}>
                      {transaction.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button className="text-blue-600 hover:text-blue-900 mr-3">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="text-green-600 hover:text-green-900 mr-3">
                      <Download className="w-4 h-4" />
                    </button>
                    <button className="text-purple-600 hover:text-purple-900">
                      <MapPin className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderAlerts = () => (
    <div className="space-y-6">
      {/* Alert Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">Alert Management</h3>
          <div className="flex items-center space-x-4">
            <select
              value={alertsFilter}
              onChange={(e) => setAlertsFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="all">All Alerts</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
            <button className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
              <CheckCircle className="w-4 h-4" />
              <span>Mark All Read</span>
            </button>
          </div>
        </div>
      </div>

      {/* Alert Cards */}
      <div className="space-y-4">
        {filteredAlerts.map((alert) => (
          <div key={alert.id} className={`rounded-lg border p-6 ${getAlertColor(alert.severity)}`}>
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-4">
                <div className="mt-1">
                  {alert.type === 'theft' && <Shield className="w-5 h-5 text-red-600" />}
                  {alert.type === 'maintenance' && <Wrench className="w-5 h-5 text-orange-600" />}
                  {alert.type === 'level' && <Fuel className="w-5 h-5 text-blue-600" />}
                  {alert.type === 'efficiency' && <TrendingDown className="w-5 h-5 text-yellow-600" />}
                  {alert.type === 'security' && <AlertOctagon className="w-5 h-5 text-red-600" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <h4 className="font-medium text-gray-900">{alert.message}</h4>
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      alert.severity === 'high' ? 'bg-red-100 text-red-800' :
                      alert.severity === 'medium' ? 'bg-orange-100 text-orange-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {alert.severity.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{alert.details}</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span className="flex items-center space-x-1">
                      <Clock className="w-4 h-4" />
                      <span>{alert.timestamp}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <MapPin className="w-4 h-4" />
                      <span>{alert.location}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <User className="w-4 h-4" />
                      <span>{alert.assignedTo}</span>
                    </span>
                  </div>
                  {alert.action && (
                    <div className="mt-2 text-sm text-blue-600 font-medium">
                      Action: {alert.action}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(alert.status)}`}>
                  {alert.status}
                </span>
                <button className="text-gray-400 hover:text-gray-600">
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderPumpStatus = () => (
    <div className="space-y-6">
      {/* Pump Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {fdmsData.pumpStatus.map((pump) => (
          <div key={pump.pumpId} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-gray-900">{pump.pumpName}</h3>
                <p className="text-sm text-gray-600">{pump.pumpId}</p>
              </div>
              <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(pump.status)}`}>
                {pump.status}
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Location:</span>
                <span className="font-medium">{pump.location}</span>
              </div>
              
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Today Dispensed:</span>
                <span className="font-medium">{pump.todayDispensed}L</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Transactions:</span>
                <span className="font-medium">{pump.totalTransactions}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Flow Rate:</span>
                <span className="font-medium">{pump.flowRate}L/min</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Tank Level:</span>
                <span className="font-medium">{pump.tankLevel}L / {pump.tankCapacity}L</span>
              </div>

              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className={`h-2 rounded-full ${(pump.tankLevel/pump.tankCapacity) > 0.5 ? 'bg-green-500' : (pump.tankLevel/pump.tankCapacity) > 0.25 ? 'bg-yellow-500' : 'bg-red-500'}`}
                  style={{ width: `${(pump.tankLevel/pump.tankCapacity)*100}%` }}
                ></div>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Operator:</span>
                <span className="font-medium">{pump.operator}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Contact:</span>
                <span className="font-medium">{pump.operatorContact}</span>
              </div>

              {pump.alerts.length > 0 && (
                <div className="mt-3 p-2 bg-orange-50 rounded border border-orange-200">
                  <p className="text-sm text-orange-600 font-medium">Alerts:</p>
                  {pump.alerts.map((alert, index) => (
                    <p key={index} className="text-xs text-orange-600">{alert}</p>
                  ))}
                </div>
              )}

              <div className="flex space-x-2 mt-4">
                <button className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 text-sm bg-blue-50 text-blue-600 rounded hover:bg-blue-100">
                  <Eye className="w-4 h-4" />
                  <span>Details</span>
                </button>
                <button className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 text-sm bg-green-50 text-green-600 rounded hover:bg-green-100">
                  <MapPin className="w-4 h-4" />
                  <span>Location</span>
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Additional Pump Analytics */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Pump Performance Analytics</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">
              {fdmsData.pumpStatus.reduce((sum, pump) => sum + pump.todayDispensed, 0).toLocaleString()}L
            </div>
            <div className="text-sm text-blue-600">Total Dispensed Today</div>
          </div>
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {fdmsData.pumpStatus.reduce((sum, pump) => sum + pump.totalTransactions, 0)}
            </div>
            <div className="text-sm text-green-600">Total Transactions</div>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">
              {fdmsData.pumpStatus.filter(pump => pump.status === 'Active').length}/{fdmsData.pumpStatus.length}
            </div>
            <div className="text-sm text-purple-600">Active Pumps</div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg">
                <Fuel className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">FDMS - Fuel Dispense Management System</h1>
                <p className="text-gray-600">Megha Engineering & Infrastructure Ltd. - Real-time Fuel Monitoring</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-sm font-medium text-gray-900">
                  {currentTime.toLocaleDateString('en-IN', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </div>
                <div className="text-lg font-bold text-blue-600">
                  {currentTime.toLocaleTimeString('en-IN')}
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <select 
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                >
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                  <option value="quarter">This Quarter</option>
                </select>
                
                <button className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 shadow-sm">
                  <RefreshCw className="w-4 h-4" />
                  <span>Refresh</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6">
          <nav className="flex space-x-8">
            {[
              { id: 'dashboard', name: 'Dashboard', icon: BarChart3 },
              { id: 'vehicles', name: 'Vehicle Types', icon: Truck },
              { id: 'transactions', name: 'Transactions', icon: Activity },
              { id: 'alerts', name: 'Alerts', icon: Bell },
              { id: 'pumps', name: 'Pump Status', icon: Fuel }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setSelectedView(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                    selectedView === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.name}</span>
                  {tab.id === 'alerts' && fdmsData.alerts.filter(a => a.status === 'Active').length > 0 && (
                    <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1">
                      {fdmsData.alerts.filter(a => a.status === 'Active').length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {selectedView === 'dashboard' && renderDashboard()}
        {selectedView === 'vehicles' && renderVehicleTypeDetails()}
        {selectedView === 'transactions' && renderTransactions()}
        {selectedView === 'alerts' && renderAlerts()}
        {selectedView === 'pumps' && renderPumpStatus()}
      </div>
    </div>
  );
};

export default FDMS;