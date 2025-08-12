import React, { useState } from 'react';
import { 
  TrendingUp, TrendingDown, BarChart3, PieChart, RefreshCw, 
  DollarSign, Activity, Clock, Truck, Eye 
} from 'lucide-react';

const UtilHireVsOwn = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [selectedEquipmentType, setSelectedEquipmentType] = useState('all');

  const comparisonData = {
    summary: {
      ownEquipment: { count: 121, utilization: 88.7, availability: 93.2, cost: 2450000 },
      hireEquipment: { count: 30, utilization: 85.3, availability: 91.8, cost: 1890000 },
      utilizationDifference: 3.4,
      availabilityDifference: 1.4,
      costDifference: 560000
    },
    equipmentComparison: [
      {
        type: 'Excavators',
        own: { count: 19, utilization: 90.2, availability: 94.1, avgCost: 45000, efficiency: 13.2 },
        hire: { count: 15, utilization: 87.8, availability: 92.5, avgCost: 52000, efficiency: 12.5 },
        utilizationVariance: 2.4,
        costVariance: -7000,
        recommendation: 'Own equipment performing better'
      },
      {
        type: 'Tippers/Dumpers',
        own: { count: 32, utilization: 89.5, availability: 96.2, avgCost: 28000, efficiency: 4.2 },
        hire: { count: 20, utilization: 86.1, availability: 94.8, avgCost: 32000, efficiency: 3.8 },
        utilizationVariance: 3.4,
        costVariance: -4000,
        recommendation: 'Own equipment more cost-effective'
      },
      {
        type: 'Loaders',
        own: { count: 18, utilization: 85.7, availability: 96.4, avgCost: 35000, efficiency: 5.8 },
        hire: { count: 10, utilization: 83.2, availability: 95.1, avgCost: 38000, efficiency: 5.5 },
        utilizationVariance: 2.5,
        costVariance: -3000,
        recommendation: 'Marginal difference, monitor closely'
      },
      {
        type: 'Cranes',
        own: { count: 14, utilization: 78.3, availability: 95.5, avgCost: 65000, efficiency: 15.2 },
        hire: { count: 8, utilization: 81.5, availability: 93.8, avgCost: 68000, efficiency: 15.8 },
        utilizationVariance: -3.2,
        costVariance: -3000,
        recommendation: 'Hire equipment showing better utilization'
      }
    ],
    trends: {
      monthly: [
        { month: 'Jan', ownUtilization: 87.2, hireUtilization: 84.5 },
        { month: 'Feb', ownUtilization: 85.8, hireUtilization: 82.1 },
        { month: 'Mar', ownUtilization: 89.5, hireUtilization: 86.8 },
        { month: 'Apr', ownUtilization: 88.1, hireUtilization: 85.2 },
        { month: 'May', ownUtilization: 90.3, hireUtilization: 87.6 },
        { month: 'Jun', ownUtilization: 89.7, hireUtilization: 86.9 },
        { month: 'Jul', ownUtilization: 91.2, hireUtilization: 88.3 }
      ]
    }
  };

  const getVarianceColor = (variance) => {
    if (variance > 0) return 'text-green-600';
    if (variance < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getVarianceIcon = (variance) => {
    if (variance > 0) return <TrendingUp className="w-4 h-4" />;
    if (variance < 0) return <TrendingDown className="w-4 h-4" />;
    return <div className="w-4 h-4" />;
  };

  const ComparisonChart = () => {
    const data = comparisonData.trends.monthly;
    const maxValue = Math.max(...data.map(d => Math.max(d.ownUtilization, d.hireUtilization)));

    return (
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900">Utilization Trends - Own vs Hire</h3>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-green-500 rounded"></div>
              <span className="text-sm text-gray-600">Own Equipment</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-purple-500 rounded"></div>
              <span className="text-sm text-gray-600">Hire Equipment</span>
            </div>
          </div>
        </div>

        <div className="h-80">
          <div className="flex items-end justify-between h-full space-x-2">
            {data.map((item, index) => (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div className="w-full flex justify-center space-x-1 mb-2" style={{ height: '280px' }}>
                  <div className="flex flex-col justify-end space-y-1">
                    <div
                      className="bg-green-500 rounded-t w-8 flex items-end justify-center"
                      style={{ height: `${(item.ownUtilization / maxValue) * 260}px`, minHeight: '20px' }}
                    >
                      <span className="text-xs text-white font-medium mb-1">
                        {item.ownUtilization.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col justify-end space-y-1">
                    <div
                      className="bg-purple-500 rounded-t w-8 flex items-end justify-center"
                      style={{ height: `${(item.hireUtilization / maxValue) * 260}px`, minHeight: '20px' }}
                    >
                      <span className="text-xs text-white font-medium mb-1">
                        {item.hireUtilization.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </div>
                <span className="text-xs font-medium text-gray-600">{item.month}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Hire vs Own Equipment Comparison</h1>
          <p className="text-gray-600">Performance and cost analysis between owned and hired equipment</p>
        </div>
        <div className="flex items-center space-x-4">
          <select 
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
          >
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
          </select>
          <button className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700">
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Summary Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Own Equipment Count</p>
              <p className="text-2xl font-bold text-green-600">{comparisonData.summary.ownEquipment.count}</p>
              <p className="text-sm text-gray-600">{comparisonData.summary.ownEquipment.utilization}% utilization</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Truck className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Hire Equipment Count</p>
              <p className="text-2xl font-bold text-purple-600">{comparisonData.summary.hireEquipment.count}</p>
              <p className="text-sm text-gray-600">{comparisonData.summary.hireEquipment.utilization}% utilization</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Truck className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Utilization Difference</p>
              <div className="flex items-center space-x-2">
                <p className={`text-2xl font-bold ${getVarianceColor(comparisonData.summary.utilizationDifference)}`}>
                  {Math.abs(comparisonData.summary.utilizationDifference)}%
                </p>
                {getVarianceIcon(comparisonData.summary.utilizationDifference)}
              </div>
              <p className="text-sm text-gray-600">Own vs Hire</p>
            </div>
            <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
              <Activity className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Cost Difference</p>
              <p className={`text-2xl font-bold ${getVarianceColor(comparisonData.summary.costDifference)}`}>
                ₹{(comparisonData.summary.costDifference / 100000).toFixed(1)}L
              </p>
              <p className="text-sm text-gray-600">Own vs Hire</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Utilization Trends Chart */}
      <ComparisonChart />

      {/* Equipment Type Comparison */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Equipment Type Comparison</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Equipment Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Own Equipment</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Hire Equipment</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Utilization Variance</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cost Variance</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Recommendation</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {comparisonData.equipmentComparison.map((equipment, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{equipment.type}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm">
                      <div className="font-medium text-green-600">{equipment.own.count} units</div>
                      <div className="text-gray-600">{equipment.own.utilization}% util</div>
                      <div className="text-gray-500">₹{equipment.own.avgCost.toLocaleString()}/mo</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm">
                      <div className="font-medium text-purple-600">{equipment.hire.count} units</div>
                      <div className="text-gray-600">{equipment.hire.utilization}% util</div>
                      <div className="text-gray-500">₹{equipment.hire.avgCost.toLocaleString()}/mo</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`flex items-center space-x-1 ${getVarianceColor(equipment.utilizationVariance)}`}>
                      {getVarianceIcon(equipment.utilizationVariance)}
                      <span className="text-sm font-medium">
                        {Math.abs(equipment.utilizationVariance).toFixed(1)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className={`flex items-center space-x-1 ${getVarianceColor(equipment.costVariance)}`}>
                      {getVarianceIcon(equipment.costVariance)}
                      <span className="text-sm font-medium">
                        ₹{Math.abs(equipment.costVariance).toLocaleString()}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 max-w-xs">{equipment.recommendation}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Performance Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Summary</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div>
                <h4 className="font-medium text-green-800">Own Equipment Advantages</h4>
                <p className="text-sm text-green-600">Higher utilization, better availability</p>
              </div>
              <div className="text-green-600">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
              <div>
                <h4 className="font-medium text-purple-800">Hire Equipment Benefits</h4>
                <p className="text-sm text-purple-600">Flexibility, reduced maintenance</p>
              </div>
              <div className="text-purple-600">
                <BarChart3 className="w-6 h-6" />
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
              <div>
                <h4 className="font-medium text-orange-800">Overall Recommendation</h4>
                <p className="text-sm text-orange-600">Maintain 60:40 Own to Hire ratio</p>
              </div>
              <div className="text-orange-600">
                <PieChart className="w-6 h-6" />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Cost Analysis</h3>
          <div className="space-y-4">
            <div className="p-3 bg-gray-50 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Own Equipment Cost</span>
                <span className="text-lg font-bold text-green-600">
                  ₹{(comparisonData.summary.ownEquipment.cost / 100000).toFixed(1)}L
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-500 h-2 rounded-full" style={{ width: '57%' }}></div>
              </div>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Hire Equipment Cost</span>
                <span className="text-lg font-bold text-purple-600">
                  ₹{(comparisonData.summary.hireEquipment.cost / 100000).toFixed(1)}L
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-purple-500 h-2 rounded-full" style={{ width: '43%' }}></div>
              </div>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-blue-700">Total Monthly Cost</span>
                <span className="text-xl font-bold text-blue-600">
                  ₹{((comparisonData.summary.ownEquipment.cost + comparisonData.summary.hireEquipment.cost) / 100000).toFixed(1)}L
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UtilHireVsOwn;