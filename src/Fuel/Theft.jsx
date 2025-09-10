import React, { useState, useEffect } from 'react';
import { Shield, AlertTriangle, Calendar, DollarSign, Check, X, ArrowLeft, TrendingUp } from 'lucide-react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { getFuelTheft, getTheftLogs, createTheftLog, updateTheftLog, getOwnedHiredCounts } from '../Api/FuelApi';
import TheftAlerts from './TheftComponents/TheftAlerts';
import ConfirmedThefts from './TheftComponents/ConfirmedThefts';
import ResolvedThefts from './TheftComponents/ResolvedThefts';
import FalseAlerts from './TheftComponents/FalseAlerts';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const Theft = () => {
  const [activeTab, setActiveTab] = useState('alerts');
  const [selectedPeriod, setSelectedPeriod] = useState('7days');
  const [showCustomCalendar, setShowCustomCalendar] = useState(false);
  const [customDateRange, setCustomDateRange] = useState({ from: '', to: '' });
  const [isDateFilterApplied, setIsDateFilterApplied] = useState(false);
  const [ownedOrHired, setOwnedOrHired] = useState('Both');
  const [currentDateRange, setCurrentDateRange] = useState({ from: '', to: '' });
  const [fuelCostPerLiter, setFuelCostPerLiter] = useState(90);
  const [backendTheftData, setBackendTheftData] = useState([]);
  const [alertsData, setAlertsData] = useState([]);
  const [confirmedData, setConfirmedData] = useState([]);
  const [resolvedData, setResolvedData] = useState([]);
  const [falseAlertsData, setFalseAlertsData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [vehicleLoading, setVehicleLoading] = useState(false);
  const [error, setError] = useState('');
  const [showFuelGraph, setShowFuelGraph] = useState(false);
  const [selectedVehicleForGraph, setSelectedVehicleForGraph] = useState(null);
  const [selectedVehicleType, setSelectedVehicleType] = useState(null);
  const [vehicleData, setVehicleData] = useState({ totalVehicle: 0, ownedDistinct: 0, hiredDistinct: 0 });

  // Reset selected vehicle type when tab changes
  useEffect(() => {
    setSelectedVehicleType(null);
  }, [activeTab]);

  // Date format helper for API
  const toDDMMYYYY = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${day}/${month}/${year}`;
  };

  // Date range calculation
  const getDateRange = () => {
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);

    const formatDate = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    if (selectedPeriod === 'custom' && isDateFilterApplied && customDateRange.from && customDateRange.to) {
      return {
        fromDate: customDateRange.from,
        toDate: customDateRange.to
      };
    } else {
      const daysBack = selectedPeriod === '7days' ? 7 : selectedPeriod === '30days' ? 30 : 90;
      const fromDate = new Date(yesterday.getTime() - ((daysBack - 1) * 24 * 60 * 60 * 1000));
      return {
        fromDate: formatDate(fromDate),
        toDate: formatDate(yesterday)
      };
    }
  };

  // Fetch vehicle counts
  const fetchVehicleData = async () => {
    setVehicleLoading(true);
    try {
      const { fromDate, toDate } = getDateRange();
      const fromDateFormatted = toDDMMYYYY(new Date(fromDate));
      const toDateFormatted = toDDMMYYYY(new Date(toDate));
      const data = await getOwnedHiredCounts(fromDateFormatted, toDateFormatted);
      setVehicleData({
        totalVehicle: data.totalVehicle || 0,
        ownedDistinct: data.ownedDistinct || 0,
        hiredDistinct: data.hiredDistinct || 0
      });
    } catch (error) {
      console.error('Error fetching vehicle data:', error);
      setError('Failed to fetch vehicle counts.');
      setVehicleData({ totalVehicle: 0, ownedDistinct: 0, hiredDistinct: 0 });
    } finally {
      setVehicleLoading(false);
    }
  };

  // Fetch theft data from backend
  const fetchTheftData = async () => {
    setLoading(true);
    setError('');
    try {
      const { fromDate, toDate } = getDateRange();
      setCurrentDateRange({ from: fromDate, to: toDate });
      let theftResponse = await getFuelTheft(fromDate, toDate, ownedOrHired);
      if (ownedOrHired === 'Hired') {
        theftResponse = [];
      }
      setBackendTheftData(Array.isArray(theftResponse) ? theftResponse : []);
    } catch (error) {
      console.error('Error fetching theft data:', error);
      setError(error.message || 'Failed to fetch fuel theft data.');
      setBackendTheftData([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch confirmed and resolved theft logs
  const fetchConfirmedAndResolvedData = async () => {
    setLoading(true);
    try {
      const { fromDate, toDate } = getDateRange();
      let logs = await getTheftLogs(fromDate, toDate);
      if (ownedOrHired === 'Hired') {
        logs = [];
      }
      const transformedData = logs.map((log, index) => ({
        id: log._id || `confirmed-${index}`,
        serialNumber: `TH${String(index + 1).padStart(3, '0')}`,
        vehicleNumber: log.vehicleName || log.vehicleNumber || 'N/A',
        vehicleCategory: log.vehicleCategory || 'Unknown',
        vehicleType: log.vehicleType || 'N/A',
        fuelTheft: parseFloat(log.fuelTheft) || 0,
        fuelType: log.fuelType || 'N/A',
        theftDate: log.fuelTheftDate || 'NA',
        location: log.fuelTheftLocation || 'N/A',
        status: log.isActualTheft ? (log.isResolved ? 'resolved' : 'action_pending') : 'false_alert',
        comments: log.investigationComments || '',
        actionTaken: log.confirmedComments || '',
        estimatedValue: (parseFloat(log.fuelTheft) || 0) * fuelCostPerLiter,
        reviewedBy: 'Admin',
        reviewDate: log.createdAt || new Date().toISOString(),
        severity: 'medium',
        alertTriggered: 'Fuel theft confirmed by admin',
        evidence: ['fuel_sensor_data', 'manual_verification'],
        isActualTheft: log.isActualTheft,
        originalBackendData: log
      }));

      setConfirmedData(transformedData.filter(item => item.status === 'action_pending'));
      setResolvedData(transformedData.filter(item => item.status === 'resolved'));
      setFalseAlertsData(transformedData.filter(item => item.status === 'false_alert'));
    } catch (error) {
      console.error('Error fetching theft logs:', error);
      setError('Failed to load theft data');
    } finally {
      setLoading(false);
    }
  };

  // Initialize alerts data from backend
  useEffect(() => {
    if (backendTheftData.length > 0) {
      const unconfirmed = backendTheftData.filter(item => item?.isFuelTheftConfirmed === false);
      const source = unconfirmed.length ? unconfirmed : backendTheftData;
      const newAlerts = source
        .filter(item => (item.isFuelTheftConfirmed ?? false) === false && (item.isActualTheftAlert ?? true) === true)
        .map((item, index) => ({
          id: `alert-${item.sno || index + 1}-${Date.now()}`,
          serialNumber: `AL${String(item.sno || index + 1).padStart(3, '0')}`,
          vehicleNumber: item.vehicleName || 'N/A',
          vehicleCategory: item.vehicleCategory || 'Unknown',
          vehicleType: item.vehicleType || 'N/A',
          fuelTheft: parseFloat(item.fuelStolen) || 0,
          fuelType: item.fuelType || 'N/A',
          theftDate: item.fuelTheftDate || item.theftDate || 'NA',
          status: 'pending_review',
          severity: 'medium',
          timestamp: item.fuelTheftDate || item.theftDate || 'NA',
          location: item.fuelTheftLocation || 'N/A',
          estimatedValue: (parseFloat(item.fuelStolen) || 0) * fuelCostPerLiter,
          alertTriggered: 'Fuel theft detected by system',
          evidence: ['fuel_sensor_data'],
          comments: '',
          isProcessed: false,
          reviewedBy: '',
          reviewDate: '',
          isFuelTheftConfirmed: item.isFuelTheftConfirmed ?? false,
          isActualTheftAlert: item.isActualTheftAlert ?? true,
          originalBackendData: item
        }));
      setAlertsData(newAlerts);
    } else {
      setAlertsData([]);
    }
  }, [backendTheftData, fuelCostPerLiter]);

  // Load data on component mount and when filters change
  useEffect(() => {
    fetchTheftData();
    fetchVehicleData();
  }, [selectedPeriod, isDateFilterApplied, ownedOrHired]);

  // Fetch confirmed/resolved/false data when switching tabs or filters change
  useEffect(() => {
    fetchConfirmedAndResolvedData();
  }, [activeTab, selectedPeriod, isDateFilterApplied, fuelCostPerLiter, ownedOrHired]);

  // Update estimated values when fuel cost changes
  useEffect(() => {
    setAlertsData(prev => prev.map(alert => ({
      ...alert,
      estimatedValue: alert.fuelTheft * fuelCostPerLiter
    })));
    setConfirmedData(prev => prev.map(theft => ({
      ...theft,
      estimatedValue: theft.fuelTheft * fuelCostPerLiter
    })));
    setResolvedData(prev => prev.map(theft => ({
      ...theft,
      estimatedValue: theft.fuelTheft * fuelCostPerLiter
    })));
    setFalseAlertsData(prev => prev.map(theft => ({
      ...theft,
      estimatedValue: theft.fuelTheft * fuelCostPerLiter
    })));
  }, [fuelCostPerLiter]);

  // Calculate summary statistics
  const calculateSummaryStats = () => {
    const alertsCount = alertsData.length;
    const alertsFuel = alertsData.reduce((sum, alert) => sum + (parseFloat(alert.fuelTheft) || 0), 0);
    const alertsValue = alertsFuel * fuelCostPerLiter;

    const confirmedCount = confirmedData.length;
    const confirmedFuel = confirmedData.reduce((sum, theft) => sum + (parseFloat(theft.fuelTheft) || 0), 0);
    const confirmedValue = confirmedFuel * fuelCostPerLiter;

    const resolvedCount = resolvedData.length;
    const resolvedFuel = resolvedData.reduce((sum, theft) => sum + (parseFloat(theft.fuelTheft) || 0), 0);
    const resolvedValue = resolvedFuel * fuelCostPerLiter;

    const falseCount = falseAlertsData.length;
    const falseFuel = falseAlertsData.reduce((sum, theft) => sum + (parseFloat(theft.fuelTheft) || 0), 0);
    const falseValue = falseFuel * fuelCostPerLiter;

    return {
      alertsCount,
      alertsFuel,
      alertsValue,
      confirmedCount,
      confirmedFuel,
      confirmedValue,
      resolvedCount,
      resolvedFuel,
      resolvedValue,
      falseCount,
      falseFuel,
      falseValue,
      totalAlerts: alertsCount,
      pendingReview: alertsData.filter(a => a.status === 'pending_review').length,
      falseAlerts: falseCount,
      totalConfirmed: confirmedCount,
      totalResolved: resolvedCount,
      actionPending: confirmedData.filter(t => t.status === 'action_pending').length,
      totalLossLiters: confirmedFuel,
      totalLossValue: confirmedValue,
      totalAllConfirmed: confirmedCount + resolvedCount,
      totalFalseAlerts: falseCount,
      totalFalseLiters: falseFuel,
      totalFalseValue: falseValue,
      allIncidents: [...alertsData, ...confirmedData]
    };
  };

  // Generate chart data for vehicle types
  const generateChartData = (data) => {
    if (!data || !Array.isArray(data) || data.length === 0) {
      console.warn('generateChartData: No valid data provided');
      return [];
    }

    const vehicleTypeGroups = {};
    data.forEach(theft => {
      const vehicleType = theft.vehicleCategory || 'Unknown';
      if (!vehicleTypeGroups[vehicleType]) {
        vehicleTypeGroups[vehicleType] = {
          type: vehicleType,
          incidents: 0,
          totalFuelTheft: 0,
          vehicles: new Set()
        };
      }
      vehicleTypeGroups[vehicleType].incidents += 1;
      vehicleTypeGroups[vehicleType].totalFuelTheft += parseFloat(theft.fuelTheft) || 0;
      vehicleTypeGroups[vehicleType].vehicles.add(theft.vehicleNumber);
    });

    return Object.values(vehicleTypeGroups)
      .map(group => ({
        ...group,
        vehicles: Array.from(group.vehicles).slice(0, 3)
      }))
      .sort((a, b) => b.totalFuelTheft - a.totalFuelTheft);
  };

  // Generate vehicle data for selected type, sorted high to low fuelTheft
  const getVehicleDataForType = () => {
    if (!dataForChart || !Array.isArray(dataForChart) || !selectedVehicleType) {
      console.warn('getVehicleDataForType: Invalid dataForChart or selectedVehicleType', { dataForChart, selectedVehicleType });
      return [];
    }
    const vehiclesInType = dataForChart.filter(item => item.vehicleCategory === selectedVehicleType);
    if (!vehiclesInType.length) {
      console.warn('getVehicleDataForType: No vehicles found for type', selectedVehicleType);
      return [];
    }
    const sorted = [...vehiclesInType].sort((a, b) => (b.fuelTheft || 0) - (a.fuelTheft || 0));
    return sorted.map(item => ({
      vehicle: item.vehicleNumber || 'N/A',
      fuelTheft: item.fuelTheft || 0
    }));
  };

  // Handlers for child components
  const handleMarkAsTheft = async (alertId, comment) => {
    const alert = alertsData.find(a => a.id === alertId);
    if (!alert) return;
    try {
      await createTheftLog({
        vehicleCategory: alert.vehicleCategory || '',
        vehicleName: alert.vehicleNumber || '',
        vehicleType: alert.vehicleType || 'HMV',
        fuelTheft: alert.fuelTheft,
        fuelTheftDate: alert.theftDate,
        fuelTheftLocation: alert.location,
        fuelType: alert.fuelType,
        investigationComments: comment,
        status: 'Confirmed Theft',
        isActualTheft: true
      });
      const confirmedTheft = {
        ...alert,
        id: `theft-${Date.now()}`,
        serialNumber: `TH${String(confirmedData.length + 1).padStart(3, '0')}`,
        status: 'action_pending',
        comments: comment,
        isProcessed: true,
        reviewedBy: localStorage.getItem('userName') || 'Admin',
        reviewDate: new Date().toISOString(),
        estimatedValue: alert.fuelTheft * fuelCostPerLiter,
        actionTaken: ''
      };
      setConfirmedData(prev => [...prev, confirmedTheft]);
      setAlertsData(prev => prev.filter(a => a.id !== alertId));
      window.alert(`Alert ${alert.serialNumber} confirmed as theft.`);
    } catch (error) {
      console.error('Failed to mark as theft:', error);
      window.alert('Failed to confirm theft.');
    }
  };

  const handleMarkAsFalseAlert = async (alertId, comment) => {
    const alert = alertsData.find(a => a.id === alertId);
    if (!alert) return;
    try {
      await createTheftLog({
        vehicleCategory: alert.vehicleCategory || '',
        vehicleName: alert.vehicleNumber || '',
        vehicleType: alert.vehicleType || 'HMV',
        fuelTheft: alert.fuelTheft,
        fuelTheftDate: alert.theftDate,
        fuelTheftLocation: alert.location,
        fuelType: alert.fuelType,
        investigationComments: comment,
        status: 'False Alert',
        isActualTheft: false
      });
      const falseAlert = {
        ...alert,
        id: `false-${Date.now()}`,
        serialNumber: `FA${String(falseAlertsData.length + 1).padStart(3, '0')}`,
        status: 'false_alert',
        comments: comment,
        isProcessed: true,
        reviewedBy: localStorage.getItem('userName') || 'Admin',
        reviewDate: new Date().toISOString(),
        estimatedValue: alert.fuelTheft * fuelCostPerLiter,
        isActualTheft: false
      };
      setFalseAlertsData(prev => [...prev, falseAlert]);
      setAlertsData(prev => prev.filter(a => a.id !== alertId));
      window.alert(`Alert ${alert.serialNumber} marked as false.`);
    } catch (error) {
      console.error('Failed to mark as false alert:', error);
      window.alert('Failed to mark as false alert.');
    }
  };

  const handleResolveTheft = async (theftId, actionTaken) => {
    const theft = confirmedData.find(t => t.id === theftId);
    if (!theft) return;
    try {
      const backendData = theft.originalBackendData;
      const updatePayload = {
        vehicleName: backendData?.vehicleName || theft.vehicleNumber || '',
        dateOfData: backendData?.fuelTheftDate 
          ? formatDateForUpdate(backendData.fuelTheftDate)
          : formatDateForUpdate(theft.theftDate),
        status: 'Resolved',
        isResolved: true,
        confirmedComments: actionTaken
      };
      await updateTheftLog(updatePayload);
      const resolvedTheft = {
        ...theft,
        status: 'resolved',
        actionTaken: actionTaken
      };
      setResolvedData(prev => [...prev, resolvedTheft]);
      setConfirmedData(prev => prev.filter(t => t.id !== theftId));
      window.alert('Theft case resolved successfully!');
    } catch (error) {
      console.error('Failed to resolve theft:', error);
      window.alert('Failed to resolve theft case.');
    }
  };

  const formatDateForUpdate = (dateStr) => {
    if (!dateStr || dateStr === 'NA') {
      return new Date().toISOString().split('T')[0];
    }
    try {
      if (dateStr.includes(' ')) {
        const datePart = dateStr.split(' ')[0];
        if (datePart.includes('/')) {
          const [day, month, year] = datePart.split('/');
          return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
        }
        return datePart;
      }
      if (dateStr.match(/^\d{4}-\d{2}-\d{2}$/)) return dateStr;
      const date = new Date(dateStr);
      if (!isNaN(date.getTime())) return date.toISOString().split('T')[0];
      return new Date().toISOString().split('T')[0];
    } catch {
      return new Date().toISOString().split('T')[0];
    }
  };

  // Date filter handlers
  const handleDateRangeChange = (field, value) => {
    setCustomDateRange(prev => ({ ...prev, [field]: value }));
    setIsDateFilterApplied(false);
  };

  const applyDateFilter = () => {
    if (customDateRange.from && customDateRange.to) {
      setIsDateFilterApplied(true);
    }
  };

  const clearDateFilter = () => {
    setCustomDateRange({ from: '', to: '' });
    setIsDateFilterApplied(false);
    setSelectedPeriod('7days');
  };

  const formatDate = (dateStr) => {
    if (!dateStr || dateStr === 'NA') return 'NA';
    try {
      if (dateStr.includes(' ')) {
        return new Date(dateStr + 'Z').toLocaleString('en-IN', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
          timeZone: 'Asia/Kolkata'
        });
      }
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  // Handler for bar click to drill down or navigate back
  const handleBarClick = (event, elements) => {
    if (!selectedVehicleType && elements.length > 0) {
        const index = elements[0].index;
        const label = chartData[index]?.type;
        if (label) {
          console.log('Bar clicked:', label);
          setSelectedVehicleType(label);
      }
    }
  };

  const summaryStats = calculateSummaryStats();

  let chartData = [];
  let chartTitle = '';
  let noDataTitle = '';
  let noDataMessage = '';
  let dataForChart = [];

  if (activeTab === 'alerts') {
    dataForChart = alertsData;
    chartTitle = 'Fuel Theft Alerts by Vehicle Type';
    noDataTitle = 'No Alerts Yet';
    noDataMessage = 'Chart will appear here once alerts are detected.';
  } else if (activeTab === 'false_alerts') {
    dataForChart = falseAlertsData;
    chartTitle = 'False Alerts by Vehicle Type';
    noDataTitle = 'No False Alerts Yet';
    noDataMessage = 'Chart will appear here once false alerts are marked.';
  } else if (activeTab === 'confirmed') {
    dataForChart = confirmedData;
    chartTitle = 'Fuel Theft by Vehicle Type (Action Pending)';
    noDataTitle = 'No Pending Thefts Yet';
    noDataMessage = 'Chart will appear here once you confirm theft alerts.';
  } else if (activeTab === 'resolved') {
    dataForChart = resolvedData;
    chartTitle = 'Fuel Theft by Vehicle Type (Resolved Cases)';
    noDataTitle = 'No Resolved Thefts Yet';
    noDataMessage = 'Chart will appear here once you resolve confirmed thefts.';
  }
  chartData = generateChartData(dataForChart);

  const getYesterdayDate = () => {
    const now = new Date();
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const year = yesterday.getFullYear();
    const month = String(yesterday.getMonth() + 1).padStart(2, '0');
    const day = String(yesterday.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const yesterdayStr = getYesterdayDate();

  // Chart.js configuration
  const chartConfig = {
    type: 'bar',
    data: {
      labels: selectedVehicleType ? getVehicleDataForType().map(item => item.vehicle) : chartData.map(item => item.type),
      datasets: [{
        label: selectedVehicleType ? 'Fuel Theft (Liters)' : 'Total Fuel Theft (Liters)',
        data: selectedVehicleType ? getVehicleDataForType().map(item => item.fuelTheft) : chartData.map(item => item.totalFuelTheft),
        backgroundColor: selectedVehicleType ? '#dc2626' : '#ef4444',
        borderColor: selectedVehicleType ? '#b91c1c' : '#b91c1c',
        borderWidth: 1,
        borderRadius: 4
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: {
          title: { display: true, text: selectedVehicleType ? 'Vehicle Number' : 'Vehicle Type' },
          ticks: { maxRotation: 45, minRotation: 45 }
        },
        y: {
          title: { display: true, text: 'Fuel Theft (Liters)' },
          beginAtZero: true
        }
      },
      plugins: {
        legend: { display: true },
        tooltip: {
          callbacks: {
            label: (context) => {
              const data = selectedVehicleType ? getVehicleDataForType()[context.dataIndex] : chartData[context.dataIndex];
              if (!data) return '';
              if (selectedVehicleType) {
                return [
                  `Vehicle: ${data.vehicle}`,
                  `Fuel Theft: ${data.fuelTheft}L`,
                  `Estimated Value: ₹${(data.fuelTheft * fuelCostPerLiter).toLocaleString()}`
                ];
              } else {
                return [
                  `Vehicle Type: ${data.type}`,
                  `Total Incidents: ${data.incidents}`,
                  `Total Fuel: ${data.totalFuelTheft}L`,
                  `Estimated Value: ₹${(data.totalFuelTheft * fuelCostPerLiter).toLocaleString()}`,
                  `Sample Vehicles: ${data.vehicles.join(', ')}`
                ];
              }
            }
          }
        }
      },
      onClick: handleBarClick
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 space-y-4 lg:space-y-0">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Vehicle Fuel Theft Monitoring</h2>
            <div className="text-sm text-gray-500 flex items-center">
              <span>Real-time monitoring system for fleet vehicles</span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center space-x-2 bg-blue-50 border border-blue-200 rounded-lg px-3 py-2">
            <DollarSign className="w-4 h-4 text-blue-600" />
            <label className="text-sm font-medium text-blue-700">Fuel Cost (₹/L):</label>
            <input
              type="number"
              min="1"
              max="1000"
              value={fuelCostPerLiter}
              onChange={(e) => setFuelCostPerLiter(Number(e.target.value) || 90)}
              className="w-20 px-2 py-1 border border-blue-300 rounded text-sm text-center focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center space-x-2">
            <select 
              value={ownedOrHired}
              onChange={(e) => setOwnedOrHired(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="Both">Both</option>
              <option value="Own">Own</option>
              <option value="Hired">Hired</option>
            </select>
            <select 
              value={selectedPeriod}
              onChange={(e) => {
                setSelectedPeriod(e.target.value);
                if (e.target.value === 'custom') {
                  setShowCustomCalendar(true);
                  setIsDateFilterApplied(false);
                } else {
                  setShowCustomCalendar(false);
                  setIsDateFilterApplied(false);
                }
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="7days">Past 7 days</option>
              <option value="30days">Past 30 days</option>
              <option value="90days">Past 90 days</option>
              <option value="custom">Custom Range</option>
            </select>
          </div>
        </div>
      </div>

      {currentDateRange.from && currentDateRange.to && (
        <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center space-x-2">
            <Calendar className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-700">Date Range:</span>
            <span className="text-sm font-bold text-blue-900">
              {formatDate(currentDateRange.from)} to {formatDate(currentDateRange.to)}
            </span>
            <span className="text-xs text-blue-600">
              ({selectedPeriod === 'custom' ? 'Custom Range' : selectedPeriod.replace('days', ' days')})
            </span>
          </div>
        </div>
      )}

      {showCustomCalendar && selectedPeriod === 'custom' && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg border">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
              <input
                type="date"
                value={customDateRange.from}
                max={yesterdayStr}
                onChange={(e) => handleDateRangeChange('from', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
              <input
                type="date"
                value={customDateRange.to}
                max={yesterdayStr}
                onChange={(e) => handleDateRangeChange('to', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex space-x-3">
              <button
                onClick={applyDateFilter}
                disabled={!customDateRange.from || !customDateRange.to}
                className="px-4 py-2 bg-red-500 hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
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
              <div className="flex items-center text-sm text-green-900 font-medium">
                <Check className="w-4 h-4 mr-1" />
                Filter Applied
              </div>
            )}
          </div>
        </div>
      )}

      {loading && (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
          <span className="ml-2">Loading fuel theft data...</span>
        </div>
      )}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          Error: {error}
          <button 
            onClick={() => {
              fetchTheftData();
              fetchConfirmedAndResolvedData();
              fetchVehicleData();
            }}
            className="ml-4 px-3 py-1 bg-red-500 text-white text-sm rounded hover:bg-red-600"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="flex border-b border-gray-200 mb-6">
            <button
              className={`px-4 py-2 text-sm font-medium ${activeTab === 'alerts' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab('alerts')}
            >
              Theft Alerts ({summaryStats.totalAlerts}) 🚨
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium ${activeTab === 'confirmed' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab('confirmed')}
            >
              Confirmed Thefts ({summaryStats.totalConfirmed}) ⚠️
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium ${activeTab === 'resolved' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab('resolved')}
            >
              Resolved Cases ({summaryStats.totalResolved}) ✅
            </button>
            <button
              className={`px-4 py-2 text-sm font-medium ${activeTab === 'false_alerts' ? 'text-red-600 border-b-2 border-red-600' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab('false_alerts')}
            >
              False Alerts ({summaryStats.falseAlerts}) ❌
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
            <div 
              className="bg-gradient-to-br from-sky-50 to-blue-50 rounded-xl p-6 border border-sky-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
              onClick={() => setActiveTab('alerts')}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-sky-600 mb-2">Total Vehicles</p>
                  {vehicleLoading ? (
                    <div className="py-2"><span className="text-sm text-sky-700">Fetching latest...</span></div>
                  ) : (
                    <>
                      {ownedOrHired === 'Both' ? (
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
                            {ownedOrHired === 'Own' 
                              ? Number(vehicleData?.ownedDistinct || 0).toLocaleString()
                              : Number(vehicleData?.hiredDistinct || 0).toLocaleString()
                            }
                          </p>
                          <p className="text-xs text-sky-600 mt-2 flex items-center">
                            <TrendingUp className="w-3 h-3 mr-1" />
                            {ownedOrHired === 'Own' ? '+6.2%' : '+3.8%'} from last week
                          </p>
                        </>
                      )}
                    </>
                  )}
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-sky-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Shield className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>
            <div 
              className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-xl p-6 border border-yellow-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
              onClick={() => setActiveTab('alerts')}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-yellow-600 mb-2">Pending Theft Alerts</p>
                  <p className="text-3xl font-bold text-yellow-900">{summaryStats.alertsCount}</p>
                  <p className="text-sm text-yellow-700">{summaryStats.alertsFuel.toLocaleString()}L</p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-xl flex items-center justify-center shadow-lg">
                  <AlertTriangle className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>
            <div 
              className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl p-6 border border-red-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
              onClick={() => setActiveTab('confirmed')}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-red-600 mb-2">Confirmed Thefts</p>
                  <p className="text-3xl font-bold text-red-900">{summaryStats.confirmedCount}</p>
                  <p className="text-sm text-red-700">{summaryStats.confirmedFuel.toLocaleString()}L</p>
                  <p className="text-xs text-red-600 mt-1">₹{summaryStats.confirmedValue.toLocaleString()}</p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg">
                  <Shield className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>
            <div 
              className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
              onClick={() => setActiveTab('resolved')}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-[#059669] mb-2">Resolved Cases</p>
                  <p className="text-3xl font-bold text-green-900">{summaryStats.resolvedCount}</p>
                  <p className="text-sm text-green-900">{summaryStats.resolvedFuel.toLocaleString()}L</p>
                  <p className="text-xs text-green-900 mt-1">₹{summaryStats.resolvedValue.toLocaleString()}</p>
                </div>
                <div className="w-14 h-14 bg-[#059669] rounded-xl flex items-center justify-center shadow-lg">
                  <Check className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>
            <div 
              className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-xl p-6 border border-gray-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 cursor-pointer"
              onClick={() => setActiveTab('false_alerts')}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-2">False Alerts</p>
                  <p className="text-3xl font-bold text-gray-900">{summaryStats.falseCount}</p>
                  <p className="text-sm text-gray-700">{summaryStats.falseFuel.toLocaleString()}L</p>
                </div>
                <div className="w-14 h-14 bg-gradient-to-br from-gray-500 to-gray-600 rounded-xl flex items-center justify-center shadow-lg">
                  <X className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>
          </div>

          <div className="mb-8">
            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-lg">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 lg:mb-0">
                  {selectedVehicleType ? `Vehicles in ${selectedVehicleType} (Sorted by Fuel Theft)` : chartTitle}
                </h3>
                {selectedVehicleType && (
                  <button 
                    onClick={() => setSelectedVehicleType(null)}
                    className="flex items-center space-x-1 px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white text-sm font-medium rounded-lg transition-colors"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Back to Vehicle Types</span>
                  </button>
                )}
              </div>
              {(chartData.length === 0 && !selectedVehicleType) || (selectedVehicleType && getVehicleDataForType().length === 0) ? (
                <div className="h-80 flex items-center justify-center">
                  <div className="text-center">
                    <AlertTriangle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">{noDataTitle}</h3>
                    <p className="text-sm text-gray-500">{noDataMessage}</p>
                  </div>
                </div>
              ) : (
                <div className="h-80">
                  <Bar data={chartConfig.data} options={chartConfig.options} />
                </div>
              )}
            </div>
          </div>

          {activeTab === 'alerts' && (
            <TheftAlerts
              alertsData={alertsData}
              fuelCostPerLiter={fuelCostPerLiter}
              onMarkAsTheft={handleMarkAsTheft}
              onMarkAsFalseAlert={handleMarkAsFalseAlert}
              onFuelGraphView={(incident) => {
                setSelectedVehicleForGraph({
                  vehicleNumber: incident.vehicleNumber,
                  vehicleName: incident.vehicleNumber,
                  vehicleCategory: incident.vehicleCategory,
                  vehicleType: incident.vehicleType,
                  theftDate: incident.theftDate,
                  location: incident.location,
                  fuelTheft: incident.fuelTheft,
                  originalData: incident.originalBackendData || incident
                });
                setShowFuelGraph(true);
              }}
            />
          )}
          {activeTab === 'confirmed' && (
            <ConfirmedThefts
              confirmedData={confirmedData}
              fuelCostPerLiter={fuelCostPerLiter}
              onResolveTheft={handleResolveTheft}
              onFuelGraphView={(incident) => {
                setSelectedVehicleForGraph({
                  vehicleNumber: incident.vehicleNumber,
                  vehicleName: incident.vehicleNumber,
                  vehicleCategory: incident.vehicleCategory,
                  vehicleType: incident.vehicleType,
                  theftDate: incident.theftDate,
                  location: incident.location,
                  fuelTheft: incident.fuelTheft,
                  originalData: incident.originalBackendData || incident
                });
                setShowFuelGraph(true);
              }}
            />
          )}
          {activeTab === 'resolved' && (
            <ResolvedThefts
              resolvedData={resolvedData}
              fuelCostPerLiter={fuelCostPerLiter}
              onFuelGraphView={(incident) => {
                setSelectedVehicleForGraph({
                  vehicleNumber: incident.vehicleNumber,
                  vehicleName: incident.vehicleNumber,
                  vehicleCategory: incident.vehicleCategory,
                  vehicleType: incident.vehicleType,
                  theftDate: incident.theftDate,
                  location: incident.location,
                  fuelTheft: incident.fuelTheft,
                  originalData: incident.originalBackendData || incident
                });
                setShowFuelGraph(true);
              }}
            />
          )}
          {activeTab === 'false_alerts' && (
            <FalseAlerts
              alertsData={falseAlertsData}
              fuelCostPerLiter={fuelCostPerLiter}
              onFuelGraphView={(incident) => {
                setSelectedVehicleForGraph({
                  vehicleNumber: incident.vehicleNumber,
                  vehicleName: incident.vehicleNumber,
                  vehicleCategory: incident.vehicleCategory,
                  vehicleType: incident.vehicleType,
                  theftDate: incident.theftDate,
                  location: incident.location,
                  fuelTheft: incident.fuelTheft,
                  originalData: incident.originalBackendData || incident
                });
                setShowFuelGraph(true);
              }}
            />
          )}
        </>
      )}
    </div>  
  );
};

export default Theft;