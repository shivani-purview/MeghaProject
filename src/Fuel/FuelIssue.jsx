import React, { useState } from 'react';
import { Fuel, MapPin, User, Clock, TrendingUp, Download, Eye } from 'lucide-react';

const FuelIssue = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('7days');
  const [selectedSource, setSelectedSource] = useState('all');

  // Dummy data for fuel issues
  const fuelIssueData = {
    totalIssued: 2242,
    consumerBunk: 1456,
    retailBunk: 786,
    recentIssues: [
      {
        id: "EQ001",
        equipment: "Excavator CAT-320",
        amount: 150,
        time: "14:30",
        date: "29-07-2025",
        location: "Site A - Block 3",
        receiver: "Ravi Kumar",
        issuer: "Fuel Station Operator",
        source: "Consumer Bunk"
      },
      {
        id: "EQ045",
        equipment: "Loader JCB-3DX",
        amount: 80,
        time: "09:15",
        date: "29-07-2025",
        location: "Site B - Block 1",
        receiver: "Suresh Babu",
        issuer: "Mobile Tanker",
        source: "Retail Bunk"
      },
      {
        id: "EQ023",
        equipment: "Tipper TATA-1618",
        amount: 120,
        time: "16:45",
        date: "28-07-2025",
        location: "Site C - Main Gate",
        receiver: "Prakash Reddy",
        issuer: "Fuel Station Operator",
        source: "Consumer Bunk"
      },
      {
        id: "EQ067",
        equipment: "Crane TATA-407",
        amount: 95,
        time: "11:20",
        date: "28-07-2025",
        location: "Site A - Block 5",
        receiver: "Mahesh Kumar",
        issuer: "Mobile Tanker",
        source: "Retail Bunk"
      }
    ]
  };

  const sourceData = [
    { name: "Consumer Bunk", value: 1456, color: "bg-blue-500", percentage: 65 },
    { name: "Retail Bunk", value: 786, color: "bg-orange-500", percentage: 35 }
  ];

  const getSourceIcon = (source) => {
    return source === "Consumer Bunk" ? "🏢" : "⛽";
  };

  const getStatusColor = (amount) => {
    if (amount > 140) return "text-green-600 bg-green-50";
    if (amount > 90) return "text-yellow-600 bg-yellow-50";
    return "text-red-600 bg-red-50";
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Fuel Issue</h2>
            <p className="text-sm text-gray-500">Track fuel distribution and issuance</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <select 
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="7days">Past 7 days</option>
            <option value="30days">Past 30 days</option>
            <option value="90days">Past 90 days</option>
          </select>
          <button className="flex items-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
            <Download className="w-4 h-4" />
            <span className="text-sm font-medium">Export PDF</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-600 mb-1">Total Fuel Issued</p>
              <p className="text-3xl font-bold text-blue-900">{fuelIssueData.totalIssued.toLocaleString()}L</p>
              <p className="text-xs text-blue-600 mt-1">+12% from last week</p>
            </div>
            <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
              <Fuel className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg p-6 border border-green-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-600 mb-1">Consumer Bunk</p>
              <p className="text-3xl font-bold text-green-900">{fuelIssueData.consumerBunk.toLocaleString()}L</p>
              <p className="text-xs text-green-600 mt-1">65% of total issues</p>
            </div>
            <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white text-lg">
              🏢
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-lg p-6 border border-orange-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-600 mb-1">Retail Bunk</p>
              <p className="text-3xl font-bold text-orange-900">{fuelIssueData.retailBunk.toLocaleString()}L</p>
              <p className="text-xs text-orange-600 mt-1">35% of total issues</p>
            </div>
            <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center text-white text-lg">
              ⛽
            </div>
          </div>
        </div>
      </div>

      {/* Source Distribution */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Fuel Issue by Source</h3>
        <div className="space-y-4">
          {sourceData.map((source, index) => (
            <div key={index} className="flex items-center space-x-4">
              <div className="flex items-center space-x-3 w-48">
                <span className="text-lg">{getSourceIcon(source.name)}</span>
                <span className="text-sm font-medium text-gray-700">{source.name}</span>
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm text-gray-600">{source.value.toLocaleString()}L</span>
                  <span className="text-sm font-medium text-gray-900">{source.percentage}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`${source.color} h-2 rounded-full transition-all duration-300`}
                    style={{ width: `${source.percentage}%` }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Issues Table */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Recent Fuel Issues</h3>
          <div className="flex items-center space-x-2">
            <select 
              value={selectedSource}
              onChange={(e) => setSelectedSource(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Sources</option>
              <option value="consumer">Consumer Bunk</option>
              <option value="retail">Retail Bunk</option>
            </select>
            <button className="flex items-center space-x-1 px-3 py-1 text-blue-600 hover:text-blue-800 text-sm">
              <Eye className="w-4 h-4" />
              <span>See All</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border border-gray-200 rounded-lg">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Equipment</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Time & Date</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Receiver</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Source</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {fuelIssueData.recentIssues.map((issue, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-xs font-medium text-blue-600">{issue.id}</span>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm font-medium text-gray-900">{issue.equipment}</p>
                        <p className="text-xs text-gray-500">{issue.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(issue.amount)}`}>
                      {issue.amount}L
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-1 text-sm text-gray-900">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span>{issue.time}</span>
                    </div>
                    <p className="text-xs text-gray-500">{issue.date}</p>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-1 text-sm text-gray-900">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span className="truncate max-w-32">{issue.location}</span>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-1 text-sm text-gray-900">
                      <User className="w-4 h-4 text-gray-400" />
                      <span>{issue.receiver}</span>
                    </div>
                    <p className="text-xs text-gray-500">{issue.issuer}</p>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">{getSourceIcon(issue.source)}</span>
                      <span className="text-sm text-gray-900">{issue.source}</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default FuelIssue;