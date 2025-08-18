import React, { useState } from 'react';
import {
  FileText, Send, RefreshCw, BarChart3,
  AlertTriangle, Plus
} from 'lucide-react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
 
const Reports = () => {
  const [selectedReportType, setSelectedReportType] = useState('util vs avail report');
  const [selectedSubReport, setSelectedSubReport] = useState('equipment category report');
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedFormat, setSelectedFormat] = useState('pdf');
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
 
  const reportData = {
    availableReports: [
      {
        id: 'util vs avail report',
        name: 'Util vs Avail Report',
        icon: <BarChart3 className="w-5 h-5" />,
        subTypes: [
          { id: 'equipment category report', name: 'Equipment Category Report' },
          { id: 'equipment group report', name: 'Equipment Group Report' },
          { id: 'equipment wise report', name: 'Equipment Wise Report' }
        ]
      },
      {
        id: 'idle and surplus report',
        name: 'Idle and Surplus Report',
        icon: <AlertTriangle className="w-5 h-5" />
      },
      {
        id: 'daily logs report',
        name: 'Daily Logs Report',
        icon: <FileText className="w-5 h-5" />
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
    console.log('Generating report:', {
      type: selectedReportType,
      subType: selectedReportType === 'util vs avail report' ? selectedSubReport : undefined,
      period: selectedPeriod,
      startDate: selectedPeriod === 'custom' ? startDate : undefined,
      endDate: selectedPeriod === 'custom' ? endDate : undefined,
      format: selectedFormat,
    });
  };
 
  const ReportGenerator = () => (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Generate New Report</h3>
     
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="col-span-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Report Type</label>
            <select
              value={selectedReportType}
              onChange={(e) => {
                setSelectedReportType(e.target.value);
                if (e.target.value !== 'util vs avail report') {
                  setSelectedSubReport('');
                } else {
                  setSelectedSubReport('equipment category report');
                }
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
            >
              {reportData.availableReports.map((report) => (
                <option key={report.id} value={report.id}>{report.name}</option>
              ))}
            </select>
          </div>
 
          {selectedReportType === 'util vs avail report' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Report Details</label>
              <select
                value={selectedSubReport}
                onChange={(e) => setSelectedSubReport(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
              >
                {reportData.availableReports.find(r => r.id === 'util vs avail report')?.subTypes.map(subType => (
                  <option key={subType.id} value={subType.id}>{subType.name}</option>
                ))}
              </select>
            </div>
          )}
 
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Period</label>
            <select
              value={selectedPeriod}
              onChange={(e) => {
                setSelectedPeriod(e.target.value);
                setStartDate(null);
                setEndDate(null);
              }}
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
        </div>
      </div>
     
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
        {selectedPeriod === 'custom' && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
              <DatePicker
                selected={startDate}
                onChange={(date) => setStartDate(date)}
                selectsStart
                startDate={startDate}
                endDate={endDate}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                placeholderText="Select start date"
              />
            </div>
            {startDate && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
                <DatePicker
                  selected={endDate}
                  onChange={(date) => setEndDate(date)}
                  selectsEnd
                  startDate={startDate}
                  endDate={endDate}
                  minDate={startDate}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                  placeholderText="Select end date"
                />
              </div>
            )}
          </>
        )}
      </div>
 
      <div className="flex items-end mt-6">
        <button
          onClick={handleGenerateReport}
          className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
        >
          <FileText className="w-4 h-4" />
          <span>Generate</span>
        </button>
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
                  <p className="text-sm text-gray-600 mb-2">
                    {report.subTypes ? `Sub-reports: ${report.subTypes.map(st => st.name).join(', ')}` : 'No further details'}
                  </p>
                  <div className="text-xs text-gray-500 space-y-1">
                    <div>Frequency: Varies</div>
                    <div>Last Generated: Varies</div>
                    <div>Size: Varies</div>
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
 