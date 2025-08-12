import React, { useState } from 'react';
import { 
  FileText, Download, Calendar, Filter, Search, Eye, BarChart3,
  TrendingUp, Clock, Truck, AlertTriangle, RefreshCw, Send, Mail, Plus
} from 'lucide-react';

const Reports = () => {
  const [selectedReportType, setSelectedReportType] = useState('utilization');
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedFormat, setSelectedFormat] = useState('pdf');
  const [selectedProjects, setSelectedProjects] = useState([]);

  const reportData = {
    availableReports: [
      {
        id: 'utilization',
        name: 'Equipment Utilization Report',
        description: 'Comprehensive utilization analysis with trends and comparisons',
        frequency: 'Daily/Weekly/Monthly',
        lastGenerated: '2025-07-29 08:30:00',
        size: '2.4 MB',
        icon: <BarChart3 className="w-5 h-5" />
      },
      {
        id: 'availability',
        name: 'Equipment Availability Report',
        description: 'Equipment availability metrics and downtime analysis',
        frequency: 'Daily/Weekly/Monthly',
        lastGenerated: '2025-07-29 08:15:00',
        size: '1.8 MB',
        icon: <Clock className="w-5 h-5" />
      },
      {
        id: 'hire-vs-own',
        name: 'Hire vs Own Comparison',
        description: 'Cost and performance analysis between hired and owned equipment',
        frequency: 'Monthly/Quarterly',
        lastGenerated: '2025-07-28 18:45:00',
        size: '3.2 MB',
        icon: <TrendingUp className="w-5 h-5" />
      },
      {
        id: 'idle-analysis',
        name: 'Idle Equipment Analysis',
        description: 'Detailed analysis of idle equipment with reasons and recommendations',
        frequency: 'Daily/Weekly',
        lastGenerated: '2025-07-29 07:00:00',
        size: '1.6 MB',
        icon: <AlertTriangle className="w-5 h-5" />
      },
      {
        id: 'surplus-report',
        name: 'Surplus Equipment Report',
        description: 'Surplus equipment inventory with deployment opportunities',
        frequency: 'Weekly/Monthly',
        lastGenerated: '2025-07-29 06:30:00',
        size: '2.1 MB',
        icon: <Truck className="w-5 h-5" />
      },
      {
        id: 'daily-logs',
        name: 'Daily Operation Logs',
        description: 'Comprehensive daily equipment operation logs and performance metrics',
        frequency: 'Daily',
        lastGenerated: '2025-07-29 23:59:00',
        size: '4.5 MB',
        icon: <FileText className="w-5 h-5" />
      }
    ],
    recentReports: [
      {
        id: 1,
        name: 'Equipment Utilization - July 2025',
        type: 'Utilization Report',
        generatedOn: '2025-07-29 08:30:00',
        generatedBy: 'System Auto',
        size: '2.4 MB',
        format: 'PDF',
        status: 'Ready',
        downloads: 45
      },
      {
        id: 2,
        name: 'Hire vs Own Analysis - Q2 2025',
        type: 'Comparison Report',
        generatedOn: '2025-07-28 18:45:00',
        generatedBy: 'Rajesh Kumar',
        size: '3.2 MB',
        format: 'Excel',
        status: 'Ready',
        downloads: 23
      },
      {
        id: 3,
        name: 'Daily Operations Log - 29-07-2025',
        type: 'Daily Logs',
        generatedOn: '2025-07-29 23:59:00',
        generatedBy: 'System Auto',
        size: '4.5 MB',
        format: 'PDF',
        status: 'Ready',
        downloads: 78
      },
      {
        id: 4,
        name: 'Idle Equipment Analysis - Week 30',
        type: 'Idle Analysis',
        generatedOn: '2025-07-29 07:00:00',
        generatedBy: 'Priya Sharma',
        size: '1.6 MB',
        format: 'PDF',
        status: 'Processing',
        downloads: 0
      }
    ],
    scheduledReports: [
      {
        id: 1,
        name: 'Daily Utilization Summary',
        frequency: 'Daily at 6:00 AM',
        recipients: ['operations@meghaconstructions.com', 'pm@meghaconstructions.com'],
        format: 'PDF',
        status: 'Active',
        nextRun: '2025-07-30 06:00:00'
      },
      {
        id: 2,
        name: 'Weekly Performance Report',
        frequency: 'Weekly on Monday',
        recipients: ['management@meghaconstructions.com'],
        format: 'Excel',
        status: 'Active',
        nextRun: '2025-08-05 08:00:00'
      },
      {
        id: 3,
        name: 'Monthly Cost Analysis',
        frequency: 'Monthly - 1st',
        recipients: ['finance@meghaconstructions.com', 'ceo@meghaconstructions.com'],
        format: 'PDF',
        status: 'Active',
        nextRun: '2025-08-01 09:00:00'
      }
    ]
  };

  const projects = [
    'Hyderabad Metro Phase-III',
    'Kaleshwaram Irrigation',
    'Polavaram Dam',
    'Amaravati Capital City',
    'Vijayawada Ring Road'
  ];

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'ready': return 'text-green-600 bg-green-100 border-green-200';
      case 'processing': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'failed': return 'text-red-600 bg-red-100 border-red-200';
      case 'active': return 'text-blue-600 bg-blue-100 border-blue-200';
      case 'inactive': return 'text-gray-600 bg-gray-100 border-gray-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const handleGenerateReport = () => {
    // Handle report generation logic
    console.log('Generating report:', {
      type: selectedReportType,
      period: selectedPeriod,
      format: selectedFormat,
      projects: selectedProjects
    });
  };

  const ReportGenerator = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Generate New Report</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Report Type</label>
          <select
            value={selectedReportType}
            onChange={(e) => setSelectedReportType(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          >
            {reportData.availableReports.map((report) => (
              <option key={report.id} value={report.id}>{report.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Period</label>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
            <option value="custom">Custom Range</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Format</label>
          <select
            value={selectedFormat}
            onChange={(e) => setSelectedFormat(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          >
            <option value="pdf">PDF</option>
            <option value="excel">Excel</option>
            <option value="csv">CSV</option>
          </select>
        </div>

        <div className="flex items-end">
          <button
            onClick={handleGenerateReport}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
          >
            <FileText className="w-4 h-4" />
            <span>Generate</span>
          </button>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Select Projects (Optional)</label>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2">
          {projects.map((project) => (
            <label key={project} className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={selectedProjects.includes(project)}
                onChange={(e) => {
                  if (e.target.checked) {
                    setSelectedProjects([...selectedProjects, project]);
                  } else {
                    setSelectedProjects(selectedProjects.filter(p => p !== project));
                  }
                }}
                className="text-orange-600 focus:ring-orange-500 border-gray-300 rounded"
              />
              <span className="text-sm text-gray-700">{project}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Equipment Reports</h1>
          <p className="text-gray-600">Generate, schedule, and manage equipment utilization reports</p>
        </div>
        <div className="flex items-center space-x-4">
          <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            <Send className="w-4 h-4" />
            <span>Schedule Report</span>
          </button>
          <button className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700">
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Report Generator */}
      <ReportGenerator />

      {/* Available Report Types */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Report Types</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reportData.availableReports.map((report) => (
            <div key={report.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start space-x-3">
                <div className="p-2 bg-orange-100 rounded-lg text-orange-600">
                  {report.icon}
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900 mb-1">{report.name}</h4>
                  <p className="text-sm text-gray-600 mb-2">{report.description}</p>
                  <div className="text-xs text-gray-500 space-y-1">
                    <div>Frequency: {report.frequency}</div>
                    <div>Last Generated: {report.lastGenerated}</div>
                    <div>Size: {report.size}</div>
                  </div>
                </div>
              </div>
              <button className="w-full mt-3 px-3 py-2 bg-gray-50 text-gray-700 rounded hover:bg-gray-100 text-sm font-medium">
                Quick Generate
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Reports */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Reports</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Report Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Generated</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Generated By</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Size & Format</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Downloads</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {reportData.recentReports.map((report) => (
                <tr key={report.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{report.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{report.type}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{report.generatedOn.split(' ')[0]}</div>
                    <div className="text-xs text-gray-500">{report.generatedOn.split(' ')[1]}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{report.generatedBy}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{report.size}</div>
                    <div className="text-xs text-gray-500">{report.format}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(report.status)}`}>
                      {report.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{report.downloads}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button className="text-orange-600 hover:text-orange-900 mr-3">
                      <Eye className="w-4 h-4" />
                    </button>
                    <button className="text-blue-600 hover:text-blue-900 mr-3">
                      <Download className="w-4 h-4" />
                    </button>
                    <button className="text-green-600 hover:text-green-900">
                      <Mail className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Scheduled Reports */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Scheduled Reports</h3>
          <button className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
            <Plus className="w-4 h-4" />
            <span>Add Schedule</span>
          </button>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {reportData.scheduledReports.map((schedule) => (
            <div key={schedule.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">{schedule.name}</h4>
                <span className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(schedule.status)}`}>
                  {schedule.status}
                </span>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Frequency:</span>
                  <span className="font-medium">{schedule.frequency}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Format:</span>
                  <span className="font-medium">{schedule.format}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Next Run:</span>
                  <span className="font-medium">{schedule.nextRun}</span>
                </div>
              </div>
              
              <div className="mt-3 pt-3 border-t border-gray-200">
                <div className="text-xs text-gray-500 mb-2">Recipients:</div>
                <div className="flex flex-wrap gap-1">
                  {schedule.recipients.map((recipient, index) => (
                    <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                      {recipient.split('@')[0]}
                    </span>
                  ))}
                </div>
              </div>
              
              <div className="flex space-x-2 mt-3">
                <button className="flex-1 px-3 py-2 bg-gray-50 text-gray-700 rounded hover:bg-gray-100 text-sm font-medium">
                  Edit
                </button>
                <button className="flex-1 px-3 py-2 bg-red-50 text-red-600 rounded hover:bg-red-100 text-sm font-medium">
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Reports;