import { useState, useMemo, useCallback } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"

// Simple SVG Icons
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

// Helper to format date consistently
const formatDate = (dateString) => {
  if (!dateString) return "N/A"
  try {
    // Ensure dateString is correctly parsed as UTC to avoid timezone issues for comparison
    const date = new Date(dateString);
    if (isNaN(date.getTime())) {
      throw new Error("Invalid Date String");
    }
    return date.toISOString().split("T")[0]; // Returns YYYY-MM-DD
  } catch (e) {
    console.error("Error formatting date:", e, "Input:", dateString);
    return "Invalid Date";
  }
}

// Mock Data Generation
const generateMockData = () => {
  const assetTypes = ["Excavator", "Bulldozer", "Dump Truck", "Crane", "Loader", "Tipper"]
  const ownHireStatus = ["Owned", "Hired"]
  const idleReasons = ["No Work Front", "Operator Not Available", "Breakdown", "Maintenance"]
  const surplusReasons = ["Project Completion", "Contract Ended", "Equipment Upgrade", "Market Demand Low"]

  const data = []
  const now = new Date()

  for (let i = 0; i < 50; i++) {
    const statusRand = Math.random()
    let status,
      reason,
      agingDays = 0,
      lastUsed = null,
      idleSince = null

    if (statusRand < 0.05) {
      status = "Under Repair"
      reason = "Scheduled Maintenance"
    } else if (statusRand < 0.35) {
      status = "Idle"
      reason = idleReasons[Math.floor(Math.random() * idleReasons.length)]
      agingDays = Math.floor(Math.random() * 15) + 1 // 1 to 15 days idle
      idleSince = formatDate(new Date(now.getTime() - agingDays * 24 * 60 * 60 * 1000))
    } else if (statusRand < 0.5) {
      status = "Surplus"
      reason = surplusReasons[Math.floor(Math.random() * surplusReasons.length)]
      agingDays = Math.floor(Math.random() * 90) + 1 // 1 to 90 days surplus
      // For surplus, lastUsed should be a past date, simulating when it became surplus
      const randomPastDate = new Date(
        now.getFullYear(),
        now.getMonth() - Math.floor(Math.random() * 8), // Up to 8 months in the past
        Math.floor(Math.random() * 28) + 1,
      );
      lastUsed = formatDate(randomPastDate);
    } else {
      status = "Operational"
      reason = null
    }

    const vehicleId = `V${(i + 1000).toString()}`
    const equipmentNumber = `MH${Math.floor(1000 + Math.random() * 9000)}`

    data.push({
      id: vehicleId,
      equipmentNumber,
      type: assetTypes[Math.floor(Math.random() * assetTypes.length)],
      ownHire: ownHireStatus[Math.floor(Math.random() * ownHireStatus.length)],
      status,
      reason,
      agingDays,
      lastUsed, // Relevant for Surplus vehicles
      idleSince, // Relevant for Idle vehicles
    })
  }
  return data
}

