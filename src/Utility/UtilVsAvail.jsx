// src/pages/UtilVsAvail.jsx
import React, { useState, useEffect, useMemo } from 'react';
import { RefreshCw, Search, Download } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend
} from 'recharts';
import { fetchUtilvsAvail } from '../Api/UtilityApi';

/* ---------------- Donut Chart for Overall Utilization ---------------- */
const DonutChart = ({ value, onSegmentClick }) => {
  const data = [
    { name: 'Utilized', value, fill: '#2563eb' },
    { name: 'Available', value: 100 - value, fill: '#e5e7eb' },
  ];
  return (
    <ResponsiveContainer width="100%" height={250}>
      <PieChart onClick={onSegmentClick}>
        <Pie
          data={data}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={80}
          outerRadius={120}
          paddingAngle={0}
          isAnimationActive
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={entry.fill} />
          ))}
        </Pie>
        <text x="50%" y="50%" textAnchor="middle" dominantBaseline="central"
          className="text-4xl font-bold fill-slate-800">
          {value.toFixed(1)}%
        </text>
        <text x="50%" y="65%" textAnchor="middle" dominantBaseline="central"
          className="text-sm font-medium fill-blue-600 cursor-pointer">
          Click to Drill Down
        </text>
      </PieChart>
    </ResponsiveContainer>
  );
};

/* ---------------- Custom Tooltip for Breakdown Bar Chart ---------------- */
const CustomBreakdownTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  const utilizedBar = payload.find(p => p.dataKey === 'utilized');
  const availableBar = payload.find(p => p.dataKey === 'available');
  return (
    <div className="p-4 bg-white border rounded-lg shadow-lg text-sm">
      <p className="font-bold text-gray-800">{label}</p>
      <p className="text-blue-600">{`Utilized: ${utilizedBar?.value}%`}</p>
      <p className="text-emerald-600">{`Available: ${availableBar?.value}%`}</p>
    </div>
  );
};

/* ---------------- Breakdown Bar Chart ---------------- */
const BreakdownBarChart = ({ data, onBarClick }) => {
  const [activeIndex, setActiveIndex] = useState(null);
  return (
    <>
      <p className="text-sm text-slate-500 mb-4">Click on a bar to drill down into the data.</p>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }} barCategoryGap="10%">
          <defs>
            <linearGradient id="utilizedGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1e40af" /><stop offset="100%" stopColor="#60a5fa" />
            </linearGradient>
            <linearGradient id="availableGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#047857" /><stop offset="100%" stopColor="#34d399" />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis domain={[0, 100]} label={{ value: 'Percentage (%)', angle: -90, position: 'insideLeft' }} />
          <Tooltip content={<CustomBreakdownTooltip />} />
          <Legend />
          <Bar dataKey="utilized" fill="url(#utilizedGradient)" name="Utilized" barSize={40}
            onClick={(d) => onBarClick(d.name)}>
            {data.map((_, idx) => (
              <Cell key={idx} cursor="pointer"
                opacity={activeIndex === idx ? 0.9 : 1}
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseLeave={() => setActiveIndex(null)} />
            ))}
          </Bar>
          <Bar dataKey="available" fill="url(#availableGradient)" name="Available" barSize={40}
            onClick={(d) => onBarClick(d.name)}>
            {data.map((_, idx) => (
              <Cell key={idx} cursor="pointer"
                opacity={activeIndex === idx ? 0.9 : 1}
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseLeave={() => setActiveIndex(null)} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </>
  );
};

/* ---------------- Custom Tooltip for Combined Equipment Bar Chart ---------------- */
const CustomCombinedTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  const hu = payload.find(p => p.dataKey === 'hiredUtilized');
  const ha = payload.find(p => p.dataKey === 'hiredAvailable');
  const ou = payload.find(p => p.dataKey === 'ownUtilized');
  const oa = payload.find(p => p.dataKey === 'ownAvailable');
  return (
    <div className="p-4 bg-white border rounded-lg shadow-lg text-sm">
      <p className="font-bold text-gray-800">{label}</p>
      <p className="text-blue-600">{`Hired Utilized: ${hu?.value}%`}</p>
      <p className="text-emerald-600">{`Hired Available: ${ha?.value}%`}</p>
      <p className="text-blue-800">{`Own Utilized: ${ou?.value}%`}</p>
      <p className="text-emerald-800">{`Own Available: ${oa?.value}%`}</p>
    </div>
  );
};

