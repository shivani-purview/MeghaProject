import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DollarSign, BarChart3, Download } from 'lucide-react';

// Dummy data for hire charges
const dummyHireCharges = [
  { equipmentId: 'EQ001', equipmentName: 'Excavator PC200', group: 'Excavators', project: 'Polavaram Project', bu: 'Irrigation BU', vertical: 'Water Management', charges: 150000, production: 5000, vendor: 'Hyderabad Heavy Equip Co.' },
  { equipmentId: 'EQ002', equipmentName: 'Bulldozer D155', group: 'Bulldozers', project: 'Zojila Road Tunnel', bu: 'Transport BU', vertical: 'Transportation', charges: 120000, production: 4000, vendor: 'InfraLease Solutions' },
  { equipmentId: 'EQ003', equipmentName: 'Tower Crane TC5013', group: 'Cranes', project: 'Samruddhi Mahamarg', bu: 'Roads BU', vertical: 'Transportation', charges: 200000, production: 6000, vendor: 'CraneRent India Ltd' },
  { equipmentId: 'EQ004', equipmentName: 'Drilling Rig HH300', group: 'Drilling Rigs', project: 'Tuticorin Thermal Power Plant', bu: 'Power BU', vertical: 'Power', charges: 250000, production: 7000, vendor: 'Drillmec India Pvt Ltd' },
  { equipmentId: 'EQ005', equipmentName: 'Centrifugal Pump 100HP', group: 'Pumps', project: 'Gayatri Pumphouse Kaleshwaram', bu: 'Irrigation BU', vertical: 'Water Management', charges: 80000, production: 3000, vendor: 'PumpTech Solutions' },
  // Add more data as needed...
];

// Aggregated group data
const groupData = [
  { group: 'Excavators', charges: 330000, production: 10500 },
  { group: 'Bulldozers', charges: 250000, production: 8200 },
  { group: 'Cranes', charges: 450000, production: 13000 },
  { group: 'Drilling Rigs', charges: 550000, production: 15200 },
  { group: 'Pumps', charges: 175000, production: 5700 },
];

const HireChargesReports = () => {
  const [viewTab, setViewTab] = useState('equipment'); // equipment | group | project | bu | vertical
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('charges');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [recordsPerPage, setRecordsPerPage] = useState(10);

  const totals = useMemo(() => {
    return {
      totalCharges: dummyHireCharges.reduce((sum, item) => sum + item.charges, 0),
      totalProduction: dummyHireCharges.reduce((sum, item) => sum + item.production, 0),
    };
  }, []);

  const filteredData = useMemo(() => {
    let data = [...dummyHireCharges];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      data = data.filter(item => 
        item.equipmentName.toLowerCase().includes(q) || 
        item.equipmentId.toLowerCase().includes(q) ||
        item.project.toLowerCase().includes(q)
      );
    }
    data.sort((a, b) => {
      if (sortBy === 'charges') {
        return sortOrder === 'desc' ? b.charges - a.charges : a.charges - b.charges;
      }
      // Add more sort options if needed
      return 0;
    });
    return data;
  }, [searchQuery, sortBy, sortOrder]);

  const pagedData = useMemo(() => {
    const start = (page - 1) * recordsPerPage;
    return filteredData.slice(start, start + recordsPerPage);
  }, [filteredData, page, recordsPerPage]);

  const totalPages = Math.ceil(filteredData.length / recordsPerPage);

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-6 flex items-center">
        <DollarSign className="mr-2" /> Hire Charges Reports
      </h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="p-4 bg-blue-100 rounded">
          <p className="text-sm">Total Hire Charges</p>
          <p className="text-2xl font-bold">₹{totals.totalCharges.toLocaleString()}</p>
        </div>
        <div className="p-4 bg-green-100 rounded">
          <p className="text-sm">Total Production</p>
          <p className="text-2xl font-bold">{totals.totalProduction.toLocaleString()} units</p>
        </div>
      </div>

      {/* Chart */}
      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-4 flex items-center">
          <BarChart3 className="mr-2" /> Hire Charges by Group
        </h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={groupData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="group" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="charges" fill="#8884d8" name="Charges (₹)" />
            <Bar dataKey="production" fill="#82ca9d" name="Production (units)" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap gap-4 mb-4">
        <select value={viewTab} onChange={(e) => setViewTab(e.target.value)} className="p-2 border rounded">
          <option value="equipment">Equipment Wise</option>
          <option value="group">Group Wise</option>
          <option value="project">Project Wise</option>
        </select>
        <input 
          type="text" 
          placeholder="Search..." 
          value={searchQuery} 
          onChange={(e) => setSearchQuery(e.target.value)} 
          className="p-2 border rounded flex-1"
        />
        <button className="p-2 bg-blue-500 text-white rounded flex items-center">
          <Download className="mr-2" /> Export
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2 text-left">Equipment ID</th>
              <th className="p-2 text-left">Name</th>
              <th className="p-2 text-left">Group</th>
              <th className="p-2 text-left">Project</th>
              <th className="p-2 text-right">Charges (₹)</th>
              <th className="p-2 text-right">Production</th>
              <th className="p-2 text-left">Vendor</th>
            </tr>
          </thead>
          <tbody>
            {pagedData.map((item) => (
              <tr key={item.equipmentId} className="border-t">
                <td className="p-2">{item.equipmentId}</td>
                <td className="p-2">{item.equipmentName}</td>
                <td className="p-2">{item.group}</td>
                <td className="p-2">{item.project}</td>
                <td className="p-2 text-right">{item.charges.toLocaleString()}</td>
                <td className="p-2 text-right">{item.production.toLocaleString()}</td>
                <td className="p-2">{item.vendor}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-between mt-4">
        <button 
          onClick={() => setPage(p => Math.max(1, p - 1))} 
          disabled={page === 1}
          className="p-2 bg-gray-200 rounded disabled:opacity-50"
        >
          Previous
        </button>
        <span>Page {page} of {totalPages}</span>
        <button 
          onClick={() => setPage(p => Math.min(totalPages, p + 1))} 
          disabled={page === totalPages}
          className="p-2 bg-gray-200 rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default HireChargesReports;