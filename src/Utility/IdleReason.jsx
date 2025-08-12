import React, { useState } from 'react';
import { 
  AlertTriangle, Clock, Wrench, Users, MapPin, Eye, 
  RefreshCw, Filter, PieChart, BarChart3 , Phone
} from 'lucide-react';

const IdleReason = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('today');
  const [selectedProject, setSelectedProject] = useState('all');

  const idleAnalysisData = {
    summary: {
      totalIdleEquipment: 13,
      totalIdleHours: 142,
      avgIdleTime: 10.9,
      idlePercentage: 7.3
    },
    idleReasons: [
      { 
        reason: "No Work Front", 
        count: 8, 
        percentage: 61.5, 
        hours: 87.4,
        equipment: ["EXC-003", "TIP-015", "LDR-008", "CRN-012", "EXC-018", "TIP-032", "LDR-021", "EXC-019"],
        impact: "High",
        color: "bg-red-500"
      },
      { 
        reason: "Operator Not Available", 
        count: 3, 
        percentage: 23.1, 
        hours: 32.8,
        equipment: ["CRN-012", "EXC-018", "TIP-045"],
        impact: "Medium",
        color: "bg-yellow-500"
      },
      { 
        reason: "Breakdown/Maintenance", 
        count: 2, 
        percentage: 15.4, 
        hours: 21.8,
        equipment: ["TIP-032", "LDR-021"],
        impact: "High",
        color: "bg-red-500"
      }
    ],
    equipmentDetails: [
      {
        equipmentId: "EXC-003",
        equipmentNumber: "KA05MN7891",
        type: "Excavator",
        category: "Own",
        project: "Polavaram Dam",
        location: "Parking Area - Base Camp",
        idleReason: "No Work Front",
        idleHours: 6.4,
        idleSince: "2025-07-29 11:30:00",
        operator: "Ramesh Kumar",
        operatorPhone: "+91-9876543218",
        lastWorked: "2025-07-29 11:15:00",
        estimatedResume: "2025-07-30 08:00:00",
        remarks: "Waiting for site preparation completion"
      },
      {
        equipmentId: "TIP-015",
        equipmentNumber: "AP28CD5432",
        type: "Tipper",
        category: "Own",
        project: "Amaravati Capital City",
        location: "Material Yard",
        idleReason: "No Work Front",
        idleHours: 4.2,
        idleSince: "2025-07-29 13:45:00",
        operator: "Sunil Reddy",
        operatorPhone: "+91-9876543219",
        lastWorked: "2025-07-29 13:30:00",
        estimatedResume: "2025-07-29 18:00:00",
        remarks: "Material loading completed, awaiting next assignment"
      },
      {
        equipmentId: "CRN-012",
        equipmentNumber: "TG11XY9876",
        type: "Crane",
        category: "Hire",
        project: "Hyderabad Metro Phase-III",
        location: "Site A - Staging Area",
        idleReason: "Operator Not Available",
        idleHours: 12.5,
        idleSince: "2025-07-29 06:00:00",
        operator: "Not Assigned",
        operatorPhone: "-",
        lastWorked: "2025-07-28 18:00:00",
        estimatedResume: "2025-07-29 20:00:00",
        remarks: "Licensed crane operator on medical leave"
      }
    ]
  };

  const getReasonIcon = (reason) => {
    switch (reason.toLowerCase()) {
      case 'no work front': return <MapPin className="w-5 h-5" />;
      case 'operator not available': return <Users className="w-5 h-5" />;
      case 'breakdown/maintenance': return <Wrench className="w-5 h-5" />;
      default: return <AlertTriangle className="w-5 h-5" />;
    }
  };

  const getImpactColor = (impact) => {
    switch (impact.toLowerCase()) {
      case 'high': return 'text-red-600 bg-red-100 border-red-200';
      case 'medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-100 border-green-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Idle Equipment Analysis</h1>
          <p className="text-gray-600">Analysis of idle equipment with reasons and impact assessment</p>
        </div>
        <div className="flex items-center space-x-4">
          <select 
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>
          <button className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700">
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Idle Equipment</p>
              <p className="text-2xl font-bold text-gray-900">{idleAnalysisData.summary.totalIdleEquipment}</p>
              <p className="text-sm text-red-600">{idleAnalysisData.summary.idlePercentage}% of fleet</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Idle Hours</p>
              <p className="text-2xl font-bold text-gray-900">{idleAnalysisData.summary.totalIdleHours}</p>
              <p className="text-sm text-gray-600">hrs today</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Idle Time</p>
              <p className="text-2xl font-bold text-gray-900">{idleAnalysisData.summary.avgIdleTime}</p>
              <p className="text-sm text-gray-600">hrs per equipment</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Most Common</p>
              <p className="text-xl font-bold text-gray-900">No Work Front</p>
              <p className="text-sm text-red-600">61.5% of cases</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <MapPin className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Idle Reasons Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Reasons Breakdown */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Idle Reasons Breakdown</h3>
          <div className="space-y-4">
            {idleAnalysisData.idleReasons.map((reason, index) => (
              <div key={index} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-white rounded-lg">
                      {getReasonIcon(reason.reason)}
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{reason.reason}</h4>
                      <p className="text-sm text-gray-600">{reason.count} equipment • {reason.hours} hours</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getImpactColor(reason.impact)}`}>
                      {reason.impact} Impact
                    </span>
                    <p className="text-sm font-medium text-gray-900 mt-1">{reason.percentage}%</p>
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                  <div 
                    className={`h-3 rounded-full ${reason.color}`}
                    style={{ width: `${reason.percentage}%` }}
                  ></div>
                </div>
                <div className="text-xs text-gray-600">
                  Equipment: {reason.equipment.slice(0, 3).join(', ')}
                  {reason.equipment.length > 3 && ` +${reason.equipment.length - 3} more`}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Visual Chart */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Idle Distribution</h3>
          <div className="flex items-center justify-center h-64">
            <div className="relative w-48 h-48">
              {/* Simple pie chart representation */}
              <div className="w-full h-full rounded-full bg-gradient-to-r from-red-400 via-yellow-400 to-red-500 relative">
                <div className="absolute inset-4 bg-white rounded-full flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-gray-900">{idleAnalysisData.summary.totalIdleEquipment}</div>
                    <div className="text-sm text-gray-600">Idle Units</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-2 mt-4">
            {idleAnalysisData.idleReasons.map((reason, index) => (
              <div key={index} className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded ${reason.color}`}></div>
                  <span className="text-gray-700">{reason.reason}</span>
                </div>
                <span className="font-medium text-gray-900">{reason.percentage}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Detailed Equipment List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Detailed Idle Equipment List</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Equipment</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Idle Reason</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Idle Duration</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Operator</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Expected Resume</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {idleAnalysisData.equipmentDetails.map((equipment) => (
                <tr key={equipment.equipmentId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{equipment.equipmentNumber}</div>
                      <div className="text-sm text-gray-500">{equipment.type} - {equipment.category}</div>
                      <div className="text-xs text-gray-400">{equipment.project}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{equipment.location}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      {getReasonIcon(equipment.idleReason)}
                      <span className="text-sm font-medium text-gray-900">{equipment.idleReason}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-red-600">{equipment.idleHours} hours</div>
                      <div className="text-xs text-gray-500">Since: {equipment.idleSince.split(' ')[1]}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm text-gray-900">{equipment.operator}</div>
                      {equipment.operatorPhone !== '-' && (
                        <div className="text-xs text-gray-500">{equipment.operatorPhone}</div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{equipment.estimatedResume.split(' ')[1]}</div>
                    <div className="text-xs text-gray-500">{equipment.estimatedResume.split(' ')[0]}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button className="text-orange-600 hover:text-orange-900 mr-3">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="text-blue-600 hover:text-blue-900 mr-3">
                      <MapPin className="w-4 h-4" />
                    </button>
                    {equipment.operatorPhone !== '-' && (
                      <button className="text-green-600 hover:text-green-900">
                        <Phone className="w-4 h-4" />
                      </button>
                    )}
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

export default IdleReason;