/* ---------------- Combined Equipment Bar Chart ---------------- */
const CombinedEquipmentBarChart = ({ data, onBarClick }) => (
  <>
    <p className="text-sm text-slate-500 mb-4">Click on a bar to see the details for that equipment group.</p>
    <ResponsiveContainer width="100%" height={400}>
      <BarChart 
        data={data} 
        margin={{ top: 20, right: 20, left: 40, bottom: 50 }} 
        barCategoryGap="15%" // Reduced gap to allow thicker bars
        barGap={4} // Smaller gap between hired and own stacks
        maxBarSize={120} // Much thicker bars
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
        <XAxis 
          dataKey="name" 
          angle={-45}
          textAnchor="end"
          height={70}
          interval={0}
          fontSize={10} // Smaller font size
          tick={{ fontSize: 10 }}
        />
        <YAxis 
          domain={[0, 100]} 
          label={{ value: 'Percentage (%)', angle: -90, position: 'insideLeft' }}
          fontSize={12}
        />
        <Tooltip content={<CustomCombinedTooltip />} />
        <Legend 
          verticalAlign="top" 
          height={30}
          iconType="rect"
          wrapperStyle={{ paddingBottom: '15px', fontSize: '12px' }}
        />
        <Bar 
          dataKey="hiredUtilized" 
          stackId="hired" 
          fill="#1e40af" 
          name="Hired Utilized"
          onClick={(d) => onBarClick(d.name)}
          stroke="#ffffff"
          strokeWidth={1}
        />
        <Bar 
          dataKey="hiredAvailable" 
          stackId="hired" 
          fill="#60a5fa" 
          name="Hired Available"
          onClick={(d) => onBarClick(d.name)}
          stroke="#ffffff"
          strokeWidth={1}
        />
        <Bar 
          dataKey="ownUtilized" 
          stackId="own" 
          fill="#065f46" 
          name="Own Utilized"
          onClick={(d) => onBarClick(d.name)}
          stroke="#ffffff"
          strokeWidth={1}
        />
        <Bar 
          dataKey="ownAvailable" 
          stackId="own" 
          fill="#34d399" 
          name="Own Available"
          onClick={(d) => onBarClick(d.name)}
          stroke="#ffffff"
          strokeWidth={1}
        />
      </BarChart>
    </ResponsiveContainer>
  </>
);
/* ---------------- Final Drilldown Bar Chart ---------------- */
const FinalDrilldownBarChart = ({ data }) => {
  const CustomFinalTooltip = ({ active, payload, label }) => {
    if (!active || !payload || !payload.length) return null;
    const item = data.find(i => `Item ${i.name.split(' ')[1]}` === label) || {};
    const val = payload[0]?.value;
    return (
      <div className="p-4 bg-white border rounded-lg shadow-lg text-sm">
        <p className="font-bold text-gray-800">{item.originalName || label}</p>
        <p className="text-blue-600">{`Overall Utilization: ${val?.toFixed(1)}%`}</p>
      </div>
    );
  };
  return (
    <ResponsiveContainer width="100%" height={400}>
      <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }} barCategoryGap="15%">
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis domain={[0, 100]} label={{ value: 'Overall Utilization (%)', angle: -90, position: 'insideLeft', dy: 100 }} />
        <Tooltip content={<CustomFinalTooltip />} />
        <Legend />
        <Bar dataKey="overallUtilized" fill="#2563eb" name="Overall Utilization" barSize={40} />
      </BarChart>
    </ResponsiveContainer>
  );
};