const VehicleDashboard = () => {
  // State for main dashboard navigation and filters
  const [selectedButton, setSelectedButton] = useState(null) // Controls which main view is active (e.g., "idle", "surplus")
  const [filterOwnership, setFilterOwnership] = useState("All") // "All", "Owned", "Hired"
  const [mainSearchTerm, setMainSearchTerm] = useState("") // Global search input
  const [filterDate, setFilterDate] = useState("") // YYYY-MM-DD format for date filtering (e.g., "Idle Since" or "Last Used")
  const [filterDateType, setFilterDateType] = useState("idleSince") // 'idleSince' or 'lastUsed' - determines which date field to filter on

  // State for drill-down functionality (nested graphs)
  const [idleDrillLevel, setIdleDrillLevel] = useState(1) // 1: Reasons, 2: Asset Types, 3: Individual Assets
  const [selectedDrillReason, setSelectedDrillReason] = useState(null) // Stores the reason selected for L2 drill-down
  const [selectedDrillAssetType, setSelectedDrillAssetType] = useState(null) // Stores the asset type selected for L3 drill-down
  const [topNFilter, setTopNFilter] = useState(10) // For limiting results in L3 individual asset view

  // State for alerts and assignments
  const [alertAssignments, setAlertAssignments] = useState({}) // Stores assignments for overall alerts
  const [editingAssignment, setEditingAssignment] = useState(null) // Which alert is currently being edited
  const [dayAssignments, setDayAssignments] = useState({}) // Stores day-by-day work assignments for consecutive idle alerts
  const [editingDayAssignment, setEditingDayAssignment] = useState(null) // Which day assignment is being edited
  const [showConsecutiveAlertsBox, setShowConsecutiveAlertsBox] = useState(false) // Toggle visibility of the consecutive alerts section

  // State for manual reason/date editing for individual vehicles
  const [editingIdleReasonId, setEditingIdleReasonId] = useState(null)
  const [currentIdleReason, setCurrentIdleReason] = useState({ reason: "", date: "" })
  const [editingSurplusReasonId, setEditingSurplusReasonId] = useState(null)
  const [currentSurplusReason, setCurrentSurplusReason] = useState({ reason: "", date: "" })
  const idleReasonOptions = ["No Work Front", "Operator Not Available", "Breakdown", "Maintenance", "Other"];
  const surplusReasonOptions = ["Project Completion", "Contract Ended", "Equipment Upgrade", "Market Demand Low", "Other"];

  // Initialize and manage the raw (unfiltered) vehicle data
  const [localRawData, setLocalRawData] = useState(generateMockData())

  // Memoized: Base filtered data based on main filters (ownership, search, status button, date filter)
  // This is the foundation for all other calculations and displays.
  const baseFilteredData = useMemo(() => {
    let filtered = localRawData; // Start with the raw data

    // Apply Ownership Filter
    if (filterOwnership !== "All") {
      filtered = filtered.filter((v) => v.ownHire === filterOwnership);
    }

    // Apply Status Button Filter
    if (selectedButton) {
      if (selectedButton === "idle") {
        filtered = filtered.filter((v) => v.status === "Idle");
        // Apply date filter for idle since
        if (filterDate && filterDateType === "idleSince") {
          const filterDateTime = new Date(filterDate);
          filtered = filtered.filter((v) => {
            if (v.idleSince && v.idleSince !== "N/A") {
              const idleSinceTime = new Date(v.idleSince);
              // Compare dates (ignoring time for 'on or before' logic)
              return idleSinceTime.setHours(0, 0, 0, 0) <= filterDateTime.setHours(0, 0, 0, 0);
            }
            return false;
          });
        }
      } else if (selectedButton === "surplus") {
        filtered = filtered.filter((v) => v.status === "Surplus");
        // Apply date filter for last used
        if (filterDate && filterDateType === "lastUsed") {
          const filterDateTime = new Date(filterDate);
          filtered = filtered.filter((v) => {
            if (v.lastUsed && v.lastUsed !== "N/A") {
              const lastUsedTime = new Date(v.lastUsed);
              // Compare dates (ignoring time for 'on or before' logic)
              return lastUsedTime.setHours(0, 0, 0, 0) <= filterDateTime.setHours(0, 0, 0, 0);
            }
            return false;
          });
        }
      } else if (selectedButton === "operational") {
        filtered = filtered.filter((v) => v.status === "Operational");
      } else if (selectedButton === "nowork") {
        filtered = filtered.filter((v) => v.status === "Idle" && v.reason === "No Work Front");
      } else if (selectedButton === "nooperator") {
        filtered = filtered.filter((v) => v.status === "Idle" && v.reason === "Operator Not Available");
      } else if (selectedButton === "breakdown") {
        filtered = filtered.filter((v) => v.status === "Idle" && v.reason === "Breakdown");
      }
    }

    // Apply Main Search Term Filter
    if (mainSearchTerm) {
      const searchLower = mainSearchTerm.toLowerCase();
      filtered = filtered.filter((item) =>
        Object.values(item).some((value) => String(value).toLowerCase().includes(searchLower)),
      );
    }
    return filtered;
  }, [localRawData, filterOwnership, selectedButton, mainSearchTerm, filterDate, filterDateType]);

  // Memoized: Data for the current drill-down level for charts and details table
  // This data is a subset of baseFilteredData based on drill-down selections.
  const currentDrillDownData = useMemo(() => {
    let drilledData = baseFilteredData;

    // Apply Reason Filter for L2/L3
    if (selectedDrillReason) {
      drilledData = drilledData.filter((v) => v.reason === selectedDrillReason);
    }
    // Apply Asset Type Filter for L3
    if (selectedDrillAssetType) {
      drilledData = drilledData.filter((v) => v.type === selectedDrillAssetType);
    }
    return drilledData;
  }, [baseFilteredData, selectedDrillReason, selectedDrillAssetType]); // Depends on baseFilteredData AND drill selections

  // Memoized: Stats for the main dashboard buttons (always based on raw data for overall counts)
  const stats = useMemo(() => {
    const idle = localRawData.filter((v) => v.status === "Idle")
    const surplus = localRawData.filter((v) => v.status === "Surplus")
    const operational = localRawData.filter((v) => v.status === "Operational")
    const noWork = idle.filter((v) => v.reason === "No Work Front")
    const noOperator = idle.filter((v) => v.reason === "Operator Not Available")
    const breakdown = idle.filter((v) => v.reason === "Breakdown")

    return {
      total: localRawData.length,
      idle: {
        total: idle.length,
        owned: idle.filter((v) => v.ownHire === "Owned").length,
        hired: idle.filter((v) => v.ownHire === "Hired").length,
      },
      surplus: {
        total: surplus.length,
        owned: surplus.filter((v) => v.ownHire === "Owned").length,
        hired: surplus.filter((v) => v.ownHire === "Hired").length,
      },
      operational: {
        total: operational.length,
        owned: operational.filter((v) => v.ownHire === "Owned").length,
        hired: operational.filter((v) => v.ownHire === "Hired").length,
      },
      noWork: {
        total: noWork.length,
        owned: noWork.filter((v) => v.ownHire === "Owned").length,
        hired: noWork.filter((v) => v.ownHire === "Hired").length,
      },
      noOperator: {
        total: noOperator.length,
        owned: noOperator.filter((v) => v.ownHire === "Owned").length,
        hired: noOperator.filter((v) => v.ownHire === "Hired").length,
      },
      breakdown: {
        total: breakdown.length,
        owned: breakdown.filter((v) => v.ownHire === "Owned").length,
        hired: breakdown.filter((v) => v.ownHire === "Hired").length,
      },
    }
  }, [localRawData]); // Depends only on raw data, so the main card counts update with any data change

  // Memoized: Idle specific stats for the summary boxes (always based on raw data for overall idle summary)
  const idleStats = useMemo(() => {
    const idleVehicles = localRawData.filter((v) => v.status === "Idle");
    const idleOver6Hours = idleVehicles.filter((v) => {
      // Assuming agingDays are in days. To convert to hours for comparison:
      // If idleSince is defined, calculate actual hours. Otherwise, use agingDays * 24 as a proxy.
      if (v.idleSince && v.idleSince !== "N/A") {
        const idleStartDate = new Date(v.idleSince);
        const now = new Date();
        const diffHours = (now.getTime() - idleStartDate.getTime()) / (1000 * 60 * 60);
        return diffHours > 6;
      }
      return v.agingDays * 24 > 6; // Fallback if idleSince isn't reliably available for calculation
    });

    const totalVehicles = localRawData.length;
    const idleCount = idleVehicles.length;
    const idleOver6HoursCount = idleOver6Hours.length;
    const idleOver6HoursPercentage = totalVehicles > 0 ? (idleOver6HoursCount / totalVehicles) * 100 : 0;

    return {
      totalIdle: idleCount,
      idleOver6Hours: idleOver6HoursCount,
      idleOver6HoursPercentage: idleOver6HoursPercentage.toFixed(1),
      idleUnder6Hours: idleCount - idleOver6HoursCount,
    };
  }, [localRawData]);

  // Memoized: Consecutive idle alerts logic (uses raw data to find all alerts, then applies filter/assignments)
  const consecutiveIdleAlerts = useMemo(() => {
    return localRawData
      .filter((v) => v.status === "Idle" && v.agingDays >= 2) // Filter for 2 or more consecutive idle days
      .map((v) => {
        const days = [];
        const startDate = v.idleSince ? new Date(v.idleSince) : new Date(); // Use idleSince for start date

        for (let i = 0; i < v.agingDays; i++) {
          const currentDate = new Date(startDate);
          currentDate.setDate(startDate.getDate() + i);
          const dateKey = formatDate(currentDate);

          days.push({
            date: dateKey,
            dayNumber: i + 1,
            assignedWork: dayAssignments[`${v.id}-${dateKey}`] || null, // Check day-specific assignments
          });
        }

        return {
          id: `alert-${v.id}`,
          vehicleId: v.id,
          equipmentNumber: v.equipmentNumber,
          type: v.type,
          reason: v.reason,
          consecutiveDays: v.agingDays,
          startDate: v.idleSince,
          // Calculate expected resolution date as (start date + 3 days)
          expectedResolutionDate: v.idleSince ? formatDate(
            new Date(new Date(v.idleSince).getTime() + 3 * 24 * 60 * 60 * 1000),
          ) : "N/A",
          assignedTo: alertAssignments[`alert-${v.id}`] || null, // Check overall alert assignments
          days: days, // Added day-by-day breakdown
        };
      });
  }, [localRawData, alertAssignments, dayAssignments]); // Depends on raw data and assignment states

  // Handler for main dashboard button clicks
  const handleButtonClick = useCallback(
    (buttonName) => {
      setSelectedButton(buttonName)
      setIdleDrillLevel(1) // Reset drill level on main button click
      setSelectedDrillReason(null) // Clear drill selections
      setSelectedDrillAssetType(null) // Clear drill selections
      setShowConsecutiveAlertsBox(false) // Hide consecutive alerts when a main button is clicked
      setFilterDate("") // Clear date filter
      // Set the date filter type based on the selected button
      if (buttonName === "idle") {
        setFilterDateType("idleSince")
      } else if (buttonName === "surplus") {
        setFilterDateType("lastUsed")
      } else {
        setFilterDateType("none") // For other buttons, no specific date filter applies initially
      }
    },
    [],
  )

  // Handler for drill-down actions on charts
  const handleDrillDown = useCallback((level, selection = null) => {
    setIdleDrillLevel(level)
    if (level === 2 && selection) {
      setSelectedDrillReason(selection)
      setSelectedDrillAssetType(null) // Reset L3 selection when going to L2
    } else if (level === 3 && selection) {
      setSelectedDrillAssetType(selection)
    } else if (level === 1) {
      // Reset all drill selections when going back to L1
      setSelectedDrillReason(null)
      setSelectedDrillAssetType(null)
    }
  }, [])

  // Function to prepare data for the charts based on the current drill level
  const getCurrentChartData = useCallback(() => {
    let dataToChart = currentDrillDownData // Start with the data filtered by main filters and current drill level

    if (idleDrillLevel === 1) {
      // Level 1: Primary reasons (e.g., No Work Front, Operator Not Available, Breakdown, Project Completion, etc.)
      const aggregated = dataToChart.reduce((acc, v) => {
        const key = v.reason || "Unknown/Other" // Group by reason, handle null reasons
        if (!acc[key]) {
          acc[key] = { total: 0, owned: 0, hired: 0 }
        }
        acc[key].total++
        acc[key][v.ownHire.toLowerCase()]++
        return acc
      }, {})
      return Object.entries(aggregated).map(([name, data]) => ({
        name,
        value: data.total, // Total count for the bar height
        owned: data.owned,
        hired: data.hired,
      }))
    } else if (idleDrillLevel === 2) {
      // Level 2: Asset type breakdown for the selected reason (or overall if no reason selected for L1)
      const aggregated = dataToChart.reduce((acc, v) => {
        const key = v.type
        if (!acc[key]) {
          acc[key] = { total: 0, owned: 0, hired: 0 }
        }
        acc[key].total++
        acc[key][v.ownHire.toLowerCase()]++
        return acc
      }, {})
      return Object.entries(aggregated).map(([name, data]) => ({
        name,
        value: data.total,
        owned: data.owned,
        hired: data.hired,
      }))
    } else if (idleDrillLevel === 3) {
      // Level 3: Individual assets (e.g., equipment number) with aging days
      return dataToChart.map((asset) => ({
        name: asset.equipmentNumber, // X-axis label
        value: asset.agingDays || 1, // Y-axis value: Use agingDays for duration, default to 1 if not applicable
        type: asset.type,
        reason: asset.reason,
        ownership: asset.ownHire,
      })).slice(0, topNFilter); // Apply topNFilter here for limiting individual assets
    }
    return []
  }, [currentDrillDownData, idleDrillLevel, topNFilter]) // Depends on drilled data, drill level, and top N filter

  // Handlers for alert assignments
  const handleAlertAssignment = useCallback((alertId, assignee) => {
    setAlertAssignments((prev) => ({
      ...prev,
      [alertId]: assignee,
    }))
    setEditingAssignment(null) // Exit editing mode
  }, [])

  // Handlers for day-by-day work assignments for consecutive alerts
  const handleDayAssignment = useCallback((vehicleId, date, work) => {
    setDayAssignments((prev) => ({
      ...prev,
      [`${vehicleId}-${date}`]: work, // Store assignment using a composite key (vehicleId-date)
    }))
    setEditingDayAssignment(null) // Exit editing mode
  }, [])

  // Handler for showing the consecutive alerts box
  const handleShowConsecutiveAlerts = useCallback(() => {
    setSelectedButton(null) // Unselect any main button
    setShowConsecutiveAlertsBox(true) // Show consecutive alerts section
    setIdleDrillLevel(1) // Reset drill down level
    setSelectedDrillReason(null)
    setSelectedDrillAssetType(null)
    setFilterDate(""); // Clear date filter
    setFilterDateType("none"); // No specific date filter type when viewing alerts
  }, [])

  // Handler for opening the idle reason edit modal/inline form
  const handleEditIdleReasonClick = useCallback((vehicle) => {
    setEditingIdleReasonId(vehicle.id)
    setCurrentIdleReason({
      reason: vehicle.reason || "",
      date: vehicle.idleSince || formatDate(new Date()), // Default to today if not set
    })
  }, [])

  // Handler for saving the manually entered idle reason and date
  const handleSaveIdleReason = useCallback(() => {
    setLocalRawData((prevData) =>
      prevData.map((v) =>
        v.id === editingIdleReasonId
          ? {
              ...v,
              reason: currentIdleReason.reason,
              idleSince: currentIdleReason.date,
              // Recalculate agingDays based on the new idleSince date
              agingDays: currentIdleReason.date
                ? Math.floor((new Date().getTime() - new Date(currentIdleReason.date).getTime()) / (1000 * 60 * 60 * 24))
                : 0,
            }
          : v,
      ),
    )
    setEditingIdleReasonId(null) // Close modal/form
    setCurrentIdleReason({ reason: "", date: "" }) // Clear current reason
  }, [editingIdleReasonId, currentIdleReason])

  // Handler for opening the surplus reason edit modal/inline form
  const handleEditSurplusReasonClick = useCallback((vehicle) => {
    setEditingSurplusReasonId(vehicle.id)
    setCurrentSurplusReason({
      reason: vehicle.reason || "",
      date: vehicle.lastUsed || formatDate(new Date()), // Default to today if not set
    })
  }, [])

  // Handler for saving the manually entered surplus reason and date
  const handleSaveSurplusReason = useCallback(() => {
    setLocalRawData((prevData) =>
      prevData.map((v) =>
        v.id === editingSurplusReasonId
          ? {
              ...v,
              reason: currentSurplusReason.reason,
              lastUsed: currentSurplusReason.date,
              // Recalculate agingDays based on the new lastUsed date
              agingDays: currentSurplusReason.date
                ? Math.floor((new Date().getTime() - new Date(currentSurplusReason.date).getTime()) / (1000 * 60 * 60 * 24))
                : 0,
            }
          : v,
      ),
    )
    setEditingSurplusReasonId(null) // Close modal/form
    setCurrentSurplusReason({ reason: "", date: "" }) // Clear current reason
  }, [editingSurplusReasonId, currentSurplusReason])

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Vehicle Management Dashboard</h2>
            <p className="text-sm text-gray-500">Monitor and manage your fleet with comprehensive analytics and reporting</p>
          </div>
        </div>

        {/* Main Page Buttons (Always Visible) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          <button
            onClick={() => handleButtonClick("idle")}
            className={`p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left ${
              selectedButton === "idle"
                ? "bg-gradient-to-br from-blue-600 to-blue-700 text-white ring-4 ring-blue-200"
                : "bg-gradient-to-br from-blue-500 to-blue-600 text-white"
            }`}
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
            onClick={() => handleButtonClick("nowork")}
            className={`p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left ${
              selectedButton === "nowork"
                ? "bg-gradient-to-br from-orange-600 to-orange-700 text-white ring-4 ring-orange-200"
                : "bg-gradient-to-br from-orange-500 to-orange-600 text-white"
            }`}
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
            onClick={() => handleButtonClick("nooperator")}
            className={`p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left ${
              selectedButton === "nooperator"
                ? "bg-gradient-to-br from-purple-600 to-purple-700 text-white ring-4 ring-purple-200"
                : "bg-gradient-to-br from-purple-500 to-purple-600 text-white"
            }`}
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
            onClick={() => handleButtonClick("breakdown")}
            className={`p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left ${
              selectedButton === "breakdown"
                ? "bg-gradient-to-br from-red-600 to-red-700 text-white ring-4 ring-red-200"
                : "bg-gradient-to-br from-red-500 to-red-600 text-white"
            }`}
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
            onClick={() => handleButtonClick("surplus")}
            className={`p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 text-left ${
              selectedButton === "surplus"
                ? "bg-gradient-to-br from-green-600 to-green-700 text-white ring-4 ring-green-200"
                : "bg-gradient-to-br from-green-500 to-green-600 text-white"
            }`}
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

        {/* Conditional Functionality Section based on Button Click OR showConsecutiveAlertsBox */}
        {(selectedButton || showConsecutiveAlertsBox) && (
          <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-200">
            {/* Back to Overview Button */}
            <button
              onClick={() => {
                setSelectedButton(null) // Unselect any main category
                setIdleDrillLevel(1) // Reset drill down
                setSelectedDrillReason(null) // Clear drill selections
                setSelectedDrillAssetType(null) // Clear drill selections
                setShowConsecutiveAlertsBox(false) // Hide alerts box
                setFilterDate("") // Clear date filter
                setFilterDateType("none") // Reset date filter type
              }}
              className="flex items-center gap-3 px-6 py-3 bg-white text-gray-700 rounded-lg hover:bg-gray-50 transition-all duration-200 shadow-md hover:shadow-lg font-medium border border-gray-200 mb-6"
            >
              <ArrowLeft size={20} />
              Back to Overview
            </button>

            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-gray-800">
                  {selectedButton === "idle"
                    ? "Idle Vehicle Analytics"
                    : selectedButton === "surplus"
                    ? "Surplus Vehicle Analytics"
                    : selectedButton === "nowork"
                    ? "No Work Front Analytics"
                    : selectedButton === "nooperator"
                    ? "No Operator Analytics"
                    : selectedButton === "breakdown"
                    ? "Breakdown Analytics"
                    : showConsecutiveAlertsBox
                    ? "Consecutive Idle Alerts Management"
                    : "Vehicle Analytics"}
                </h2>
                {!showConsecutiveAlertsBox && (
                  <p className="text-gray-600">
                    Level {idleDrillLevel}:{" "}
                    {idleDrillLevel === 1
                      ? "Reason-Wise Breakdown"
                      : idleDrillLevel === 2
                      ? "Asset Type Breakdown"
                      : `Individual Asset Details (Top ${topNFilter})`}
                  </p>
                )}
              </div>
              {!showConsecutiveAlertsBox && (
                <div className="flex flex-wrap gap-3">
                  {/* Top N Filter for L3 drill-down */}
                  {idleDrillLevel === 3 && (
                    <select
                      value={topNFilter}
                      onChange={(e) => setTopNFilter(Number(e.target.value))}
                      className="px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    >
                      <option value={5}>Top 5</option>
                      <option value={10}>Top 10</option>
                      <option value={15}>Top 15</option>
                      <option value={20}>Top 20</option>
                      <option value={currentDrillDownData.length}>All ({currentDrillDownData.length})</option>
                    </select>
                  )}
                  <button
                    onClick={handleShowConsecutiveAlerts}
                    className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                  >
                    <AlertTriangle size={16} /> Consecutive Alerts Assets
                  </button>
                </div>
              )}
            </div>

            {/* Breadcrumb Navigation - only for main dashboard views */}
            {!showConsecutiveAlertsBox && (
              <div className="flex items-center gap-2 mb-6 text-sm">
                <button
                  onClick={() => handleDrillDown(1)}
                  className={`px-3 py-1 rounded-md transition-colors ${
                    idleDrillLevel === 1 ? "bg-blue-100 text-blue-700" : "text-gray-600 hover:text-blue-600"
                  }`}
                >
                  L1: Reasons ({getCurrentChartData().length})
                </button>
                {idleDrillLevel >= 2 && selectedDrillReason && (
                  <>
                    <span className="text-gray-400">/</span>
                    <button
                      onClick={() => handleDrillDown(2, selectedDrillReason)}
                      className={`px-3 py-1 rounded-md transition-colors ${
                        idleDrillLevel === 2 ? "bg-blue-100 text-blue-700" : "text-gray-600 hover:text-blue-600"
                      }`}
                    >
                      L2: {selectedDrillReason} Asset Types ({getCurrentChartData().length})
                    </button>
                  </>
                )}
                {idleDrillLevel >= 3 && selectedDrillAssetType && (
                  <>
                    <span className="text-gray-400">/</span>
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-md">
                      L3: {selectedDrillAssetType} Assets ({getCurrentChartData().length})
                    </span>
                  </>
                )}
              </div>
            )}

            {/* Conditional Display for Idle Vehicle Summary - only for 'idle' button and not consecutive alerts */}
            {selectedButton === "idle" && !showConsecutiveAlertsBox && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
                  <div className="flex items-center justify-between mb-4">
                    <Car size={32} className="text-blue-500" />
                    <span className="text-3xl font-bold text-gray-900">{idleStats.totalIdle}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">Total Idle Count</h3>
                  <p className="text-sm text-gray-600">Currently idle vehicles</p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
                  <div className="flex items-center justify-between mb-4">
                    <AlertTriangle size={32} className="text-red-500" />
                    <span className="text-3xl font-bold text-red-600">{idleStats.idleOver6Hours}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">Idle &gt; 6 Hours</h3>
                  <p className="text-sm text-gray-600">{idleStats.idleOver6HoursPercentage}% of total fleet</p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
                  <div className="flex items-center justify-between mb-4">
                    <Package size={32} className="text-orange-500" />
                    <span className="text-3xl font-bold text-orange-600">{idleStats.idleUnder6Hours}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">Idle ≤ 6 Hours</h3>
                  <p className="text-sm text-gray-600">Short-term idle vehicles</p>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
                  <div className="flex items-center justify-between mb-4">
                    <Car size={32} className="text-green-500" />
                    <span className="text-3xl font-bold text-green-600">
                      {localRawData.filter((v) => v.status === "Operational").length}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">Operational</h3>
                  <p className="text-sm text-gray-600">Active vehicles</p>
                </div>
              </div>
            )}

            {/* Chart Section - Conditional rendering based on selected button and drill level */}
            {!showConsecutiveAlertsBox && getCurrentChartData().length > 0 && (
              <div className="grid grid-cols-1 gap-8 mb-8">
                <div className="bg-gray-50 p-6 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4 text-gray-800">
                    {idleDrillLevel === 3 ? "Idle/Surplus Duration (Days)" : "Asset Count Distribution"}
                  </h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={getCurrentChartData()}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} fontSize={12} />
                        <YAxis />
                        <Tooltip
                          formatter={(value, name) => [
                            value,
                            idleDrillLevel === 3 ? "Days" : "Count",
                          ]}
                        />
                        <Bar
                          dataKey="value"
                          fill="#3B82F6"
                          onClick={(data) => {
                            // Only allow drill down if not at the deepest level (L3)
                            if (idleDrillLevel === 1) handleDrillDown(2, data.name)
                            else if (idleDrillLevel === 2) handleDrillDown(3, data.name)
                          }}
                          style={{
                            cursor: idleDrillLevel < 3 ? "pointer" : "default", // Pointer cursor for drillable bars
                          }}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}
            {/* Asset Details for L3 (Individual Assets) */}
            {!showConsecutiveAlertsBox && idleDrillLevel === 3 && (
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 text-gray-800">Individual Asset Details</h3>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {currentDrillDownData.length > 0 ? (
                    currentDrillDownData.slice(0, topNFilter).map((asset) => (
                      <div key={asset.id} className="bg-white p-3 rounded-md border border-gray-200">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium text-gray-900">{asset.equipmentNumber}</p>
                            <p className="text-sm text-gray-600">
                              {asset.type} • {asset.ownHire}
                            </p>
                            <p className="text-sm text-gray-500">Reason: {asset.reason || "N/A"}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium text-blue-600">
                              {asset.agingDays > 0 ? `${asset.agingDays} days` : "N/A"}
                            </p>
                            <p className="text-xs text-gray-500">
                              {selectedButton === "idle" ? "Idle Since:" : "Last Used:"}{" "}
                              {selectedButton === "idle" ? asset.idleSince || "N/A" : asset.lastUsed || "N/A"}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-600">No assets found for this selection.</p>
                  )}
                </div>
              </div>
            )}
            {/* Summary Statistics (below charts, based on current baseFilteredData) */}
            {!showConsecutiveAlertsBox && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <h4 className="font-semibold text-blue-800 mb-2">Total Filtered Assets</h4>
                  <p className="text-2xl font-bold text-blue-900">
                    {baseFilteredData.length}
                  </p>
                  <p className="text-sm text-blue-700">
                    Assets matching main filters
                  </p>
                </div>
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <h4 className="font-semibold text-green-800 mb-2">Owned Assets (Filtered)</h4>
                  <p className="text-2xl font-bold text-green-900">
                    {baseFilteredData.filter((a) => a.ownHire === "Owned").length}
                  </p>
                  <p className="text-sm text-green-700">Owned Vehicles in current view</p>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                  <h4 className="font-semibold text-yellow-800 mb-2">Hired Assets (Filtered)</h4>
                  <p className="text-2xl font-bold text-yellow-900">
                    {baseFilteredData.filter((a) => a.ownHire === "Hired").length}
                  </p>
                  <p className="text-sm text-yellow-700">Hired Vehicles in current view</p>
                </div>
              </div>
            )}

            {/* Filter and Search Section (Visible when a main button is selected, but not for alerts) */}
            {!showConsecutiveAlertsBox && (
              <div className="bg-gray-50 p-6 rounded-lg mb-8">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex-1 min-w-[200px]">
                    <label htmlFor="search" className="block text-sm font-medium text-gray-700 mb-1">
                      Search Vehicle
                    </label>
                    <input
                      id="search"
                      type="text"
                      placeholder="Search by ID, Type, Status..."
                      value={mainSearchTerm}
                      onChange={(e) => setMainSearchTerm(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  <div className="min-w-[150px]">
                    <label htmlFor="ownership" className="block text-sm font-medium text-gray-700 mb-1">
                      Filter by Ownership
                    </label>
                    <select
                      id="ownership"
                      value={filterOwnership}
                      onChange={(e) => setFilterOwnership(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-white"
                    >
                      <option value="All">All</option>
                      <option value="Owned">Owned</option>
                      <option value="Hired">Hired</option>
                    </select>
                  </div>
                  {/* Date Filter for Idle/Surplus Vehicles */}
                  {(selectedButton === "idle" || selectedButton === "surplus") && (
                    <div className="min-w-[180px]">
                      <label htmlFor="dateFilter" className="block text-sm font-medium text-gray-700 mb-1">
                        {selectedButton === "idle" ? "Idle On or Before:" : "Became Surplus On or Before:"}
                      </label>
                      <input
                        id="dateFilter"
                        type="date"
                        value={filterDate}
                        onChange={(e) => setFilterDate(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 bg-white"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Data Table (Visible when a main button is selected, but not for alerts) */}
            {!showConsecutiveAlertsBox && (
              <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 overflow-x-auto" style={{ maxHeight: '500px', overflowY: 'auto' }}>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {selectedButton === "idle"
                      ? "Idle Vehicles List"
                      : selectedButton === "surplus"
                      ? "Surplus Vehicles List"
                      : selectedButton === "nowork"
                      ? "No Work Front Vehicles List"
                      : selectedButton === "nooperator"
                      ? "No Operator Vehicles List"
                      : selectedButton === "breakdown"
                      ? "Breakdown Vehicles List"
                      : "Filtered Vehicles List"}
                  </h2>
                  {filterDate && (selectedButton === "idle" || selectedButton === "surplus") && (
                    <p className="text-gray-600 text-sm">
                      Showing vehicles {selectedButton === "idle" ? "idle" : "surplus"} on or before: <strong>{filterDate}</strong>
                    </p>
                  )}
                </div>
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50 sticky top-0 z-10">
                    <tr>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Vehicle ID
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Equipment No.
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Type
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Ownership
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Status
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Aging Days
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        {selectedButton === "idle" ? "Idle Since" : selectedButton === "surplus" ? "Became Surplus On" : "Relevant Date"}
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Reason
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {baseFilteredData.length > 0 ? (
                      baseFilteredData.map((vehicle) => (
                        <tr key={vehicle.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {vehicle.id}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {vehicle.equipmentNumber}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{vehicle.type}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{vehicle.ownHire}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm">
                            <span
                              className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                vehicle.status === "Idle"
                                  ? "bg-blue-100 text-blue-800"
                                  : vehicle.status === "Surplus"
                                  ? "bg-green-100 text-green-800"
                                  : vehicle.status === "Operational"
                                  ? "bg-purple-100 text-purple-800"
                                  : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {vehicle.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {vehicle.agingDays > 0 ? `${vehicle.agingDays} days` : "N/A"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {vehicle.status === "Idle" ? vehicle.idleSince || "N/A" : vehicle.lastUsed || "N/A"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {vehicle.reason || "N/A"}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            {vehicle.status === "Idle" && (
                              <button
                                onClick={() => handleEditIdleReasonClick(vehicle)}
                                className="text-indigo-600 hover:text-indigo-900"
                              >
                                Edit Reason
                              </button>
                            )}
                            {vehicle.status === "Surplus" && (
                              <button
                                onClick={() => handleEditSurplusReasonClick(vehicle)}
                                className="text-indigo-600 hover:text-indigo-900"
                              >
                                Edit Reason
                              </button>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="9" className="px-6 py-4 text-center text-gray-500">
                          No vehicles found matching the current filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* Consecutive Idle Alerts - Separate Section Box */}
        {showConsecutiveAlertsBox && (
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Consecutive Idle Alerts (2+ Days)</h2>
            {consecutiveIdleAlerts.length === 0 ? (
              <p className="text-gray-600">No vehicles with consecutive idle alerts (2+ days).</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {consecutiveIdleAlerts.map((alert) => (
                  <div key={alert.id} className="bg-red-50 p-4 rounded-lg border border-red-200 shadow-md">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-bold text-red-800 text-lg">
                        {alert.equipmentNumber} <span className="text-sm font-normal">({alert.type})</span>
                      </h3>
                      <span className="text-sm font-semibold text-red-600 bg-red-100 px-2 py-1 rounded-full">
                        {alert.consecutiveDays} Days Idle
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 mb-1">
                      Reason: <span className="font-medium">{alert.reason || "N/A"}</span>
                    </p>
                    <p className="text-sm text-gray-700 mb-1">
                      Idle Since: <span className="font-medium">{alert.startDate}</span>
                    </p>
                    <p className="text-sm text-gray-700 mb-2">
                      Expected Resolution:{" "}
                      <span className="font-medium text-green-700">{alert.expectedResolutionDate}</span>
                    </p>

                    {/* Assignment */}
                    <div className="mb-3 p-2 bg-white rounded-md border border-gray-200">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-700 font-medium">Assigned To:</span>
                        {editingAssignment === alert.id ? (
                          <>
                            <input
                              type="text"
                              value={alertAssignments[alert.id] || ""}
                              onChange={(e) =>
                                setAlertAssignments((prev) => ({ ...prev, [alert.id]: e.target.value }))
                              }
                              className="border border-gray-300 rounded-md px-2 py-1 text-sm flex-1"
                              placeholder="Assignee Name"
                            />
                            <button
                              onClick={() => handleAlertAssignment(alert.id, alertAssignments[alert.id])}
                              className="px-3 py-1 bg-blue-500 text-white rounded-md text-sm hover:bg-blue-600"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingAssignment(null)}
                              className="px-3 py-1 bg-gray-300 text-gray-800 rounded-md text-sm hover:bg-gray-400"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <span className="font-semibold text-blue-700">
                              {alert.assignedTo || "Unassigned"}
                            </span>
                            <button
                              onClick={() => setEditingAssignment(alert.id)}
                              className="ml-auto px-2 py-1 text-blue-500 hover:text-blue-700 text-sm"
                            >
                              Edit
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Day-by-day assignments */}
                    <h4 className="font-semibold text-gray-800 text-sm mb-2">Daily Work Assignments:</h4>
                    <div className="space-y-2 max-h-24 overflow-y-auto">
                      {alert.days.map((day) => (
                        <div key={day.date} className="flex items-center gap-2 text-sm ml-2 p-1 bg-white rounded-md border border-gray-100">
                          <span className="text-gray-600 font-medium">
                            Day {day.dayNumber} ({day.date}):
                          </span>
                          {editingDayAssignment === `${alert.vehicleId}-${day.date}` ? (
                            <>
                              <input
                                type="text"
                                value={dayAssignments[`${alert.vehicleId}-${day.date}`] || ""}
                                onChange={(e) =>
                                  setDayAssignments((prev) => ({
                                    ...prev,
                                    [`${alert.vehicleId}-${day.date}`]: e.target.value,
                                  }))
                                }
                                className="border border-gray-300 rounded-md px-2 py-1 text-sm flex-1"
                                placeholder="Work assigned"
                              />
                              <button
                                onClick={() =>
                                  handleDayAssignment(
                                    alert.vehicleId,
                                    day.date,
                                    dayAssignments[`${alert.vehicleId}-${day.date}`],
                                  )
                                }
                                className="px-3 py-1 bg-blue-500 text-white rounded-md text-sm hover:bg-blue-600"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingDayAssignment(null)}
                                className="px-3 py-1 bg-gray-300 text-gray-800 rounded-md text-sm hover:bg-gray-400"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <span className="font-medium text-gray-800 flex-1">
                                {day.assignedWork || "No work assigned"}
                              </span>
                              <button
                                onClick={() => setEditingDayAssignment(`${alert.vehicleId}-${day.date}`)}
                                className="ml-auto px-2 py-1 text-blue-500 hover:text-blue-700 text-sm"
                              >
                                Edit
                              </button>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Modal/Form for Manual Idle Reason Entry */}
        {editingIdleReasonId && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full">
              <h3 className="text-xl font-bold mb-4 text-gray-900">Add Idle Reason for {editingIdleReasonId}</h3>
              <div className="mb-4">
                <label htmlFor="idleReason" className="block text-sm font-medium text-gray-700 mb-2">
                  Select Reason for Idle:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {idleReasonOptions.map((option) => (
                    <div key={option} className="flex items-center">
                      <input
                        type="radio"
                        id={`idle-reason-${option.replace(/\s/g, "-").toLowerCase()}`}
                        name="idleReason"
                        value={option}
                        checked={currentIdleReason.reason === option || (option === "Other" && !idleReasonOptions.includes(currentIdleReason.reason))}
                        onChange={(e) => setCurrentIdleReason({ ...currentIdleReason, reason: e.target.value })}
                        className="h-4 w-4 text-blue-600 border-gray-300 focus:ring-blue-500"
                      />
                      <label htmlFor={`idle-reason-${option.replace(/\s/g, "-").toLowerCase()}`} className="ml-2 text-sm text-gray-700">
                        {option}
                      </label>
                    </div>
                  ))}
                </div>
                {(currentIdleReason.reason === "Other" || !idleReasonOptions.includes(currentIdleReason.reason)) && (
                  <input
                    type="text"
                    value={currentIdleReason.reason !== "Other" ? currentIdleReason.reason : ""}
                    onChange={(e) => setCurrentIdleReason({ ...currentIdleReason, reason: e.target.value })}
                    className="w-full mt-3 px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter custom reason"
                  />
                )}
              </div>
              <div className="mb-6">
                <label htmlFor="idleDate" className="block text-sm font-medium text-gray-700 mb-1">
                  Idle Since Date:
                </label>
                <input
                  type="date"
                  id="idleDate"
                  value={currentIdleReason.date}
                  onChange={(e) => setCurrentIdleReason({ ...currentIdleReason, date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setEditingIdleReasonId(null)
                    setCurrentIdleReason({ reason: "", date: "" })
                  }}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveIdleReason}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Save Reason
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal/Form for Manual Surplus Reason Entry */}
        {editingSurplusReasonId && (
          <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg shadow-xl max-w-md w-full">
              <h3 className="text-xl font-bold mb-4 text-gray-900">Add Surplus Reason for {editingSurplusReasonId}</h3>
              <div className="mb-4">
                <label htmlFor="surplusReason" className="block text-sm font-medium text-gray-700 mb-2">
                  Select Reason for Surplus:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {surplusReasonOptions.map((option) => (
                    <div key={option} className="flex items-center">
                      <input
                        type="radio"
                        id={`surplus-reason-${option.replace(/\s/g, "-").toLowerCase()}`}
                        name="surplusReason"
                        value={option}
                        checked={currentSurplusReason.reason === option || (option === "Other" && !surplusReasonOptions.includes(currentSurplusReason.reason))}
                        onChange={(e) => setCurrentSurplusReason({ ...currentSurplusReason, reason: e.target.value })}
                        className="h-4 w-4 text-green-600 border-gray-300 focus:ring-green-500"
                      />
                      <label htmlFor={`surplus-reason-${option.replace(/\s/g, "-").toLowerCase()}`} className="ml-2 text-sm text-gray-700">
                        {option}
                      </label>
                    </div>
                  ))}
                </div>
                {(currentSurplusReason.reason === "Other" || !surplusReasonOptions.includes(currentSurplusReason.reason)) && (
                  <input
                    type="text"
                    value={currentSurplusReason.reason !== "Other" ? currentSurplusReason.reason : ""}
                    onChange={(e) => setCurrentSurplusReason({ ...currentSurplusReason, reason: e.target.value })}
                    className="w-full mt-3 px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                    placeholder="Enter custom reason"
                  />
                )}
              </div>
              <div className="mb-6">
                <label htmlFor="surplusDate" className="block text-sm font-medium text-gray-700 mb-1">
                  Became Surplus On:
                </label>
                <input
                  type="date"
                  id="surplusDate"
                  value={currentSurplusReason.date}
                  onChange={(e) => setCurrentSurplusReason({ ...currentSurplusReason, date: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => {
                    setEditingSurplusReasonId(null)
                    setCurrentSurplusReason({ reason: "", date: "" })
                  }}
                  className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveSurplusReason}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                >
                  Save Reason
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default VehicleDashboard