import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts';
import { Download, Eye, ChevronDown, Filter, BarChart3, PieChart as PieChartIcon } from 'lucide-react';

const HireVsOwned = () => {
  // State management
  const [selectedUnit, setSelectedUnit] = useState('Lt/hrs');
  const [activeTab, setActiveTab] = useState('both');
  const [selectedEquipmentGroup, setSelectedEquipmentGroup] = useState('all');
  const [selectedProject, setSelectedProject] = useState('all');
  const [drillDownData, setDrillDownData] = useState(null);
  const [drillDownType, setDrillDownType] = useState('');
  const [chartType, setChartType] = useState('bar');

  // Updated master data - removed Buses, Sedans, SUVs, and Generators
  const masterData = [
    {
      name: 'Tippers',
      category: 'Heavy Equipment',
      owned: 25,
      hired: 45,
      project: 'Highway Construction',
      movingType: 'moving',
      subCategories: {
        owned: [
          { name: '10T Tippers', value: 15, unit: 'KM/Lt' },
          { name: '15T Tippers', value: 10, unit: 'KM/Lt' }
        ],
        hired: [
          { name: '10T Tippers', value: 25, unit: 'KM/Lt' },
          { name: '15T Tippers', value: 20, unit: 'KM/Lt' }
        ]
      }
    },
    {
      name: 'Trucks',
      category: 'Heavy Equipment',
      owned: 35,
      hired: 75,
      project: 'Metro Rail',
      movingType: 'moving',
      subCategories: {
        owned: [
          { name: 'Light Trucks', value: 20, unit: 'KM/Lt' },
          { name: 'Heavy Trucks', value: 15, unit: 'KM/Lt' }
        ],
        hired: [
          { name: 'Light Trucks', value: 45, unit: 'KM/Lt' },
          { name: 'Heavy Trucks', value: 30, unit: 'KM/Lt' }
        ]
      }
    },
    {
      name: 'Cranes',
      category: 'Heavy Equipment',
      owned: 25,
      hired: 50,
      project: 'Bridge Construction',
      movingType: 'non-moving',
      subCategories: {
        owned: [
          { name: 'Mobile Cranes', value: 15, unit: 'Lt/hrs' },
          { name: 'Tower Cranes', value: 10, unit: 'Lt/hrs' }
        ],
        hired: [
          { name: 'Mobile Cranes', value: 30, unit: 'Lt/hrs' },
          { name: 'Tower Cranes', value: 20, unit: 'Lt/hrs' }
        ]
      }
    },
    {
      name: 'Excavators',
      category: 'Heavy Equipment',
      owned: 30,
      hired: 60,
      project: 'Mining Operations',
      movingType: 'non-moving',
      subCategories: {
        owned: [
          { name: 'Mini Excavators', value: 12, unit: 'Lt/hrs' },
          { name: 'Large Excavators', value: 18, unit: 'Lt/hrs' }
        ],
        hired: [
          { name: 'Mini Excavators', value: 25, unit: 'Lt/hrs' },
          { name: 'Large Excavators', value: 35, unit: 'Lt/hrs' }
        ]
      }
    }
  ];

  // Filter options
  const equipmentGroups = ['all', ...new Set(masterData.map(item => item.category))];
  const projects = ['all', ...new Set(masterData.map(item => item.project))];

  // Filtered data based on selections
  const filteredData = useMemo(() => {
    return masterData.filter(item => {
      return (
        (selectedEquipmentGroup === 'all' || item.category === selectedEquipmentGroup) &&
        (selectedProject === 'all' || item.project === selectedProject)
      );
    });
  }, [selectedEquipmentGroup, selectedProject]);

  // Chart data based on active tab
  const chartData = useMemo(() => {
    return filteredData.map(item => {
      const unit = selectedUnit === 'Lt/hrs' && item.movingType === 'moving' ? 'KM/Lt' : 
                   selectedUnit === 'KM/Lt' && item.movingType === 'non-moving' ? 'Lt/hrs' : selectedUnit;
      
      return {
        ...item,
        total: item.owned + item.hired,
        displayUnit: unit,
        owned: activeTab === 'hired' ? 0 : item.owned,
        hired: activeTab === 'owned' ? 0 : item.hired
      };
    });
  }, [filteredData, activeTab, selectedUnit]);

  // Handle bar click - shows only the clicked type
  const handleBarClick = (data, type) => {
    if (type === 'owned') {
      setActiveTab('owned');
    } else if (type === 'hired') {
      setActiveTab('hired');
    }
    
    if (data?.subCategories) {
      setDrillDownData(data.subCategories[type]);
      setDrillDownType(`${data.name} - ${type.charAt(0).toUpperCase() + type.slice(1)}`);
    }
  };

  // Colors for charts
  const COLORS = {
    owned: '#FCD34D',
    hired: '#F97316',
    pie: ['#3B82F6', '#EF4444', '#059669', '#F59E0B', '#8B5CF6', '#EC4899', '#14B8A6', '#F97316']
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const data = payload[0]?.payload;
      return (
        <div className="bg-white p-4 rounded-lg shadow-xl border border-gray-200">
          <p className="font-semibold text-gray-900 mb-2">{label}</p>
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center space-x-2 mb-1">
              <div 
                className="w-3 h-3 rounded-full" 
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-sm text-gray-600 capitalize">{entry.dataKey}:</span>
              <span className="text-sm font-medium text-gray-900">
                {entry.value} {data?.displayUnit}
              </span>
            </div>
          ))}
          <div className="border-t border-gray-200 mt-2 pt-2">
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-500">Project:</span>
              <span className="text-xs font-medium text-gray-900">{data?.project}</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  // Summary calculations
  const totalOwned = chartData.reduce((sum, item) => sum + item.owned, 0);
  const totalHired = chartData.reduce((sum, item) => sum + item.hired, 0);

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 mb-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6 space-y-4 lg:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-1">
            Fuel Consumption: Hired vs Owned Equipment
          </h2>
          <p className="text-sm text-gray-500">
            Real-time monitoring and comparison across projects
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-3">
          {/* Chart Type Toggle */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setChartType('bar')}
              className={`flex items-center px-3 py-1 rounded-md text-sm transition-colors ${
                chartType === 'bar' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600'
              }`}
            >
              <BarChart3 className="w-4 h-4 mr-1" />
              Bar
            </button>
            <button
              onClick={() => setChartType('pie')}
              className={`flex items-center px-3 py-1 rounded-md text-sm transition-colors ${
                chartType === 'pie' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600'
              }`}
            >
              <PieChartIcon className="w-4 h-4 mr-1" />
              Pie
            </button>
          </div>

          {/* Unit Selector - Updated */}
          <div className="relative">
            <select 
              value={selectedUnit}
              onChange={(e) => setSelectedUnit(e.target.value)}
              className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 text-sm font-medium text-gray-700 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Lt/hrs">Lt/hrs</option>
              <option value="KM/Lt">KM/Lt</option>
            </select>
            <ChevronDown className="absolute right-2 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
          </div>

          {/* Export Button */}
          <button className="flex items-center space-x-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-colors">
            <Download className="w-4 h-4" />
            <span className="text-sm font-medium">Export</span>
          </button>
        </div>
      </div>

      {/* Filters - Removed BU and Vertical */}
      {/* <div className="grid grid-cols-2 gap-4 mb-6 p-4 bg-gray-50 rounded-lg">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Equipment Group</label>
          <select
            value={selectedEquipmentGroup}
            onChange={(e) => setSelectedEquipmentGroup(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {equipmentGroups.map(group => (
              <option key={group} value={group}>
                {group === 'all' ? 'All Equipment' : group}
              </option>
            ))}
          </select>
        </div>
        
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">Project</label>
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {projects.map(project => (
              <option key={project} value={project}>
                {project === 'all' ? 'All Projects' : project}
              </option>
            ))}
          </select>
        </div>
      </div> */}

      {/* Tabs - Removed icons and minimal space */}
      <div className="inline-flex space-x-1 mb-6 bg-gray-100 rounded-lg p-1">
        {[
          { key: 'both', label: 'Both' },
          { key: 'owned', label: 'Owned' },
          { key: 'hired', label: 'Hired' }
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.key
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Main Chart - Enhanced with shadow and authentic styling */}
        <div className="lg:col-span-2">
          <div className="h-96 bg-gradient-to-br from-gray-50 to-white rounded-lg p-4 shadow-lg border border-gray-100">
            {chartType === 'bar' ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={chartData} 
                  margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                  barCategoryGap={20}
                >
                  <defs>
                    <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
                      <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#000" floodOpacity="0.2"/>
                    </filter>
                    <linearGradient id="ownedGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#FEF3C7" />
                      <stop offset="100%" stopColor="#FCD34D" />
                    </linearGradient>
                    <linearGradient id="hiredGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#FED7AA" />
                      <stop offset="100%" stopColor="#F97316" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" opacity={0.6} />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#4B5563', fontWeight: 500 }}
                    angle={-45}
                    textAnchor="end"
                    height={80}
                  />
                  <YAxis 
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 12, fill: '#4B5563', fontWeight: 500 }}
                    tickFormatter={(value) => `${value}L`}
                  />
                  <Legend 
                    wrapperStyle={{
                      paddingTop: '20px',
                      fontSize: '14px',
                      fontWeight: '500'
                    }}
                  />
                  {activeTab !== 'hired' && (
                    <Bar 
                      dataKey="owned" 
                      name="Owned Equipment"
                      fill="url(#ownedGradient)"
                      radius={[6, 6, 0, 0]}
                      onClick={(data) => handleBarClick(data, 'owned')}
                      cursor="pointer"
                      filter="url(#shadow)"
                      stroke="#D97706"
                      strokeWidth={1}
                    />
                  )}
                  {activeTab !== 'owned' && (
                    <Bar 
                      dataKey="hired" 
                      name="Hired Equipment"
                      fill="url(#hiredGradient)"
                      radius={[6, 6, 0, 0]}
                      onClick={(data) => handleBarClick(data, 'hired')}
                      cursor="pointer"
                      filter="url(#shadow)"
                      stroke="#C2410C"
                      strokeWidth={1}
                    />
                  )}
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    outerRadius={120}
                    dataKey="total"
                    nameKey="name"
                    label={({ name, value }) => `${name}: ${value}L`}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS.pie[index % COLORS.pie.length]} />
                    ))}
                  </Pie>
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Drill-down Chart - Removed placeholder text */}
        <div className="bg-gradient-to-br from-gray-50 to-white rounded-lg p-4 shadow-lg border border-gray-100">
          <h3 className="font-semibold text-gray-900 mb-4">
            {drillDownType || 'Equipment Breakdown'}
          </h3>
          {drillDownData ? (
            <div className="space-y-3">
              {drillDownData.map((item, index) => (
                <div key={index} className="bg-white p-3 rounded-lg border shadow-sm">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">{item.name}</span>
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded">
                      {item.unit}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 shadow-inner">
                    <div 
                      className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full shadow-sm"
                      style={{ width: `${(item.value / Math.max(...drillDownData.map(d => d.value))) * 100}%` }}
                    />
                  </div>
                  <div className="text-right mt-1">
                    <span className="text-sm font-semibold">{item.value}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center text-gray-500 py-12">
              <BarChart3 className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">Select equipment type</p>
            </div>
          )}
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 gap-6 mb-6 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg shadow-sm">
        <div className="text-center">
          <div className="text-3xl font-bold text-yellow-600 mb-1">{totalOwned}</div>
          <div className="text-sm text-gray-600">Total Owned Consumption</div>
        </div>
        
        <div className="text-center">
          <div className="text-3xl font-bold text-orange-600 mb-1">{totalHired}</div>
          <div className="text-sm text-gray-600">Total Hired Consumption</div>
        </div>
      </div>

      {/* Equipment Details Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h3 className="text-lg font-semibold text-gray-900">Equipment Details</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-left py-3 px-4 font-semibold text-gray-700">Equipment</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">Category</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">Project</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">Owned</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">Hired</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">Total</th>
                <th className="text-center py-3 px-4 font-semibold text-gray-700">Unit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {chartData.map((item, index) => (
                <tr key={index} className="hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-4 font-medium text-gray-900">{item.name}</td>
                  <td className="text-center py-3 px-4 text-gray-600">{item.category}</td>
                  <td className="text-center py-3 px-4 text-gray-600 text-xs">{item.project}</td>
                  <td className="text-center py-3 px-4 text-yellow-600 font-semibold">{item.owned}</td>
                  <td className="text-center py-3 px-4 text-orange-600 font-semibold">{item.hired}</td>
                  <td className="text-center py-3 px-4 text-gray-900 font-semibold">{item.total}</td>
                  <td className="text-center py-3 px-4 text-gray-500 text-xs">{item.displayUnit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default HireVsOwned;