/* ---------------- Equipment Details Table ---------------- */
const EquipmentDetailsTable = ({ detailsData, allEquipmentGroups, onGroupFilterChange, equipmentGroup, onExport }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [unitFilter, setUnitFilter] = useState('hrs');

  const filtered = detailsData.filter(item => {
    return item.name.toLowerCase().includes(searchTerm.toLowerCase())
      && (categoryFilter === 'All' || item.category === categoryFilter);
  });

  const displayUnit = unitFilter === 'hrs' ? 'hrs' : 'km';
  const utilizedKey = unitFilter === 'hrs' ? 'utilizedHours' : 'utilizedKm';
  const totalKey = unitFilter === 'hrs' ? 'totalHours' : 'totalKm';

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 mt-8">
      <div className="flex items-center flex-wrap gap-4 mb-6">
        <div className="flex items-center flex-wrap gap-4">
          <Search className="w-4 h-4 text-slate-400" />
          <input type="text" placeholder="Search vehicles..." className="border rounded-full p-2"
            value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
          <select value={unitFilter} onChange={e => setUnitFilter(e.target.value)} className="border rounded-full p-2">
            <option value="hrs">Hours (hrs)</option>
            <option value="km">Kilometers (km)</option>
          </select>
          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="border rounded-full p-2">
            <option value="All">All</option>
            <option value="Hired">Hired</option>
            <option value="Own">Own</option>
          </select>
          <select value={equipmentGroup} onChange={e => onGroupFilterChange(e.target.value)} className="border rounded-full p-2">
            {allEquipmentGroups.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
        <button onClick={onExport} className="ml-auto flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg">
          <Download className="w-4 h-4" /><span>Export Report</span>
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200">
          <thead><tr>
            <th>#</th><th>Name</th><th>Type</th><th>Utilization</th><th>Availability</th><th>Category</th>
          </tr></thead>
          <tbody>
            {filtered.map((item, idx) => (
              <tr key={idx} className={idx % 2 ? 'bg-slate-50' : 'bg-white'}>
                <td className="px-6 py-4">{idx + 1}</td>
                <td className="px-6 py-4">{item.name}</td>
                <td className="px-6 py-4">{item.type}</td>
                <td className="px-6 py-4">
                  <span className="font-bold text-blue-600">{item.utilized}%</span>
                  <div className="text-xs text-slate-400">({item.count} vehicles)</div>
                  <div className="text-xs text-blue-400">{item[utilizedKey]} {displayUnit}</div>
                </td>
                <td className="px-6 py-4">
                  <span className="font-bold text-emerald-600">{item.available}%</span>
                  <div className="text-xs text-slate-400">({item.count} vehicles)</div>
                  <div className="text-xs text-emerald-400">{item[totalKey] - item[utilizedKey]} {displayUnit}</div>
                </td>
                <td className="px-6 py-4">{item.category}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ---------------- Main Component ---------------- */
const UtilVsAvail = () => {
  // State for API data
  const [remoteData, setRemoteData] = useState({
    summary: null,
    breakdownBarData: [],
    equipmentData: [],
    equipmentDetailsData: { hired: {}, own: {} },
  });

  // UI state
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [selectedUnit, setSelectedUnit] = useState('hour'); // still supported in UI, but % based
  const [drilldownLevel, setDrilldownLevel] = useState(1); // Start at level 1 to show the donut chart immediately
  const [selectedEquipmentGroup, setSelectedEquipmentGroup] = useState(null);
  const [finalDrilldownFilter, setFinalDrilldownFilter] = useState('top5');
  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState('');

  // Compute date range from selectedPeriod
  const dateRange = useMemo(() => {
    const to = new Date();
    const from = new Date(to);
    if (selectedPeriod === 'week') from.setDate(from.getDate() - 6);
    else if (selectedPeriod === 'month') from.setDate(from.getDate() - 29);
    else if (selectedPeriod === 'quarter') from.setDate(from.getDate() - 89);
    const toDate = to.toISOString().slice(0, 10);
    const fromDate = from.toISOString().slice(0, 10);
    return { fromDate, toDate };
  }, [selectedPeriod]);

  // Fetch function (no full page reload)
  const runFetch = async () => {
    setLoading(true);
    setErrMsg('');
    try {
      const data = await fetchUtilvsAvail({
        fromDate: dateRange.fromDate,
        toDate: dateRange.toDate,
        ownedOrHired: 'Both',
      });
      setRemoteData(data);
    } catch (e) {
      console.error('API fetch failed:', e);
      setErrMsg(e?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  // Fetch on mount and when the period changes
  useEffect(() => {
    runFetch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedPeriod]);

  // Data preparation with fallbacks
  const summary = remoteData.summary ?? {
    totalEquipment: 0, ownEquipment: 0, hireEquipment: 0,
    utilizationTimeData: { utilized: 0, available: 100 },
    utilizationKmData: { utilized: 0, available: 100 },
  };
  const breakdownBarData = remoteData.breakdownBarData?.length
    ? remoteData.breakdownBarData
    : [{ name: 'Own', utilized: 0, available: 100 }, { name: 'Hired', utilized: 0, available: 100 }];
  const equipmentData = remoteData.equipmentData ?? [];
  const equipmentDetailsData = remoteData.equipmentDetailsData ?? { hired: {}, own: {} };

  const unitData = selectedUnit === 'hour'
    ? summary.utilizationTimeData
    : summary.utilizationKmData;

  // These are already %; the math keeps it robust if zeros come through
  const total = unitData.utilized + unitData.available;
  const utilizedPercentage = total > 0 ? (unitData.utilized / total) * 100 : 0;

  // Drilldown handlers
  const handleDonutClick = () => setDrilldownLevel(2);
  const handleBarClick = () => setDrilldownLevel(3);
  const handleFinalBarClick = (group) => { setSelectedEquipmentGroup(group); setDrilldownLevel(4); };
  const handleBackClick = () => {
    if (drilldownLevel === 4) setSelectedEquipmentGroup(null);
    setDrilldownLevel(l => Math.max(1, l - 1));
  };
  const handleBreadcrumbClick = (level) => {
    if (level < drilldownLevel) {
      if (level < 4) setSelectedEquipmentGroup(null);
      setDrilldownLevel(level);
    }
  };

  const getFinalDrilldownData = () => {
    if (!selectedEquipmentGroup) return [];
    const hiredArr = (equipmentDetailsData.hired?.[selectedEquipmentGroup]) || [];
    const ownArr = (equipmentDetailsData.own?.[selectedEquipmentGroup]) || [];
    const map = new Map();

    hiredArr.forEach(item => {
      const base = item.name.replace(/^O_/, '');
      map.set(base, { originalName: item.name, hiredUtilized: item.utilized, ownUtilized: 0, overallUtilized: item.utilized });
    });

    ownArr.forEach(item => {
      const base = item.name.replace(/^O_/, '');
      if (map.has(base)) {
        const obj = map.get(base);
        obj.ownUtilized = item.utilized;
        obj.overallUtilized = (obj.hiredUtilized + item.utilized) / 2;
      } else {
        map.set(base, { originalName: item.name, hiredUtilized: 0, ownUtilized: item.utilized, overallUtilized: item.utilized });
      }
    });

    let arr = Array.from(map.values());
    arr.sort((a, b) => b.overallUtilized - a.overallUtilized);
    arr = finalDrilldownFilter === 'bottom5'
      ? arr.slice(-5).sort((a, b) => b.overallUtilized - a.overallUtilized)
      : arr.slice(0, 5);

    return arr.map((item, i) => ({ ...item, name: `Item ${i + 1}` }));
  };

  const finalDrilldownData = getFinalDrilldownData();

  const currentEquipmentDetailsData = selectedEquipmentGroup
    ? [
      ...(equipmentDetailsData.hired?.[selectedEquipmentGroup] || []).map(i => ({ ...i, category: 'Hired', type: selectedEquipmentGroup })),
      ...(equipmentDetailsData.own?.[selectedEquipmentGroup] || []).map(i => ({ ...i, category: 'Own', type: selectedEquipmentGroup })),
    ]
    : [];

  const allEquipmentGroups = Array.from(new Set([
    ...Object.keys(equipmentDetailsData.hired || {}),
    ...Object.keys(equipmentDetailsData.own || {}),
  ]));

  const unitText = selectedUnit === 'hour' ? 'Time' : 'Distance';

  const exportToCSV = (data) => {
    if (!data || data.length === 0) {
      alert("No data to export.");
      return;
    }

    const headers = ["#", "Name", "Type", "Utilization", "Availability", "Category"];
    const rows = data.map((item, index) => [
      index + 1,
      item.name,
      item.type,
      item.utilized,
      item.available,
      item.category
    ].join(','));

    const csvContent = [
      headers.join(','),
      ...rows
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "utilization_report.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="p-8 bg-slate-100 min-h-screen font-sans text-slate-800">
      <style>{`
        .animate-fadeIn { animation: fadeIn 0.3s ease-in-out; }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to  { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-extrabold text-slate-900">Utilization Dashboard</h1>
          <p className="text-slate-600 mt-1">Real-time utilization and performance metrics.</p>
        </div>
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          <select value={selectedPeriod} onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-4 py-2 border rounded-lg">
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
          </select>

          <select value={selectedUnit} onChange={(e) => setSelectedUnit(e.target.value)}
            className="px-4 py-2 border rounded-lg">
            <option value="hour">Hour (h)</option>
            <option value="km">Kilometer (km)</option>
          </select>

          <button onClick={runFetch}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg">
            <RefreshCw className="w-4 h-4" /><span>Refresh</span>
          </button>
        </div>
      </div>

      {errMsg && (
        <div className="mb-4 p-3 rounded-lg bg-red-50 text-red-700 border border-red-200">
          {errMsg}
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-blue-50 rounded-2xl shadow-xl p-6">
          <p className="text-lg font-medium text-blue-600">Vehicle Count</p>
          <p className="text-4xl font-bold text-blue-800 mt-1">{summary.totalEquipment}</p>
          <p className="text-sm text-blue-500">Total units in fleet</p>
          <div className="text-sm text-blue-500 mt-2">
            Own: <span className="font-bold">{summary.ownEquipment}</span> — Hired: <span className="font-bold">{summary.hireEquipment}</span>
          </div>
        </div>

        {/* Utilization (as percentage) */}
        <div className="bg-emerald-50 rounded-2xl shadow-xl p-6 text-left">
          <p className="text-lg font-medium text-emerald-600">Utilization</p>
          <p className="text-4xl font-bold text-emerald-800 mt-1">{utilizedPercentage.toFixed(1)}%</p>
          <p className="text-sm text-emerald-500">Out of: 100%</p>
        </div>
      </div>

      {/* Drilldown Section */}
      <div className="space-y-8">
        {drilldownLevel > 1 && (
          <div className="flex justify-between mb-4">
            <button onClick={handleBackClick} className="flex items-center space-x-2 bg-slate-200 p-2 rounded-full">
              <span>&larr;</span> <span>Back</span>
            </button>
            <nav className="text-sm text-slate-500">
              <span className="cursor-pointer" onClick={() => handleBreadcrumbClick(1)}>Overall</span>
              {drilldownLevel >= 2 && <> / <span onClick={() => handleBreadcrumbClick(2)} className="cursor-pointer">Breakdown</span></>}
              {drilldownLevel >= 3 && <> / <span onClick={() => handleBreadcrumbClick(3)} className="cursor-pointer">Equipment Group</span></>}
              {drilldownLevel >= 4 && <> / <span className="font-semibold">Detail</span></>}
            </nav>
          </div>
        )}

        {drilldownLevel === 1 && (
          <div className="bg-white rounded-2xl p-6 animate-fadeIn">
            <h2 className="text-2xl font-bold">Overall {unitText} Utilization</h2>
            <DonutChart value={utilizedPercentage} onSegmentClick={handleDonutClick} />
          </div>
        )}

        {drilldownLevel === 2 && (
          <div className="bg-white rounded-2xl p-6 animate-fadeIn">
            <h2 className="text-2xl font-bold">{unitText} Utilization Breakdown</h2>
            <BreakdownBarChart data={breakdownBarData} onBarClick={handleBarClick} />
          </div>
        )}

        {drilldownLevel === 3 && (
          <div className="bg-white rounded-2xl p-6 animate-fadeIn">
            <h2 className="text-2xl font-bold">Equipment Group Comparison</h2>
            <CombinedEquipmentBarChart data={equipmentData} onBarClick={handleFinalBarClick} />
          </div>
        )}

        {drilldownLevel === 4 && (
          <div className="bg-white rounded-2xl p-6 animate-fadeIn">
            <h2 className="text-2xl font-bold">Details: {selectedEquipmentGroup}</h2>
            <div className="flex gap-4 mb-4">
              <button onClick={() => setFinalDrilldownFilter('top5')}
                className={`px-4 py-2 rounded-full ${finalDrilldownFilter === 'top5' ? 'bg-blue-600 text-white' : 'bg-slate-200'}`}>
                Top 5
              </button>
              <button onClick={() => setFinalDrilldownFilter('bottom5')}
                className={`px-4 py-2 rounded-full ${finalDrilldownFilter === 'bottom5' ? 'bg-blue-600 text-white' : 'bg-slate-200'}`}>
                Bottom 5
              </button>
            </div>
            <FinalDrilldownBarChart data={finalDrilldownData} />
            <EquipmentDetailsTable
              detailsData={currentEquipmentDetailsData}
              allEquipmentGroups={allEquipmentGroups}
              onGroupFilterChange={setSelectedEquipmentGroup}
              equipmentGroup={selectedEquipmentGroup}
              onExport={() => exportToCSV(currentEquipmentDetailsData)}
            />
          </div>
        )}
      </div>

      {loading && (
        <div className="fixed bottom-4 right-4 px-4 py-2 rounded-lg bg-slate-900 text-white shadow-lg">
          Loading…
        </div>
      )}
    </div>
  );
};

export default UtilVsAvail;