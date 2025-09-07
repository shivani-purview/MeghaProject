import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  DollarSign, 
  Factory, 
  BarChart3, 
  PieChart, 
  Download, 
  Filter,
  ArrowUpDown,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import {
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter
} from 'recharts';

const HireChargesVsProd = () => {
  const [dateRange, setDateRange] = useState('past30days');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [viewTab, setViewTab] = useState('overview');
  const [equipmentFilter, setEquipmentFilter] = useState('all');
  const [projectFilter, setProjectFilter] = useState('all');

  // Dummy data for MEIL hire charges vs production
  const equipmentData = [
    {
      id: 'EXC001',
      name: 'CAT 320D Excavator',
      type: 'Excavator',
      project: 'Amas Dharbhanga',
      bu: 'Infrastructure',
      vertical: 'Construction',
      hireCharges: 450000,
      production: 1200,
      productionUnit: 'Cu.M',
      efficiency: 85.6,
      costPerUnit: 375,
      targetProduction: 1400,
      actualHours: 180,
      status: 'Optimal'
    },
    {
      id: 'TIP002',
      name: 'TATA 2518 Tipper',
      type: 'Tipper',
      project: 'Mumbai Metro Phase 3',
      bu: 'Infrastructure',
      vertical: 'Transportation',
      hireCharges: 320000,
      production: 2800,
      productionUnit: 'Trips',
      efficiency: 92.3,
      costPerUnit: 114,
      targetProduction: 3000,
      actualHours: 220,
      status: 'Excellent'
    },
    {
      id: 'CRN003',
      name: 'Liebherr 550 Crane',
      type: 'Crane',
      project: 'Delhi Expressway',
      bu: 'Infrastructure',
      vertical: 'Construction',
      hireCharges: 680000,
      production: 850,
      productionUnit: 'Lifts',
      efficiency: 78.2,
      costPerUnit: 800,
      targetProduction: 1100,
      actualHours: 160,
      status: 'Below Target'
    },
    {
      id: 'BLD004',
      name: 'Komatsu D65 Bulldozer',
      type: 'Bulldozer',
      project: 'Bangalore IT Park',
      bu: 'Commercial',
      vertical: 'Development',
      hireCharges: 390000,
      production: 980,
      productionUnit: 'Cu.M',
      efficiency: 88.9,
      costPerUnit: 398,
      targetProduction: 1100,
      actualHours: 195,
      status: 'Good'
    },
    {
      id: 'GRD005',
      name: 'CAT 140M Grader',
      type: 'Grader',
      project: 'Chennai Port Road',
      bu: 'Infrastructure',
      vertical: 'Transportation',
      hireCharges: 280000,
      production: 1500,
      productionUnit: 'Km',
      efficiency: 94.1,
      costPerUnit: 187,
      targetProduction: 1600,
      actualHours: 170,
      status: 'Excellent'
    },
    {
      id: 'MIX006',
      name: 'Schwing 28M Pump',
      type: 'Concrete Pump',
      project: 'Hyderabad Metro',
      bu: 'Infrastructure',
      vertical: 'Transportation',
      hireCharges: 520000,
      production: 1800,
      productionUnit: 'Cu.M',
      efficiency: 82.4,
      costPerUnit: 289,
      targetProduction: 2200,
      actualHours: 190,
      status: 'Below Target'
    }
  ];

  // Aggregate data by different dimensions
  const projectWiseData = useMemo(() => {
    const projectMap = new Map();
    equipmentData.forEach(eq => {
      const project = eq.project;
      if (!projectMap.has(project)) {
        projectMap.set(project, {
          project,
          totalHireCharges: 0,
          totalProduction: 0,
          equipmentCount: 0,
          avgEfficiency: 0,
          costPerUnit: 0
        });
      }
      const p = projectMap.get(project);
      p.totalHireCharges += eq.hireCharges;
      p.equipmentCount += 1;
      p.avgEfficiency += eq.efficiency;
      projectMap.set(project, p);
    });

    return Array.from(projectMap.values()).map(p => ({
      ...p,
      avgEfficiency: p.avgEfficiency / p.equipmentCount,
      costPerUnit: p.totalHireCharges / p.equipmentCount
    }));
  }, []);

  const equipmentTypeData = useMemo(() => {
    const typeMap = new Map();
    equipmentData.forEach(eq => {
      const type = eq.type;
      if (!typeMap.has(type)) {
        typeMap.set(type, {
          type,
          totalHireCharges: 0,
          avgEfficiency: 0,
          count: 0,
          totalProduction: 0
        });
      }
      const t = typeMap.get(type);
      t.totalHireCharges += eq.hireCharges;
      t.avgEfficiency += eq.efficiency;
      t.count += 1;
      typeMap.set(type, t);
    });

    return Array.from(typeMap.values()).map(t => ({
      ...t,
      avgEfficiency: t.avgEfficiency / t.count,
      avgHireCharges: t.totalHireCharges / t.count
    }));
  }, []);

  const summaryStats = useMemo(() => {
    const totalHireCharges = equipmentData.reduce((sum, eq) => sum + eq.hireCharges, 0);
    const avgEfficiency = equipmentData.reduce((sum, eq) => sum + eq.efficiency, 0) / equipmentData.length;
    const optimalCount = equipmentData.filter(eq => eq.status === 'Excellent' || eq.status === 'Optimal').length;
    const belowTargetCount = equipmentData.filter(eq => eq.status === 'Below Target').length;

    return {
      totalHireCharges,
      avgEfficiency,
      optimalCount,
      belowTargetCount,
      totalEquipment: equipmentData.length
    };
  }, []);

  // Filter data based on selected filters
  const filteredData = useMemo(() => {
    let data = equipmentData;
    
    if (equipmentFilter !== 'all') {
      data = data.filter(eq => eq.type === equipmentFilter);
    }
    
    if (projectFilter !== 'all') {
      data = data.filter(eq => eq.project === projectFilter);
    }
    
    return data;
  }, [equipmentFilter, projectFilter]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Excellent': return 'bg-green-100 text-green-800';
      case 'Optimal': return 'bg-blue-100 text-blue-800';
      case 'Good': return 'bg-yellow-100 text-yellow-800';
      case 'Below Target': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'Excellent':
      case 'Optimal':
      case 'Good':
        return <CheckCircle className="w-4 h-4" />;
      case 'Below Target':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const equipmentTypes = [...new Set(equipmentData.map(eq => eq.type))];
  const projects = [...new Set(equipmentData.map(eq => eq.project))];

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 space-y-4 sm:space-y-0">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Hire Charges vs Production</h2>
            <p className="text-sm text-gray-500">Monitor equipment hire cost efficiency and production output for MEIL</p>
          </div>
        </div>

        {/* Date Range Selector */}
        <div className="flex items-center space-x-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="past7days">Past 7 days</option>
            <option value="past30days">Past 30 days</option>
            <option value="past90days">Past 90 days</option>
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Total Hire Charges */}
        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl p-4 sm:p-6 border border-purple-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-purple-600 mb-2">Total Hire Charges</p>
              <p className="text-2xl sm:text-3xl font-bold text-purple-900">₹{(summaryStats.totalHireCharges / 10000000).toFixed(1)}Cr</p>
              <p className="text-xs text-purple-600 mt-2 flex items-center">
                <TrendingUp className="w-3 h-3 mr-1" />+8.5% from last month
              </p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
              <DollarSign className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>

        {/* Average Efficiency */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-4 sm:p-6 border border-green-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-green-600 mb-2">Avg Efficiency</p>
              <p className="text-2xl sm:text-3xl font-bold text-green-900">{summaryStats.avgEfficiency.toFixed(1)}%</p>
              <p className="text-xs text-green-600 mt-2">Across all equipment</p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
              <TrendingUp className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>

        {/* Optimal Equipment */}
        <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-4 sm:p-6 border border-blue-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-blue-600 mb-2">Optimal Equipment</p>
              <p className="text-2xl sm:text-3xl font-bold text-blue-900">{summaryStats.optimalCount}</p>
              <p className="text-xs text-blue-600 mt-2">
                {((summaryStats.optimalCount / summaryStats.totalEquipment) * 100).toFixed(1)}% of total
              </p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
              <CheckCircle className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>

        {/* Below Target */}
        <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-4 sm:p-6 border border-orange-100 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-orange-600 mb-2">Below Target</p>
              <p className="text-2xl sm:text-3xl font-bold text-orange-900">{summaryStats.belowTargetCount}</p>
              <p className="text-xs text-orange-600 mt-2">Needs attention</p>
            </div>
            <div className="w-10 h-10 sm:w-14 sm:h-14 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
              <AlertCircle className="w-5 h-5 sm:w-7 sm:h-7 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Hire Charges vs Efficiency Scatter Plot */}
        <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <BarChart3 className="w-5 h-5 mr-2 text-purple-600" />
            Hire Charges vs Efficiency
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <ScatterChart data={equipmentData} margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="hireCharges" 
                tickFormatter={(value) => `₹${(value/100000).toFixed(0)}L`}
                fontSize={12}
              />
              <YAxis 
                dataKey="efficiency"
                domain={[70, 100]}
                tickFormatter={(value) => `${value}%`}
                fontSize={12}
              />
              <Tooltip 
                content={({ active, payload }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  const data = payload[0].payload;
                  return (
                    <div className="bg-white p-3 border border-gray-300 rounded-lg shadow-lg">
                      <p className="text-sm font-semibold text-gray-900">{data.name}</p>
                      <p className="text-sm text-purple-600">Hire Charges: ₹{(data.hireCharges/100000).toFixed(1)}L</p>
                      <p className="text-sm text-green-600">Efficiency: {data.efficiency}%</p>
                      <p className="text-sm text-gray-600">Status: {data.status}</p>
                    </div>
                  );
                }}
              />
              <Scatter dataKey="efficiency" fill="#8b5cf6" />
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        {/* Equipment Type Comparison */}
        <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <PieChart className="w-5 h-5 mr-2 text-blue-600" />
            Equipment Type Analysis
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={equipmentTypeData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="type" fontSize={12} />
              <YAxis 
                yAxisId="left"
                tickFormatter={(value) => `₹${(value/100000).toFixed(0)}L`}
                fontSize={12}
              />
              <YAxis 
                yAxisId="right"
                orientation="right"
                tickFormatter={(value) => `${value}%`}
                fontSize={12}
              />
              <Tooltip 
                content={({ active, payload, label }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  return (
                    <div className="bg-white p-3 border border-gray-300 rounded-lg shadow-lg">
                      <p className="text-sm font-semibold text-gray-900">{label}</p>
                      <p className="text-sm text-purple-600">Avg Hire Charges: ₹{(payload.find(p => p.dataKey === 'avgHireCharges')?.value/100000 || 0).toFixed(1)}L</p>
                      <p className="text-sm text-green-600">Avg Efficiency: {(payload.find(p => p.dataKey === 'avgEfficiency')?.value || 0).toFixed(1)}%</p>
                    </div>
                  );
                }}
              />
              <Legend />
              <Bar yAxisId="left" dataKey="avgHireCharges" fill="#8b5cf6" name="Avg Hire Charges (₹L)" />
              <Bar yAxisId="right" dataKey="avgEfficiency" fill="#06b6d4" name="Avg Efficiency (%)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setViewTab('overview')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              viewTab === 'overview' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setViewTab('equipment')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              viewTab === 'equipment' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Equipment Wise
          </button>
          <button
            onClick={() => setViewTab('project')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              viewTab === 'project' ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Project Wise
          </button>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={equipmentFilter}
            onChange={(e) => setEquipmentFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="all">All Equipment Types</option>
            {equipmentTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
          
          <button className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors">
            <Download className="w-4 h-4" />
            <span className="text-sm font-medium">Export</span>
          </button>
        </div>
      </div>

      {/* Content based on selected tab */}
      {viewTab === 'overview' && (
        <div className="bg-white border border-gray-200 rounded-lg p-4 sm:p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Project Performance Comparison</h3>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={projectWiseData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="project" 
                fontSize={12} 
                angle={-45} 
                textAnchor="end" 
                height={80}
              />
              <YAxis 
                yAxisId="left"
                tickFormatter={(value) => `₹${(value/100000).toFixed(0)}L`}
                fontSize={12}
              />
              <YAxis 
                yAxisId="right"
                orientation="right"
                tickFormatter={(value) => `${value}%`}
                fontSize={12}
              />
              <Tooltip 
                content={({ active, payload, label }) => {
                  if (!active || !payload || payload.length === 0) return null;
                  return (
                    <div className="bg-white p-3 border border-gray-300 rounded-lg shadow-lg">
                      <p className="text-sm font-semibold text-gray-900">{label}</p>
                      <p className="text-sm text-purple-600">Total Hire Charges: ₹{(payload.find(p => p.dataKey === 'totalHireCharges')?.value/100000 || 0).toFixed(1)}L</p>
                      <p className="text-sm text-green-600">Avg Efficiency: {(payload.find(p => p.dataKey === 'avgEfficiency')?.value || 0).toFixed(1)}%</p>
                      <p className="text-sm text-gray-600">Equipment Count: {payload[0]?.payload?.equipmentCount || 0}</p>
                    </div>
                  );
                }}
              />
              <Legend />
              <Bar yAxisId="left" dataKey="totalHireCharges" fill="#8b5cf6" name="Total Hire Charges (₹L)" />
              <Bar yAxisId="right" dataKey="avgEfficiency" fill="#10b981" name="Avg Efficiency (%)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {viewTab === 'equipment' && (
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Equipment Details
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Hire Charges
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Production
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Efficiency
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Cost per Unit
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredData.map((equipment, index) => (
                  <tr key={index} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-indigo-100 rounded-lg flex items-center justify-center">
                          <Factory className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-900">{equipment.name}</div>
                          <div className="text-xs text-gray-500">{equipment.type} • {equipment.project}</div>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="text-sm font-semibold text-gray-900">₹{(equipment.hireCharges / 100000).toFixed(1)}L</div>
                      <div className="text-xs text-gray-500">per month</div>
                    </td>

                    <td className="px-6 py-4 text-center">
                      <div className="text-sm font-semibold text-gray-900">{equipment.production.toLocaleString()}</div>
                      <div className="text-xs text-gray-500">{equipment.productionUnit}</div>
                    </td>

                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center">
                        <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                          <div 
                            className="bg-purple-600 h-2 rounded-full" 
                            style={{ width: `${equipment.efficiency}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-semibold text-gray-900">{equipment.efficiency}%</span>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="text-sm font-semibold text-gray-900">₹{equipment.costPerUnit}</div>
                      <div className="text-xs text-gray-500">per {equipment.productionUnit.toLowerCase()}</div>
                    </td>

                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(equipment.status)}`}>
                        {getStatusIcon(equipment.status)}
                        <span className="ml-1">{equipment.status}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {viewTab === 'project' && (
        <div className="grid grid-cols-1 gap-6">
          {projectWiseData.map((project, index) => (
            <div key={index} className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                    <span className="text-lg text-white">🏗️</span>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">{project.project}</h3>
                    <p className="text-sm text-gray-600">{project.equipmentCount} equipment units</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-purple-50 rounded-lg p-4 border border-purple-100">
                  <p className="text-xs font-medium text-purple-600 mb-2">Total Hire Charges</p>
                  <p className="text-2xl font-bold text-purple-900">₹{(project.totalHireCharges / 10000000).toFixed(1)}Cr</p>
                </div>

                <div className="bg-green-50 rounded-lg p-4 border border-green-100">
                  <p className="text-xs font-medium text-green-600 mb-2">Average Efficiency</p>
                  <p className="text-2xl font-bold text-green-900">{project.avgEfficiency.toFixed(1)}%</p>
                </div>

                <div className="bg-blue-50 rounded-lg p-4 border border-blue-100">
                  <p className="text-xs font-medium text-blue-600 mb-2">Cost per Equipment</p>
                  <p className="text-2xl font-bold text-blue-900">₹{(project.costPerUnit / 100000).toFixed(1)}L</p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100">
                <button className="text-sm text-purple-600 hover:text-purple-800 font-medium">View Details</button>
                <button className="text-sm text-gray-600 hover:text-gray-800 font-medium">Export Report</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HireChargesVsProd;
