import React, { useState, useMemo, useRef } from 'react';
import { Fuel, TrendingUp, TrendingDown, BarChart3, Activity, Download, Eye, Filter, Calendar, ArrowUpDown, PieChart, AlertTriangle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart as RechartsPieChart, Cell, LineChart, Line, Area, AreaChart, Pie } from 'recharts';

const Consumption = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('7days');
  const [selectedView, setSelectedView] = useState('equipment');
  const [selectedFilter, setSelectedFilter] = useState('both');
  const [sortBy, setSortBy] = useState('consumption');
  const [sortOrder, setSortOrder] = useState('desc');
  const [recordsPerPage, setRecordsPerPage] = useState(10);
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState('all');
  const [selectedExcessFuelType, setSelectedExcessFuelType] = useState(null);
  const [tableMode, setTableMode] = useState('consumption'); // 'consumption' or 'excess'
  const [excessChartMode, setExcessChartMode] = useState('pie'); // 'pie' or 'bar'
  const [consumptionChartMode, setConsumptionChartMode] = useState('overview'); // 'overview' or 'detail'
  const [selectedConsumptionType, setSelectedConsumptionType] = useState(null);
  const [selectedOwnershipType, setSelectedOwnershipType] = useState(null);
  
  // Refs for scrolling
  const equipmentSectionRef = useRef(null);
  const tableRef = useRef(null);
  
  const consumptionData = {
    totalConsumption: 12650,
    totalVehicles: 200,
    ownConsumption: 8456,
    hiredConsumption: 4194,
    ownVehicles: 156,
    hiredVehicles: 44,
    ownEfficiency: 85.6,
    hiredEfficiency: 78.3,
    overallEfficiency: 82.1,
    equipmentWise: [
      // Own vehicles
      {
        id: "EQ001",
        assetId: "CAT-320-001",
        name: "Excavator CAT-320",
        type: "Excavator",
        consumption: 145.8,
        unit: "L/Hr",
        efficiency: 88.2,
        trend: "up",
        trendValue: 5.2,
        workingHours: 8.5,
        project: "AMAS Darbhanga",
        ownership: "own",
        category: "Heavy Equipment",
        expectedFuel: 140.0,
        excessFuel: 5.8,
        excessPercentage: 4.1
      },
      {
        id: "EQ045",
        assetId: "JCB-3DX-045", 
        name: "Loader JCB-3DX",
        type: "Loader",
        consumption: 95.4,
        unit: "L/Hr",
        efficiency: 92.1,
        trend: "down",
        trendValue: 3.1,
        workingHours: 7.2,
        project: "AMAS Darbhanga",
        ownership: "own",
        category: "Construction Equipment",
        expectedFuel: 92.0,
        excessFuel: 3.4,
        excessPercentage: 3.7
      },
      {
        id: "EQ023",
        assetId: "TATA-1618-023",
        name: "Tipper TATA-1618",
        type: "Tipper",
        consumption: 18.5,
        unit: "KM/L",
        efficiency: 76.3,
        trend: "up",
        trendValue: 2.8,
        workingHours: 9.1,
        project: "AMAS Darbhanga",
        ownership: "own",
        category: "Transport Vehicle",
        expectedFuel: 16.8,
        excessFuel: 1.7,
        excessPercentage: 10.1
      },
      {
        id: "EQ067",
        assetId: "TATA-407-067",
        name: "Crane TATA-407",
        type: "Crane",
        consumption: 78.2,
        unit: "L/Hr",
        efficiency: 90.5,
        trend: "stable",
        trendValue: 0.2,
        workingHours: 6.8,
        project: "AMAS Darbhanga",
        ownership: "own",
        category: "Heavy Equipment",
        expectedFuel: 75.5,
        excessFuel: 2.7,
        excessPercentage: 3.6
      },
      {
        id: "EQ089",
        assetId: "D6T-089",
        name: "Bulldozer D6T",
        type: "Bulldozer",
        consumption: 165.3,
        unit: "L/Hr",
        efficiency: 82.7,
        trend: "down",
        trendValue: 4.5,
        workingHours: 8.9,
        project: "AMAS Darbhanga",
        ownership: "own",
        category: "Heavy Equipment",
        expectedFuel: 158.0,
        excessFuel: 7.3,
        excessPercentage: 4.6
      },
      {
        id: "EQ102",
        assetId: "140M-102",
        name: "Grader 140M",
        type: "Grader",
        consumption: 135.7,
        unit: "L/Hr",
        efficiency: 87.4,
        trend: "up",
        trendValue: 3.3,
        workingHours: 7.5,
        project: "AMAS Darbhanga",
        ownership: "own",
        category: "Construction Equipment",
        expectedFuel: 130.2,
        excessFuel: 5.5,
        excessPercentage: 4.2
      },
      {
        id: "EQ112",
        assetId: "PC200-112",
        name: "Excavator PC200",
        type: "Excavator",
        consumption: 128.9,
        unit: "L/Hr",
        efficiency: 89.1,
        trend: "up",
        trendValue: 2.1,
        workingHours: 8.2,
        project: "AMAS Darbhanga",
        ownership: "own",
        category: "Heavy Equipment",
        expectedFuel: 125.0,
        excessFuel: 3.9,
        excessPercentage: 3.1
      },
      {
        id: "EQ125",
        assetId: "JCB-4CX-125",
        name: "Backhoe JCB-4CX",
        type: "Backhoe",
        consumption: 89.3,
        unit: "L/Hr",
        efficiency: 91.8,
        trend: "down",
        trendValue: 1.8,
        workingHours: 7.8,
        project: "AMAS Darbhanga",
        ownership: "own",
        category: "Construction Equipment",
        expectedFuel: 86.5,
        excessFuel: 2.8,
        excessPercentage: 3.2
      },
      // Hired vehicles - ADDED DUMMY DATA
      {
        id: "EQH001",
        assetId: "HIRE-EX-001",
        name: "Excavator Hired-EX",
        type: "Excavator",
        consumption: 155.2,
        unit: "L/Hr",
        efficiency: 79.5,
        trend: "up",
        trendValue: 3.8,
        workingHours: 9.2,
        project: "AMAS Darbhanga",
        ownership: "hired",
        category: "Heavy Equipment",
        expectedFuel: 148.0,
        excessFuel: 7.2,
        excessPercentage: 4.9
      },
      {
        id: "EQH002",
        assetId: "HIRE-LD-002",
        name: "Loader Hired-LD",
        type: "Loader",
        consumption: 102.7,
        unit: "L/Hr",
        efficiency: 76.8,
        trend: "stable",
        trendValue: 0.5,
        workingHours: 8.4,
        project: "AMAS Darbhanga",
        ownership: "hired",
        category: "Construction Equipment",
        expectedFuel: 98.0,
        excessFuel: 4.7,
        excessPercentage: 4.8
      },
      {
        id: "EQH003",
        assetId: "HIRE-TP-003",
        name: "Tipper Hired-TP",
        type: "Tipper",
        consumption: 16.8,
        unit: "KM/L",
        efficiency: 72.1,
        trend: "down",
        trendValue: 2.3,
        workingHours: 10.1,
        project: "AMAS Darbhanga",
        ownership: "hired",
        category: "Transport Vehicle",
        expectedFuel: 15.2,
        excessFuel: 1.6,
        excessPercentage: 10.5
      },
      {
        id: "EQH004",
        assetId: "HIRE-CR-004",
        name: "Crane Hired-CR",
        type: "Crane",
        consumption: 85.6,
        unit: "L/Hr",
        efficiency: 81.2,
        trend: "up",
        trendValue: 4.1,
        workingHours: 7.6,
        project: "AMAS Darbhanga",
        ownership: "hired",
        category: "Heavy Equipment",
        expectedFuel: 82.0,
        excessFuel: 3.6,
        excessPercentage: 4.4
      },
      {
        id: "EQH005",
        assetId: "HIRE-BD-005",
        name: "Bulldozer Hired-BD",
        type: "Bulldozer",
        consumption: 172.4,
        unit: "L/Hr",
        efficiency: 77.9,
        trend: "up",
        trendValue: 5.7,
        workingHours: 8.7,
        project: "AMAS Darbhanga",
        ownership: "hired",
        category: "Heavy Equipment",
        expectedFuel: 165.0,
        excessFuel: 7.4,
        excessPercentage: 4.5
      },
      {
        id: "EQH006",
        assetId: "HIRE-GR-006",
        name: "Grader Hired-GR",
        type: "Grader",
        consumption: 142.3,
        unit: "L/Hr",
        efficiency: 80.6,
        trend: "stable",
        trendValue: 1.2,
        workingHours: 7.9,
        project: "AMAS Darbhanga",
        ownership: "hired",
        category: "Construction Equipment",
        expectedFuel: 138.0,
        excessFuel: 4.3,
        excessPercentage: 3.1
      }
    ],
    groupWise: [
      { 
        group: "Excavators", 
        totalConsumption: 3245, 
        ownConsumption: 2456,
        hiredConsumption: 789,
        count: 28, 
        ownCount: 23,
        hiredCount: 5,
        trend: "up"
      },
      { 
        group: "Loaders", 
        totalConsumption: 2456, 
        ownConsumption: 1876,
        hiredConsumption: 580,
        count: 24, 
        ownCount: 18, 
        hiredCount: 6, 
        trend: "down"
      },
      { 
        group: "Tippers", 
        totalConsumption: 2876, 
        ownConsumption: 2134,
        hiredConsumption: 742,
        count: 58, 
        ownCount: 45, 
        hiredCount: 13, 
        trend: "up"
      },
      { 
        group: "Cranes", 
        totalConsumption: 1678, 
        ownConsumption: 1245,
        hiredConsumption: 433,
        count: 20, 
        ownCount: 15, 
        hiredCount: 5, 
        trend: "stable"
      },
      { 
        group: "Bulldozers", 
        totalConsumption: 1245, 
        ownConsumption: 745,
        hiredConsumption: 500,
        count: 15, 
        ownCount: 8, 
        hiredCount: 7, 
        trend: "down"
      },
      { 
        group: "Graders", 
        totalConsumption: 1150, 
        ownConsumption: 745,
        hiredConsumption: 405,
        count: 12, 
        ownCount: 8, 
        hiredCount: 4, 
        trend: "up"
      }
    ],
    projectWise: [
      { 
        project: "AMAS Darbhanga",
        totalConsumption: 12650, 
        ownConsumption: 8456,
        hiredConsumption: 4194,
        equipment: 200, 
        ownEquipment: 156, 
        hiredEquipment: 44
      }
    ]
  };

  // Filter data based on ownership for all calculations
  const getFilteredData = (data, filterType = selectedFilter) => {
    if (filterType === 'own') {
      return data.filter(item => item.ownership === 'own');
    } else if (filterType === 'hired') {
      return data.filter(item => item.ownership === 'hired');
    }
    return data;
  };

  // Calculate filtered summary data
  const filteredSummaryData = useMemo(() => {
    let totalConsumption, totalVehicles;
    
    if (selectedFilter === 'own') {
      totalConsumption = consumptionData.ownConsumption;
      totalVehicles = consumptionData.ownVehicles;
    } else if (selectedFilter === 'hired') {
      totalConsumption = consumptionData.hiredConsumption;
      totalVehicles = consumptionData.hiredVehicles;
    } else {
      totalConsumption = consumptionData.totalConsumption;
      totalVehicles = consumptionData.totalVehicles;
    }
    
    return {
      totalConsumption,
      totalVehicles,
      ownConsumption: consumptionData.ownConsumption,
      hiredConsumption: consumptionData.hiredConsumption,
      ownVehicles: consumptionData.ownVehicles,
      hiredVehicles: consumptionData.hiredVehicles
    };
  }, [selectedFilter]);

  // Filter equipment data for table - FIXED LOGIC
  const filteredTableData = useMemo(() => {
    let filtered = getFilteredData(consumptionData.equipmentWise);
    
    // Apply vehicle type filter for both modes
    if (vehicleTypeFilter !== 'all') {
      filtered = filtered.filter(item => item.type === vehicleTypeFilter);
    }
    
    // Sort data
    const sortField = tableMode === 'excess' ? 'excessFuel' : sortBy;
    filtered.sort((a, b) => {
      let aValue = a[sortField];
      let bValue = b[sortField];
      
      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }
      
      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });
    
    return filtered.slice(0, recordsPerPage);
  }, [selectedFilter, sortBy, sortOrder, recordsPerPage, vehicleTypeFilter, tableMode]);

  // Vehicle types with consumption for bar chart
  const vehicleTypesData = useMemo(() => {
    const typeData = {};
    const filteredEquipment = getFilteredData(consumptionData.equipmentWise);
    
    filteredEquipment.forEach(item => {
      if (!typeData[item.type]) {
        typeData[item.type] = { total: 0, own: 0, hired: 0, count: 0 };
      }
      typeData[item.type].total += item.consumption;
      typeData[item.type].count += 1;
      if (item.ownership === 'own') {
        typeData[item.type].own += item.consumption;
      } else {
        typeData[item.type].hired += item.consumption;
      }
    });
    
    return Object.entries(typeData)
      .map(([type, data]) => ({
        type,
        total: Math.round(data.total),
        own: Math.round(data.own),
        hired: Math.round(data.hired),
        count: data.count
      }))
      .sort((a, b) => b.total - a.total);
  }, [selectedFilter]);

  // NEW: Get specific vehicle type consumption details for bar chart
  const getVehicleTypeConsumptionDetails = useMemo(() => {
    if (!selectedConsumptionType || !selectedOwnershipType) return [];
    
    const filteredEquipment = consumptionData.equipmentWise
      .filter(item => 
        item.type === selectedConsumptionType && 
        item.ownership === selectedOwnershipType
      )
      .sort((a, b) => b.consumption - a.consumption)
      .slice(0, 10);
    
    return filteredEquipment.map(item => ({
      name: item.name,
      assetId: item.assetId,
      consumption: item.consumption,
      unit: item.unit,
      efficiency: item.efficiency,
      workingHours: item.workingHours,
      ownership: item.ownership
    }));
  }, [selectedConsumptionType, selectedOwnershipType]);

  // Excess Fuel data for pie chart by vehicle type
  const excessFuelByVehicleType = useMemo(() => {
    const typeData = {};
    const filteredEquipment = getFilteredData(consumptionData.equipmentWise);
    const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#8b5cf6', '#ec4899', '#64748b'];
    
    filteredEquipment.forEach(item => {
      if (!typeData[item.type]) {
        typeData[item.type] = { totalExcess: 0, count: 0 };
      }
      typeData[item.type].totalExcess += item.excessFuel;
      typeData[item.type].count += 1;
    });
    
    return Object.entries(typeData)
      .map(([type, data], index) => ({
        name: type,
        value: Math.round(data.totalExcess * 10) / 10,
        count: data.count,
        color: colors[index % colors.length]
      }))
      .sort((a, b) => b.value - a.value);
  }, [selectedFilter]);

  // Get specific vehicle type excess fuel details for bar chart
  const getVehicleTypeExcessDetails = useMemo(() => {
    if (!selectedExcessFuelType) return [];
    
    const filteredEquipment = getFilteredData(consumptionData.equipmentWise);
    const vehicleTypeEquipment = filteredEquipment
      .filter(item => item.type === selectedExcessFuelType)
      .sort((a, b) => b.excessFuel - a.excessFuel)
      .slice(0, 10);
    
    return vehicleTypeEquipment.map(item => ({
      name: item.name,
      assetId: item.assetId,
      excessFuel: item.excessFuel,
      expectedFuel: item.expectedFuel,
      actualConsumption: item.consumption,
      excessPercentage: item.excessPercentage,
      ownership: item.ownership
    }));
  }, [selectedExcessFuelType, selectedFilter]);

  // Get unique vehicle types for filter dropdown
  const vehicleTypes = useMemo(() => {
    const types = [...new Set(consumptionData.equipmentWise.map(item => item.type))];
    return types;
  }, []);

  // Filter group data - UPDATED WITH VEHICLE TYPE FILTERING
  const filteredGroupData = useMemo(() => {
    let groups = consumptionData.groupWise.map(group => {
      if (selectedFilter === 'own') {
        return {
          ...group,
          consumption: group.ownConsumption,
          count: group.ownCount
        };
      } else if (selectedFilter === 'hired') {
        return {
          ...group,
          consumption: group.hiredConsumption,
          count: group.hiredCount
        };
      }
      return {
        ...group,
        consumption: group.totalConsumption
      };
    });

    // Apply vehicle type filter to groups
    if (vehicleTypeFilter !== 'all') {
      groups = groups.filter(group => {
        // Map group names to vehicle types
        const groupToTypeMap = {
          'Excavators': 'Excavator',
          'Loaders': 'Loader',
          'Tippers': 'Tipper',
          'Cranes': 'Crane',
          'Bulldozers': 'Bulldozer',
          'Graders': 'Grader',
          'Backhoes': 'Backhoe'
        };
        return groupToTypeMap[group.group] === vehicleTypeFilter;
      });
    }

    return groups;
  }, [selectedFilter, vehicleTypeFilter]);

  // Filter project data - UPDATED WITH SIMPLIFIED STRUCTURE
  const filteredProjectData = useMemo(() => {
    return consumptionData.projectWise.map(project => {
      if (selectedFilter === 'own') {
        return {
          ...project,
          consumption: project.ownConsumption,
          equipment: project.ownEquipment
        };
      } else if (selectedFilter === 'hired') {
        return {
          ...project,
          consumption: project.hiredConsumption,
          equipment: project.hiredEquipment
        };
      }
      return {
        ...project,
        consumption: project.totalConsumption
      };
    });
  }, [selectedFilter]);

  const getTrendColor = (trend) => {
    switch (trend) {
      case 'up': return 'text-red-600';
      case 'down': return 'text-green-600';
      case 'stable': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const getTrendIcon = (trend) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4" />;
      case 'down': return <TrendingDown className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getEfficiencyBadge = (efficiency) => {
    if (efficiency >= 90) return 'bg-green-100 text-green-800';
    if (efficiency >= 80) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const getExcessFuelBadge = (percentage) => {
    if (percentage >= 8) return 'bg-red-100 text-red-800';
    if (percentage >= 5) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('desc');
    }
  };

  const exportReport = () => {
    alert('Report exported successfully!');
  };

  // UPDATED: Handle bar chart click - for consumption filtering with chart switching
  const handleBarClick = (data, index, event) => {
    console.log('Bar clicked:', data, index, event);
    if (data && data.type) {
      // Determine which ownership type was clicked based on the dataKey
      const clickedDataKey = event.target.dataset.datakey || 'own';
      const ownershipType = clickedDataKey === 'hired' ? 'hired' : 'own';
      
      setVehicleTypeFilter(data.type);
      setSelectedConsumptionType(data.type);
      setSelectedOwnershipType(ownershipType);
      setConsumptionChartMode('detail');
      setSelectedView('equipment');
      setTableMode('consumption');
      setSelectedExcessFuelType(null);
      setExcessChartMode('pie');
    }
  };

  // Handle pie chart click - UPDATED LOGIC FOR CHART SWITCHING
  const handlePieChartClick = (data, index, event) => {
    console.log('Pie clicked:', data, index, event);
    if (data && data.name) {
      setVehicleTypeFilter(data.name);
      setTableMode('excess');
      setSelectedExcessFuelType(data.name);
      setSelectedView('equipment');
      setExcessChartMode('bar');
      // Reset consumption chart
      setConsumptionChartMode('overview');
      setSelectedConsumptionType(null);
      setSelectedOwnershipType(null);
    }
  };

  // Custom tooltip for bar chart
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 sm:p-4 border border-gray-300 rounded-lg shadow-lg">
          <p className="text-sm font-semibold text-gray-900">{`Vehicle Type: ${label}`}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }} className="text-sm">
              {`${entry.name}: ${entry.value}L`}
            </p>
          ))}
          <p className="text-xs text-gray-500 mt-2">Click to view detailed consumption breakdown</p>
        </div>
      );
    }
    return null;
  };

  // Custom tooltip for consumption detail bar chart
  const CustomConsumptionDetailTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 sm:p-4 border border-gray-300 rounded-lg shadow-lg">
          <p className="text-sm font-semibold text-gray-900">{data.name}</p>
          <p className="text-xs text-gray-500 mb-2">{data.assetId}</p>
          <p className="text-sm text-purple-600">{`Consumption: ${data.consumption}L`}</p>
          <p className="text-sm text-gray-600">{`Efficiency: ${data.efficiency}%`}</p>
          <p className="text-sm text-gray-600">{`Working Hours: ${data.workingHours}h`}</p>
          <p className="text-xs text-gray-500 mt-1">{`${data.ownership === 'own' ? 'Own' : 'Hired'} Equipment`}</p>
        </div>
      );
    }
    return null;
  };

  // Custom pie chart tooltip
  const CustomPieTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 sm:p-4 border border-gray-300 rounded-lg shadow-lg">
          <p className="text-sm font-semibold text-gray-900">{data.name}</p>
          <p className="text-sm text-red-600">{`Excess Fuel: ${data.value}L`}</p>
          <p className="text-xs text-gray-500">{`${data.count} vehicles`}</p>
          <p className="text-xs text-gray-500 mt-2">Click to view detailed bar chart</p>
        </div>
      );
    }
    return null;
  };

  // Custom tooltip for excess fuel detail bar chart
  const CustomExcessTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-white p-3 sm:p-4 border border-gray-300 rounded-lg shadow-lg">
          <p className="text-sm font-semibold text-gray-900">{data.name}</p>
          <p className="text-xs text-gray-500 mb-2">{data.assetId}</p>
          <p className="text-sm text-red-600">{`Excess Fuel: ${data.excessFuel}L`}</p>
          <p className="text-sm text-gray-600">{`Expected: ${data.expectedFuel}L`}</p>
          <p className="text-sm text-gray-600">{`Actual: ${data.actualConsumption}L`}</p>
          <p className="text-xs text-gray-500 mt-1">{`${data.ownership === 'own' ? 'Own' : 'Hired'} Equipment`}</p>
        </div>
      );
    }
    return null;
  };

  // Custom label component for showing values inside bars
  const renderCustomLabel = (props) => {
    const { x, y, width, height, value } = props;
    if (height < 30) return null; // Don't show label if bar is too small
    
    return (
      <text
        x={x + width / 2}
        y={y + height / 2}
        fill="#fff"
        textAnchor="middle"
        dy={0}
        fontSize={12}
        fontWeight="bold"
      >
        {value}
      </text>
    );
  };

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
            className={`px-3 sm:px-6 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedFilter === 'both'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Both
          </button>
          <button
            onClick={() => setSelectedFilter('own')}
            className={`px-3 sm:px-6 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedFilter === 'own'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Own
          </button>
          <button
            onClick={() => setSelectedFilter('hired')}
            className={`px-3 sm:px-6 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedFilter === 'hired'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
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
              {selectedFilter === 'both' ? (
                <>
                  <p className="text-2xl sm:text-3xl font-bold text-purple-900">{filteredSummaryData.totalConsumption.toLocaleString()}L</p>
                  <div className="text-xs text-purple-600 mt-2 space-y-1">
                    <div className="flex items-center justify-between">
                      <span>Own: {filteredSummaryData.ownConsumption.toLocaleString()}L</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Hired: {filteredSummaryData.hiredConsumption.toLocaleString()}L</span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-2xl sm:text-3xl font-bold text-purple-900">
                    {filteredSummaryData.totalConsumption.toLocaleString()}L
                  </p>
                  <p className="text-xs text-purple-600 mt-2 flex items-center">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    +6.2% from last week
                  </p>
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
              {selectedFilter === 'both' ? (
                <>
                  <p className="text-2xl sm:text-3xl font-bold text-orange-900">{filteredSummaryData.totalVehicles}</p>
                  <div className="text-xs text-orange-600 mt-2 space-y-1">
                    <div className="flex items-center justify-between">
                      <span>Own: {filteredSummaryData.ownVehicles}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Hired: {filteredSummaryData.hiredVehicles}</span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-2xl sm:text-3xl font-bold text-orange-900">
                    {filteredSummaryData.totalVehicles}
                  </p>
                  <p className="text-xs text-orange-600 mt-2">Currently monitored</p>
                </>
              )}
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg ml-3">
              <Activity className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* FULL SCREEN Vehicle Types Bar Chart - UPDATED WITH DYNAMIC SWITCHING */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />
            {consumptionChartMode === 'overview' ? 'Vehicle Types by Consumption' : 
             `${selectedConsumptionType} ${selectedOwnershipType === 'own' ? 'Own' : 'Hired'} - Top 10 Consumption Details`}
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
        
        <ResponsiveContainer width="100%" height={500}>
          {consumptionChartMode === 'overview' ? (
            <BarChart data={vehicleTypesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="type" 
                fontSize={14}
                angle={-45}
                textAnchor="end"
                height={100}
              />
              <YAxis 
                label={{ value: 'Consumption (L)', angle: -90, position: 'insideLeft', dy: 50 }}
                fontSize={14}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar 
                dataKey="own" 
                fill="#8b5cf6" 
                radius={[4, 4, 0, 0]} 
                name="Own Equipment" 
                cursor="pointer"
                onClick={handleBarClick}
              >
                {vehicleTypesData.map((entry, index) => (
                  <Cell key={`cell-${index}`} />
                ))}
                {vehicleTypesData.map((entry, index) => (
                  <text 
                    key={`label-own-${index}`}
                    x={index * (800 / vehicleTypesData.length) + 50}
                    y={500 - (entry.own / Math.max(...vehicleTypesData.map(d => d.own)) * 400) + 20}
                    textAnchor="middle"
                    fill="#fff"
                    fontSize="12"
                    fontWeight="bold"
                  >
                    {entry.own}
                  </text>
                ))}
              </Bar>
              <Bar 
                dataKey="hired" 
                fill="#06b6d4" 
                radius={[4, 4, 0, 0]} 
                name="Hired Equipment" 
                cursor="pointer"
                onClick={handleBarClick}
              >
                {vehicleTypesData.map((entry, index) => (
                  <Cell key={`cell-${index}`} />
                ))}
                {vehicleTypesData.map((entry, index) => (
                  <text 
                    key={`label-hired-${index}`}
                    x={index * (800 / vehicleTypesData.length) + 50}
                    y={500 - (entry.hired / Math.max(...vehicleTypesData.map(d => d.hired)) * 400) + 20}
                    textAnchor="middle"
                    fill="#fff"
                    fontSize="12"
                    fontWeight="bold"
                  >
                    {entry.hired}
                  </text>
                ))}
              </Bar>
            </BarChart>
          ) : (
            <BarChart data={getVehicleTypeConsumptionDetails}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                fontSize={12}
                angle={-45}
                textAnchor="end"
                height={120}
                interval={0}
              />
              <YAxis 
                label={{ value: 'Consumption (L)', angle: -90, position: 'insideLeft' }}
                fontSize={12}
              />
              <Tooltip content={<CustomConsumptionDetailTooltip />} />
              <Bar 
                dataKey="consumption" 
                fill={selectedOwnershipType === 'own' ? '#8b5cf6' : '#06b6d4'} 
                radius={[4, 4, 0, 0]}
                name="Consumption"
              >
                {getVehicleTypeConsumptionDetails.map((entry, index) => (
                  <Cell key={`cell-${index}`} />
                ))}
                {getVehicleTypeConsumptionDetails.map((entry, index) => (
                  <text 
                    key={`label-${index}`}
                    x={index * (800 / getVehicleTypeConsumptionDetails.length) + 50}
                    y={500 - (entry.consumption / Math.max(...getVehicleTypeConsumptionDetails.map(d => d.consumption)) * 400) + 20}
                    textAnchor="middle"
                    fill="#fff"
                    fontSize="12"
                    fontWeight="bold"
                  >
                    {entry.consumption}
                  </text>
                ))}
              </Bar>
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* FULL SCREEN Excess Fuel Chart - Dynamic Pie/Bar */}
      <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
            {excessChartMode === 'pie' ? 'Excess Fuel by Vehicle Type' : `${selectedExcessFuelType} - Excess Fuel Details`}
          </h3>
          {excessChartMode === 'bar' && (
            <button 
              onClick={() => {
                setExcessChartMode('pie');
                setSelectedExcessFuelType(null);
              }}
              className="px-3 py-2 text-sm text-gray-600 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Back to Overview
            </button>
          )}
        </div>
        
        <ResponsiveContainer width="100%" height={500}>
          {excessChartMode === 'pie' ? (
            <RechartsPieChart>
              <Pie
                data={excessFuelByVehicleType}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name} ${value}L`}
                outerRadius={150}
                fill="#8884d8"
                dataKey="value"
                fontSize={14}
                cursor="pointer"
                stroke="none"
                strokeWidth={0}
                onClick={handlePieChartClick}
              >
                {excessFuelByVehicleType.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.color} 
                    style={{ 
                      cursor: 'pointer',
                      outline: 'none',
                      stroke: 'none'
                    }}
                    strokeWidth={0}
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomPieTooltip />} />
            </RechartsPieChart>
          ) : (
            <BarChart data={getVehicleTypeExcessDetails}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="name" 
                fontSize={12}
                angle={-45}
                textAnchor="end"
                height={120}
                interval={0}
              />
              <YAxis 
                label={{ value: 'Excess Fuel (L)', angle: -90, position: 'insideLeft' }}
                fontSize={12}
              />
              <Tooltip content={<CustomExcessTooltip />} />
              <Bar 
                dataKey="excessFuel" 
                fill="#ef4444" 
                radius={[4, 4, 0, 0]}
                name="Excess Fuel"
              >
                {getVehicleTypeExcessDetails.map((entry, index) => (
                  <Cell key={`cell-${index}`} />
                ))}
                {getVehicleTypeExcessDetails.map((entry, index) => (
                  <text 
                    key={`label-${index}`}
                    x={index * (800 / getVehicleTypeExcessDetails.length) + 50}
                    y={500 - (entry.excessFuel / Math.max(...getVehicleTypeExcessDetails.map(d => d.excessFuel)) * 400) + 20}
                    textAnchor="middle"
                    fill="#fff"
                    fontSize="12"
                    fontWeight="bold"
                  >
                    {entry.excessFuel}
                  </text>
                ))}
              </Bar>
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* View Selector with Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 space-y-4 sm:space-y-0" ref={equipmentSectionRef}>
        <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setSelectedView('equipment')}
            className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedView === 'equipment'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Equipment Wise
          </button>
          <button
            onClick={() => setSelectedView('group')}
            className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedView === 'group'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Group Wise
          </button>
          <button
            onClick={() => setSelectedView('project')}
            className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              selectedView === 'project'
                ? 'bg-white text-purple-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Project Wise
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-3">
          {selectedView === 'equipment' && (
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

      {/* Dynamic Table Section */}
      <div className="mb-8" ref={tableRef}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 space-y-2 sm:space-y-0">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            {tableMode === 'excess' ? (
              <>
                <AlertTriangle className="w-5 h-5 mr-2 text-red-600" />
                {vehicleTypeFilter !== 'all' ? `${vehicleTypeFilter} - Excess Fuel Table` : 'Excess Fuel Table'}
              </>
            ) : (
              <>
                <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />
                {vehicleTypeFilter !== 'all' ? `${vehicleTypeFilter} - Consumption Table` : 'Consumption Table'}
              </>
            )}
          </h3>
        </div>

        {selectedView === 'equipment' && (
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Equipment Details
                    </th>
                    <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Asset ID
                    </th>
                    {tableMode === 'excess' ? (
                      <>
                        <th className="px-3 sm:px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Expected Fuel
                        </th>
                        <th className="px-3 sm:px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Actual Consumption
                        </th>
                        <th className="px-3 sm:px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Excess Fuel
                        </th>
                        <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Excess %
                        </th>
                      </>
                    ) : (
                      <>
                        <th 
                          className="px-3 sm:px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                          onClick={() => handleSort('consumption')}
                        >
                          <div className="flex items-center justify-end space-x-1">
                            <span>Consumption</span>
                            <ArrowUpDown className="w-3 h-3" />
                          </div>
                        </th>
                        <th className="px-3 sm:px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Working Hours
                        </th>
                        <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                          Ownership
                        </th>
                      </>
                    )}
                    <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Project
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredTableData.map((equipment, index) => (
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
                      {tableMode === 'excess' ? (
                        <>
                          <td className="px-3 sm:px-6 py-4 text-right">
                            <div className="text-sm font-semibold text-gray-900">{equipment.expectedFuel}L</div>
                            <div className="text-xs text-gray-500">Expected</div>
                          </td>
                          <td className="px-3 sm:px-6 py-4 text-right">
                            <div className="text-sm font-semibold text-gray-900">{equipment.consumption}L</div>
                            <div className="text-xs text-gray-500">Actual</div>
                          </td>
                          <td className="px-3 sm:px-6 py-4 text-right">
                            <div className="text-sm font-semibold text-red-600">{equipment.excessFuel}L</div>
                            <div className="text-xs text-red-500">Over Usage</div>
                          </td>
                          <td className="px-3 sm:px-6 py-4 text-center">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getExcessFuelBadge(equipment.excessPercentage)}`}>
                              {equipment.excessPercentage}%
                            </span>
                          </td>
                        </>
                      ) : (
                        <>
                          <td className="px-3 sm:px-6 py-4 text-right">
                            <div className="text-sm font-semibold text-gray-900">{equipment.consumption}</div>
                            <div className="text-xs text-gray-500">{equipment.unit}</div>
                          </td>
                          <td className="px-3 sm:px-6 py-4 text-right">
                            <div className="text-sm font-semibold text-gray-900">{equipment.workingHours}h</div>
                            <div className="text-xs text-gray-500">Today</div>
                          </td>
                          <td className="px-3 sm:px-6 py-4 text-center">
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                              equipment.ownership === 'own' ? 'bg-purple-100 text-purple-800' : 'bg-cyan-100 text-cyan-800'
                            }`}>
                              {equipment.ownership === 'own' ? 'Own' : 'Hired'}
                            </span>
                          </td>
                        </>
                      )}
                      <td className="px-3 sm:px-6 py-4 text-center">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          {equipment.project}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Group Wise View - UPDATED WITH VEHICLE TYPE FILTERING */}
      {selectedView === 'group' && (
        <>
          {filteredGroupData.length === 0 ? (
            <div className="bg-white border border-gray-200 rounded-lg p-8 sm:p-12 text-center">
              <div className="text-gray-400 mb-4">
                <Filter className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 opacity-50" />
              </div>
              <h3 className="text-lg font-semibold text-gray-500 mb-2">No Groups Found</h3>
              <p className="text-gray-400">No groups match the selected vehicle type filter.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {filteredGroupData.map((group, index) => (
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
                    {selectedFilter === 'both' ? (
                      <div className="bg-purple-50 rounded-lg p-3 sm:p-4 border border-purple-100">
                        <p className="text-xs font-medium text-purple-600 mb-2">Total Consumption</p>
                        <p className="text-xl sm:text-2xl font-bold text-purple-900">{group.totalConsumption.toLocaleString()}L</p>
                        <div className="mt-2 space-y-1 text-xs text-purple-700">
                          <div className="flex justify-between">
                            <span>Own:</span>
                            <span className="font-semibold">{group.ownConsumption.toLocaleString()}L</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Hired:</span>
                            <span className="font-semibold">{group.hiredConsumption.toLocaleString()}L</span>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-purple-50 rounded-lg p-3 sm:p-4 border border-purple-100">
                        <p className="text-xs font-medium text-purple-600 mb-1">
                          {selectedFilter.charAt(0).toUpperCase() + selectedFilter.slice(1)} Consumption
                        </p>
                        <p className="text-xl sm:text-2xl font-bold text-purple-900">
                          {group.consumption.toLocaleString()}L
                        </p>
                      </div>
                    )}

                    {/* Ownership Breakdown - Only show for 'both' filter */}
                    {selectedFilter === 'both' && (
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
                        
                        {/* Progress Bar */}
                        <div className="mt-3">
                          <div className="flex w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                            <div 
                              className="bg-purple-500 h-2 transition-all duration-300"
                              style={{ width: `${(group.ownCount / group.count) * 100}%` }}
                            ></div>
                            <div 
                              className="bg-cyan-500 h-2 transition-all duration-300"
                              style={{ width: `${(group.hiredCount / group.count) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Performance Indicator */}
                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center space-x-2">
                        <div className={`w-2 h-2 rounded-full ${group.trend === 'up' ? 'bg-red-500' : group.trend === 'down' ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                        <span className="text-xs text-gray-600">
                          {group.trend === 'up' ? 'Consumption Rising' : 
                            group.trend === 'down' ? 'Consumption Falling' : 'Stable Consumption'
                          }
                        </span>
                      </div>
                      <button className="text-xs text-purple-600 hover:text-purple-800 font-medium">
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Project Wise View - UPDATED WITHOUT BUDGET UTILIZATION */}
      {selectedView === 'project' && (
        <div className="grid grid-cols-1 gap-4 sm:gap-6">
          {filteredProjectData.map((project, index) => (
            <div key={index} className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 sm:p-6 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                    <span className="text-sm sm:text-lg text-white">🏗️</span>
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-bold text-gray-900">{project.project}</h3>
                    <p className="text-xs sm:text-sm text-gray-600">{project.equipment} equipment units</p>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Total Consumption */}
                {selectedFilter === 'both' ? (
                  <div className="bg-purple-50 rounded-lg p-3 sm:p-4 border border-purple-100">
                    <p className="text-xs font-medium text-purple-600 mb-2">Total Consumption</p>
                    <p className="text-xl sm:text-2xl font-bold text-purple-900">{project.totalConsumption.toLocaleString()}L</p>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                      <div className="text-center">
                        <p className="text-sm font-semibold text-purple-900">{project.ownConsumption?.toLocaleString() || 0}L</p>
                        <p className="text-xs text-gray-600">Own Equipment</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-semibold text-cyan-900">{project.hiredConsumption?.toLocaleString() || 0}L</p>
                        <p className="text-xs text-gray-600">Hired Equipment</p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-purple-50 rounded-lg p-3 sm:p-4 border border-purple-100">
                    <p className="text-xs font-medium text-purple-600 mb-1">
                      {selectedFilter.charAt(0).toUpperCase() + selectedFilter.slice(1)} Consumption
                    </p>
                    <p className="text-xl sm:text-2xl font-bold text-purple-900">
                      {project.consumption.toLocaleString()}L
                    </p>
                  </div>
                )}
                
                {/* Equipment Breakdown */}
                <div className="bg-gray-50 rounded-lg p-3 sm:p-4 border border-gray-100">
                  <p className="text-xs font-medium text-gray-600 mb-2">Equipment Distribution</p>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                        <span className="text-gray-700">Own Equipment</span>
                      </div>
                      <span className="font-semibold text-purple-900">{project.ownEquipment}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-cyan-500 rounded-full"></div>
                        <span className="text-gray-700">Hired Equipment</span>
                      </div>
                      <span className="font-semibold text-cyan-900">{project.hiredEquipment}</span>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="mt-3">
                      <div className="flex w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div 
                          className="bg-purple-500 h-2 transition-all duration-300"
                          style={{ width: `${(project.ownEquipment / project.equipment) * 100}%` }}
                        ></div>
                        <div 
                          className="bg-cyan-500 h-2 transition-all duration-300"
                          style={{ width: `${(project.hiredEquipment / project.equipment) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Project Actions */}
              <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100">
                <button className="text-xs text-purple-600 hover:text-purple-800 font-medium">
                  View Equipment Details
                </button>
                <button className="text-xs text-gray-600 hover:text-gray-800 font-medium">
                  Export Project Report
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Consumption;