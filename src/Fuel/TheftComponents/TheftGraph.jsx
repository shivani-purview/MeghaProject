// src/components/TheftComponents/TheftGraph.jsx
import React, { useState, useEffect } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import { X, Loader, BarChart3, Calendar, MapPin, Fuel, TrendingDown } from 'lucide-react';
import { getFuelTheft, getTheftLogs, getFuelChart, createTheftLog, updateTheftLog, getFuelTheftByVehicleType, exportFuelTheftData } from '../../Api/FuelApi';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

// Register the chart components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const TheftGraph = ({ vehicleData, onClose, isOpen }) => {
  const [loading, setLoading] = useState(false);
  const [chartData, setChartData] = useState(null);
  const [error, setError] = useState('');
  const [selectedDatasets, setSelectedDatasets] = useState({
    distance: true,
    fuelLevel: true,
    ignitionStatus: true,
    allLines: true
  });

  // Format date for display
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  // Fetch chart data when modal opens
  useEffect(() => {
    if (isOpen && vehicleData?.vehicleNumber) {
      fetchChartData();
    }
  }, [isOpen, vehicleData]);

  const fetchChartData = async () => {
    setLoading(true);
    setError('');
    
    try {
      // Calculate date range (7 days around theft date or last 7 days)
      const theftDate = vehicleData.theftDate ? new Date(vehicleData.theftDate) : new Date();
      const fromDate = new Date(theftDate);
      fromDate.setDate(fromDate.getDate() - 3); // 3 days before theft
      const toDate = new Date(theftDate);
      toDate.setDate(toDate.getDate() + 3); // 3 days after theft
      
      // Format dates for service (service will further normalize if needed)
      const formatDateForService = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };

      console.log('🔥 Fetching fuel chart for vehicle:', vehicleData.vehicleNumber);

      const response = await getFuelChart(
        vehicleData.vehicleNumber, // If your backend expects "vehicleName", this is fine. If it expects "vehicleNumber" change the payload key in the service method.
        formatDateForService(fromDate),
        formatDateForService(toDate)
      );

      // Accept both array or normalized { data: [...] }
      const series = Array.isArray(response) ? response : (response?.data ?? []);
      if (Array.isArray(series)) {
        const processedData = processApiResponse(series);
        setChartData(processedData);
      } else {
        console.warn('Unexpected API response format, using dummy data');
        generateDummyData();
      }
    } catch (err) {
      console.error('Error fetching fuel chart:', err);
      setError('Failed to load fuel chart data. Showing sample data.');
      generateDummyData(); // Show dummy data on error
    } finally {
      setLoading(false);
    }
  };

  // Process real API response
  const processApiResponse = (apiData) => {
    const labels = [];
    const distanceData = [];
    const fuelLevelData = [];
    const ignitionData = [];

    apiData.forEach((item, index) => {
      // Format timestamp for display
      const timestamp = item.timestamp || item.time || item.dateTime;
      if (timestamp) {
        const date = new Date(timestamp);
        const timeLabel = date.toLocaleString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          day: '2-digit',
          month: '2-digit'
        });
        labels.push(timeLabel);
      } else {
        labels.push(`${index}:00`);
      }

      // Extract data points
      distanceData.push(parseFloat(item.distance || item.odometer || 0));
      fuelLevelData.push(parseFloat(item.fuelLevel || item.fuel || 0));
      ignitionData.push(item.ignitionStatus || item.ignition || 0);
    });

    return {
      labels,
      datasets: [
        {
          label: 'Distance, km',
          data: distanceData,
          borderColor: '#3B82F6',
          backgroundColor: 'transparent',
          fill: false,
          yAxisID: 'y1',
          tension: 0.1,
          pointRadius: 2,
          pointHoverRadius: 4,
        },
        {
          label: 'Fuel Level, liters',
          data: fuelLevelData,
          borderColor: '#EF4444',
          backgroundColor: 'transparent',
          fill: false,
          yAxisID: 'y2',
          tension: 0.1,
          pointRadius: 2,
          pointHoverRadius: 4,
        }
      ],
      barData: ignitionData,
      stats: {
        maxDistance: Math.max(...distanceData),
        currentFuelLevel: fuelLevelData[fuelLevelData.length - 1] || 0,
        theftAmount: vehicleData.fuelTheft || 0
      }
    };
  };

  // Generate dummy data (fallback)
  const generateDummyData = () => {
    const sampleData = {
      labels: [
        '06:00 08-04',
        '12:00 08-04',
        '18:00 08-04',
        '21:32:21', // Theft point
        '00:00 08-05',
        '06:00 08-05',
        '12:00 08-05'
      ],
      datasets: [
        {
          label: 'Distance, km',
          data: [0, 50, 120, 150, 180, 220, 234.24],
          borderColor: '#3B82F6',
          backgroundColor: 'transparent',
          fill: false,
          yAxisID: 'y1',
          tension: 0.1,
          pointRadius: 2,
          pointHoverRadius: 4,
        },
        {
          label: 'Fuel Level, liters',
          data: [245.06, 240, 220, 190, 195, 180, 160], // Drop at theft point
          borderColor: '#EF4444',
          backgroundColor: 'transparent',
          fill: false,
          yAxisID: 'y2',
          tension: 0.1,
          pointRadius: 2,
          pointHoverRadius: 4,
        }
      ],
      barData: [0, 1, 1, 1, 1, 0, 1], // Ignition status
      stats: {
        maxDistance: 234.24,
        currentFuelLevel: 245.06,
        theftAmount: vehicleData?.fuelTheft || 50
      }
    };
    
    setChartData(sampleData);
  };

  const handleDatasetToggle = (datasetKey) => {
    if (datasetKey === 'allLines') {
      const newState = !selectedDatasets.allLines;
      setSelectedDatasets({
        distance: newState,
        fuelLevel: newState,
        ignitionStatus: newState,
        allLines: newState
      });
    } else {
      setSelectedDatasets(prev => {
        const newState = { ...prev, [datasetKey]: !prev[datasetKey] };
        newState.allLines = newState.distance && newState.fuelLevel && newState.ignitionStatus;
        return newState;
      });
    }
  };

  const getFilteredDatasets = () => {
    if (!chartData) return [];
    const datasets = [];
    if (selectedDatasets.distance) datasets.push(chartData.datasets[0]);
    if (selectedDatasets.fuelLevel) datasets.push(chartData.datasets[1]);
    return datasets;
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.2)',
        borderWidth: 1,
        callbacks: {
          label: function(context) {
            let label = context.dataset.label || '';
            if (label) label += ': ';
            label += context.parsed.y;
            if (context.dataset.label === 'Distance, km') label += ' km';
            else if (context.dataset.label === 'Fuel Level, liters') label += ' L';
            return label;
          }
        }
      },
    },
    interaction: { mode: 'nearest', axis: 'x', intersect: false },
    scales: {
      x: {
        type: 'category',
        grid: { color: 'rgba(0, 0, 0, 0.1)', drawOnChartArea: true },
        ticks: { font: { size: 10 } }
      },
      y1: {
        type: 'linear',
        position: 'left',
        min: 0,
        max: 300,
        grid: { color: 'rgba(0, 0, 0, 0.1)' },
        ticks: { stepSize: 50, font: { size: 10 }, color: '#666' }
      },
      y2: {
        type: 'linear',
        position: 'right',
        min: 0,
        max: 300,
        grid: { drawOnChartArea: false },
        ticks: { stepSize: 50, font: { size: 10 }, color: '#666' }
      },
    },
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { enabled: false } },
    scales: {
      x: { display: false },
      y: { display: false, min: 0, max: 1 }
    },
    elements: {
      bar: {
        backgroundColor: (context) => context.parsed.y === 1 ? '#10B981' : 'transparent',
        borderWidth: 0
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-7xl h-[85vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-blue-600 text-white rounded-t-lg">
          <div className="flex items-center space-x-3">
            <BarChart3 className="w-6 h-6" />
            <div>
              <h2 className="text-lg font-semibold">Fuel Chart (Ignition Status)</h2>
              <p className="text-sm text-blue-100">
                Vehicle: {vehicleData?.vehicleNumber} | Category: {vehicleData?.vehicleCategory}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-blue-700 rounded transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Vehicle Info Bar */}
        <div className="p-4 bg-gray-50 border-b">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <Calendar className="w-4 h-4 text-blue-500" />
              <div>
                <p className="text-xs text-gray-500">Theft Date</p>
                <p className="font-medium">{formatDate(vehicleData?.theftDate)}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4 text-red-500" />
              <div>
                <p className="text-xs text-gray-500">Location</p>
                <p className="font-medium truncate">{vehicleData?.location}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Fuel className="w-4 h-4 text-orange-500" />
              <div>
                <p className="text-xs text-gray-500">Fuel Theft</p>
                <p className="font-medium text-red-600">{vehicleData?.fuelTheft}L</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <TrendingDown className="w-4 h-4 text-purple-500" />
              <div>
                <p className="text-xs text-gray-500">Vehicle Type</p>
                <p className="font-medium">{vehicleData?.vehicleType}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Sidebar - Legend */}
          <div className="w-64 bg-gray-50 border-r border-gray-200 p-4">
            <div className="space-y-3">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="allLines"
                  checked={selectedDatasets.allLines}
                  onChange={() => handleDatasetToggle('allLines')}
                  className="mr-2"
                />
                <label htmlFor="allLines" className="text-sm font-medium">All lines</label>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="distance"
                  checked={selectedDatasets.distance}
                  onChange={() => handleDatasetToggle('distance')}
                  className="mr-2"
                />
                <div className="flex items-center">
                  <div className="w-4 h-0.5 bg-blue-500 mr-2"></div>
                  <label htmlFor="distance" className="text-sm">Distance, km</label>
                </div>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="fuelLevel"
                  checked={selectedDatasets.fuelLevel}
                  onChange={() => handleDatasetToggle('fuelLevel')}
                  className="mr-2"
                />
                <div className="flex items-center">
                  <div className="w-4 h-0.5 bg-red-500 mr-2"></div>
                  <label htmlFor="fuelLevel" className="text-sm">Fuel Level, liters</label>
                </div>
              </div>
              
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="ignitionStatus"
                  checked={selectedDatasets.ignitionStatus}
                  onChange={() => handleDatasetToggle('ignitionStatus')}
                  className="mr-2"
                />
                <div className="flex items-center">
                  <div className="w-4 h-3 bg-green-500 mr-2"></div>
                  <label htmlFor="ignitionStatus" className="text-sm">Ignition Status, On/Off</label>
                </div>
              </div>
            </div>
            
            {/* Vehicle Stats */}
            <div className="mt-6 pt-4 border-t border-gray-300">
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span>Distance:</span>
                  <span className="font-medium">{chartData?.stats?.maxDistance || 0} km</span>
                </div>
                <div className="flex justify-between">
                  <span>Fuel Level:</span>
                  <span className="font-medium">{chartData?.stats?.currentFuelLevel || 0} liters</span>
                </div>
                <div className="flex justify-between">
                  <span>Theft Amount:</span>
                  <span className="font-medium text-red-600">{chartData?.stats?.theftAmount || 0}L</span>
                </div>
                <div className="flex justify-between">
                  <span>Vehicle:</span>
                  <span className="font-medium">{vehicleData?.vehicleNumber}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Chart Area */}
          <div className="flex-1 relative">
            {loading ? (
              <div className="h-full flex items-center justify-center">
                <div className="text-center">
                  <Loader className="w-8 h-8 animate-spin text-blue-500 mx-auto mb-4" />
                  <p className="text-gray-600">Loading fuel chart data...</p>
                </div>
              </div>
            ) : error ? (
              <div className="h-full flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <X className="w-8 h-8 text-red-500" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Data</h3>
                  <p className="text-gray-600 mb-4">{error}</p>
                  <button
                    onClick={fetchChartData}
                    className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                  >
                    Retry
                  </button>
                </div>
              </div>
            ) : chartData ? (
              <div className="h-full relative">
                {/* Main Chart Container */}
                <div className="absolute inset-0">
                  <Line 
                    data={{
                      labels: chartData.labels,
                      datasets: getFilteredDatasets()
                    }} 
                    options={chartOptions} 
                  />
                </div>
                
                {/* Ignition Status Bars Overlay */}
                {selectedDatasets.ignitionStatus && (
                  <div className="absolute bottom-0 left-0 right-0 h-full pointer-events-none">
                    <Bar
                      data={{
                        labels: chartData.labels,
                        datasets: [{
                          data: chartData.barData,
                          backgroundColor: (context) => {
                            return context.parsed.y === 1 ? 'rgba(16, 185, 129, 0.3)' : 'transparent';
                          },
                          borderColor: 'transparent',
                          barPercentage: 0.1,
                          categoryPercentage: 1.0,
                        }]
                      }}
                      options={barOptions}
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center">
                <p className="text-gray-500">No chart data available</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TheftGraph;