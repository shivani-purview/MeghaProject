import apiService from '../Services/ApiService';

const toDDMMYYYY = (dateStr) => {
  if (!dateStr) return dateStr;
  if (typeof dateStr !== 'string') return dateStr;

  // if already DD/MM/YYYY
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) return dateStr;

  // if YYYY-MM-DD or YYYY-MM-DD HH:mm:ss — convert only the date part
  const m = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T].*)?$/);
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;

  // last try: Date.parse
  const d = new Date(dateStr);
  if (!isNaN(d)) {
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yy = d.getFullYear();
    return `${dd}/${mm}/${yy}`;
  }
  // unknown format — don't change it
  return dateStr;
};

// ---- Existing endpoints you already had ----
export function fetchFuelConsumption({ fromDate, toDate, ownedOrHired = 'Both' } = {}) {
  return apiService.post('/v1/fuel-consumption', {
    fromDate: toDDMMYYYY(fromDate),
    toDate: toDDMMYYYY(toDate),
    ownedOrHired,
  });
}

export function fetchConsumptionByVehicle({ fromDate, toDate, ownedOrHired = 'Both' } = {}) {
  return apiService.post('/v1/consumptionByVehicle', {
    fromDate: toDDMMYYYY(fromDate),
    toDate: toDDMMYYYY(toDate),
    ownedOrHired,
  });
}

export function fetchExcessConsumption({ fromDate, toDate, ownedOrHired = 'Both' } = {}) {
  return apiService.post('/v1/excess-consumption', {
    fromDate: toDDMMYYYY(fromDate),
    toDate: toDDMMYYYY(toDate),
    ownedOrHired,
  });
}

export function fetchExcessWithVehicles({ fromDate, toDate } = {}) {
  return apiService.post('/v1/excess-with-vehicles', {
    fromDate: toDDMMYYYY(fromDate),
    toDate: toDDMMYYYY(toDate),
  });
}

export function fetchFuelStats({ fromDate, toDate } = {}) {
  return apiService.post('/v1/fuelStats', {
    fromDate: toDDMMYYYY(fromDate),
    toDate: toDDMMYYYY(toDate),
  });
}

// Pump status (you already used this)
export function fetchPumpStatus({ fromDate, toDate } = {}) {
  return apiService.post('/v1/fdmsReportByTerminal', {
    fromDate: toDDMMYYYY(fromDate),
    toDate: toDDMMYYYY(toDate),
  });
}

export function fetchVehicleLiveData() {
  return apiService.get('/v1/vehicle-live-data');
}

/* Fuel theft + export */
export async function getFuelTheft(fromDate, toDate, ownedOrHired = 'Both') {
  const res = await apiService.post('/v1/fuel-theft', {
    fromDate: toDDMMYYYY(fromDate),
    toDate: toDDMMYYYY(toDate),
    ownedOrHired,
  });
  return res || [];
}

export async function getFuelChart(vehicleName, fromDate, toDate) {
  if (!vehicleName) throw new Error('vehicleName is required for fuel chart');
  if (!fromDate || !toDate) throw new Error('Both fromDate and toDate are required for fuel chart');

  const payload = {
    vehicleName, // if your backend expects vehicleNumber, change the key.
    fromDate: toDDMMYYYY(fromDate),
    toDate: toDDMMYYYY(toDate),
  };
  // apiService.post will set method/headers and stringify for you
  const response = await apiService.post('/v1/fuel-chart', payload);
  const data = Array.isArray(response) ? response : (response?.data ?? []);
  return { data };
}

export async function createTheftLog(theftData) {
  const payload = { ...theftData };

  // KEEP fuelTheftDate AS-IS if it's already like "2025-08-22 15:58:38"
  // If you ever need to normalize, do it cautiously, not with toDDMMYYYY.

  if (payload.fuelTheft == null) {
    delete payload.fuelTheft; // avoid sending null
  }

  return apiService.post('/v1/theft-logs', payload);
}

export async function getTheftLogs(fromDate, toDate) {
  const payload = {
    fromDate: toDDMMYYYY(fromDate),
    toDate: toDDMMYYYY(toDate),
  };
  const response = await apiService.post('/v1/theft-log/data', payload);
  return response || [];
}

export async function updateTheftLog(updateData) {
  // If updateData.dateOfData needs dd/MM/yyyy, ensure it:
  if (updateData?.dateOfData) {
    updateData.dateOfData = toDDMMYYYY(updateData.dateOfData);
  }
  return apiService.post('/v1/theft-log/update', updateData);
}

export async function getFuelTheftByVehicleType(fromDate, toDate, ownedOrHired = 'Both') {
  const res = await apiService.post('/v1/fuel-theft-by-vehicle-type', {
    fromDate: toDDMMYYYY(fromDate),
    toDate: toDDMMYYYY(toDate),
    ownedOrHired,
  });
  return res || [];
}

export async function getVarianceForVehicle(fromDate, toDate) {
  const res = await apiService.post('/v1/variance-for-vehicle', {
    fromDate: toDDMMYYYY(fromDate),
    toDate: toDDMMYYYY(toDate),
  });
  return res || { kmpl: [], lph: [], other: [] };
}

// ---- NEW: FDMS Stats (RFID vs Master) ----
export async function getFdmsStats(fromDate, toDate, ownedOrHired = 'Both') {
  const response = await apiService.request('/v1/fdmsStats', {
    method: 'POST',
    body: JSON.stringify({
      fromDate: toDDMMYYYY(fromDate),
      toDate: toDDMMYYYY(toDate),
      ownedOrHired,
    }),
  });
  return response || { rfNumber: {}, mastercard: {} };
}

// ---- NEW: VehicleWise list (use as transaction feed) ----
export function fetchFdmsVehicleWise({ fromDate, toDate } = {}) {
  return apiService.post('/v1/fdms-vehicleWise', {
    fromDate: toDDMMYYYY(fromDate),
    toDate: toDDMMYYYY(toDate),
  });
}

// ---- NEW: Owned/Hired Active Vehicle counts (authoritative) ----
export async function getOwnedHiredCounts(fromDate, toDate) {
  const response = await apiService.request('/v1/owned-hired/counts', {
    method: 'POST',
    body: JSON.stringify({
      fromDate: toDDMMYYYY(fromDate),
      toDate: toDDMMYYYY(toDate),
    }),
  });
  // shape:
  // {
  //   totalVehicle: "151",
  //   ownedDistinct: "121",
  //   hiredDistinct: "30",
  //   ownedCategories: [...],
  //   hiredCategories: [...]
  // }
  return response || { totalVehicle: "0", ownedDistinct: "0", hiredDistinct: "0" };
}

export async function getFuelIssued(fromDate, toDate) {
  const response = await apiService.request('/v1/fuel-issued', {
    method: 'POST',
    body: JSON.stringify({
      fromDate: toDDMMYYYY(fromDate),
      toDate: toDDMMYYYY(toDate),
    }),
  });
  return response || { totalFuelFilled: '0', totalTransactions: '0', activeVehicles: '0' };
}

export async function getFuelStatsByCategory(fromDate, toDate) {
  const response = await apiService.request('/v1/fuel-stats/category', {
    method: 'POST',
    body: JSON.stringify({
      fromDate: toDDMMYYYY(fromDate),
      toDate: toDDMMYYYY(toDate),
    }),
  });
  return response || [];
}

export async function getFuelIssueVehicles(fromDate, toDate) {
  const response = await apiService.request('/v1/fuel-issue/vehicles', {
    method: 'POST',
    body: JSON.stringify({
      fromDate: toDDMMYYYY(fromDate),
      toDate: toDDMMYYYY(toDate),
    }),
  });
  return response || [];
}

export async function exportFuelTheftData(fromDate, toDate, vehicleCategory = 'Both') {
  const blob = await apiService.request('/v1/fuel-theft/export', {
    method: 'POST',
    headers: { Accept: '*/*' },
    body: JSON.stringify({
      fromDate: toDDMMYYYY(fromDate),
      toDate: toDDMMYYYY(toDate),
      vehicleCategory,
    }),
  });
  return blob; // Blob for download
}

export async function getNormsConsumption(fromDate, toDate, ownedOrHired = "Both") {
  try {
    const response = await apiService.post('/v1/norms-consumption', {
      fromDate: toDDMMYYYY(fromDate),
      toDate: toDDMMYYYY(toDate),
      ownedOrHired: ownedOrHired
    });
    return response;
  } catch (error) {
    console.error('Error fetching norms consumption:', error);
    throw error;
  }
}

export function parseFuelLiters(value) {
  if (value == null) return 0;
  const s = String(value).trim().toLowerCase();
  if (s === 'null' || s === 'na' || s === 'n/a' || s === '') return 0;
  const match = s.match(/[0-9]+(?:\.[0-9]+)?/);
  return match ? Number(match) : 0;
}

export async function getFuelIncidents(fromDate, toDate, signal) {
  try {

    const resp = await apiService.post('/v1/fuel-issue/incidents', {
      fromDate: toDDMMYYYY(fromDate),
      toDate: toDDMMYYYY(toDate),
      signal,
    });

    const list = Array.isArray(resp) ? resp : (resp?.data ?? []);
    const filtered = list.filter((row) => this.parseFuelLiters(row?.fuelIssued) > 0);

    // Sort by fuelFillingTime (newest first)
    filtered.sort((a, b) => {
      const da = Date.parse(((a?.fuelFillingTime || '') + '').replace(' ', 'T') + 'Z') || 0;
      const db = Date.parse(((b?.fuelFillingTime || '') + '').replace(' ', 'T') + 'Z') || 0;
      return db - da;
    });
    return filtered;
  } catch (error) {
    console.error('Failed to get fuel incidents:', error);
    throw error;
  }
}

export async function updateVehicleIncident(vehicleName, dateOfData, incidentChecked = false) {
  try {
    const response = await apiService.post('/v1/vehicleIncident', {
        vehicleName,
        fromDate: toDDMMYYYY(dateOfData),
        incidentChecked
    });
    return response;
  } catch (error) {
    console.error('❌ Failed to update vehicle incident:', error);
    throw error;
  }
}

export async function getFuelComparisonData(fromDate, toDate) {
    try {
      console.log('📊 Starting fuel comparison data fetch...', { fromDate, toDate });
      
      // Fetch both datasets simultaneously
      const [fuelIncidents, fdmsData] = await Promise.all([
        this.getFuelIncidents(fromDate, toDate),
        this.getFdmsVehicleWise(fromDate, toDate)
      ]);

      console.log('📊 Raw data retrieved:', {
        incidents: fuelIncidents.length,
        fdms: fdmsData.length
      });

      // Helper function to get date string from timestamp (date only, no time)
      const getDateString = (dateTime) => {
        if (!dateTime || dateTime === 'null' || dateTime === null || dateTime === 'NA') return null;
        try {
          let dateStr = dateTime.toString().trim();
          
          // Handle different date formats
          if (dateStr.includes('T')) {
            dateStr = dateStr.split('T')[0];
          } else if (dateStr.includes(' ')) {
            dateStr = dateStr.split(' ')[0];
          }
          
          // Parse and validate date
          const date = new Date(dateStr);
          if (isNaN(date.getTime())) return null;
          
          return date.toISOString().split('T')[0]; // Returns YYYY-MM-DD
        } catch (error) {
          console.error('Date parsing error:', error, 'for:', dateTime);
          return null;
        }
      };

      // Create a map for quick FDMS lookups by vehicle name and date
      const fdmsMap = new Map();
      fdmsData.forEach((fdms, index) => {
        if (fdms.vehicleLicensePlate && fdms.transDateTime) {
          const dateKey = getDateString(fdms.transDateTime);
          if (dateKey) {
            const vehicleName = fdms.vehicleLicensePlate.trim();
            const key = `${vehicleName}_${dateKey}`;
            
            if (!fdmsMap.has(key)) {
              fdmsMap.set(key, []);
            }
            fdmsMap.get(key).push(fdms);
          }
        }
      });

      console.log('📊 FDMS lookup map created:', {
        totalKeys: fdmsMap.size,
        sampleKeys: Array.from(fdmsMap.keys()).slice(0, 5)
      });

      // Process fuel incidents and match with FDMS data
      const comparisonData = [];
      let serialNumber = 1;
      let matchedCount = 0;
      let unmatchedCount = 0;

      fuelIncidents.forEach((incident, index) => {
        if (!incident.vehicleName) {
          console.log(`⚠️ Skipping incident ${index}: no vehicleName`);
          return;
        }

        const incidentDate = getDateString(incident.fuelFillingTime);
        let matchingFdmsRecords = [];
        let isMatched = false;

        if (incidentDate && incident.vehicleName) {
          const vehicleName = incident.vehicleName.trim();
          const searchKey = `${vehicleName}_${incidentDate}`;
          matchingFdmsRecords = fdmsMap.get(searchKey) || [];
          isMatched = matchingFdmsRecords.length > 0;
          
          console.log(`🔍 Incident ${index}: "${vehicleName}" on "${incidentDate}" -> ${matchingFdmsRecords.length} matches`);
          
          // Alternative matching for slight variations
          if (!isMatched) {
            for (let [key, records] of fdmsMap.entries()) {
              const [fdmsVehicle, fdmsDate] = key.split('_');
              if (fdmsDate === incidentDate) {
                // Exact match
                if (fdmsVehicle === vehicleName) {
                  matchingFdmsRecords = records;
                  isMatched = true;
                  console.log(`✅ Exact alternative match: "${fdmsVehicle}"`);
                  break;
                }
                // Partial match (one contains the other)
                else if (fdmsVehicle.includes(vehicleName) || vehicleName.includes(fdmsVehicle)) {
                  matchingFdmsRecords = records;
                  isMatched = true;
                  console.log(`✅ Partial match: "${fdmsVehicle}" ↔ "${vehicleName}"`);
                  break;
                }
              }
            }
          }
        }

        // Only include matched records
        if (isMatched) {
          matchedCount++;
          
          // Calculate totals for matched FDMS records
          const totalFdmsReading = matchingFdmsRecords.reduce((sum, fdms) => 
            sum + (fdms.totalTransQuantity || 0), 0);

          const sensorReading = this.parseFuelLiters(incident.fuelIssued);
          const difference = totalFdmsReading - sensorReading;

          comparisonData.push({
            id: `comparison-${serialNumber}`,
            serialNumber: `FF${String(serialNumber).padStart(3, '0')}`,
            vehicleNumber: incident.vehicleName,
            vehicleCategory: incident.vehicleCategory || 
                           (matchingFdmsRecords.length > 0 ? matchingFdmsRecords[0].vehicleCategory : 'UNKNOWN'),
            issuedQty: sensorReading,
            fdmsReading: Math.round(totalFdmsReading * 100) / 100, // Round to 2 decimal places
            sensorReading: sensorReading,
            difference: Math.round(difference * 100) / 100,
            percentDiff: sensorReading > 0 ? Math.round(((difference / sensorReading) * 100) * 100) / 100 : 0,
            timestamp: incident.fuelFillingTime || 'NA',
            location: incident.fuelFillingLocation === null ? 'N/A' : (incident.fuelFillingLocation || 'N/A'),
            status: 'completed',
            severity: Math.abs(difference) > 10 ? 'high' : Math.abs(difference) > 5 ? 'medium' : 'low',
            comments: `Matched with ${matchingFdmsRecords.length} FDMS record(s)`,
            alertType: 'Fuel reading comparison',
            isProcessed: true,
            transactionId: matchingFdmsRecords.length > 0 ? 
                          (matchingFdmsRecords[0].terminalDescription || `TXN${Date.now()}${serialNumber}`) : 
                          `TXN${Date.now()}${serialNumber}`,
            tagId: matchingFdmsRecords.length > 0 ? 
                   (matchingFdmsRecords[0].terminalDescription || `TAG${String(Math.floor(Math.random() * 1000) + 1).padStart(4, '0')}`) : 
                   `TAG${String(Math.floor(Math.random() * 1000) + 1).padStart(4, '0')}`,
            operatorId: `OP${String(Math.floor(Math.random() * 50) + 1).padStart(3, '0')}`,
            ownership: incident.vehicleName?.toLowerCase().includes('hire') ? 'Hired' : 
                      (matchingFdmsRecords.length > 0 && matchingFdmsRecords[0].ownedOrHired && matchingFdmsRecords[0].ownedOrHired !== 'null' ? 
                       matchingFdmsRecords[0].ownedOrHired : 'Own'),
            originalIncidentData: incident,
            matchingFdmsData: matchingFdmsRecords,
            isMatched: true // All records in this array are matched
          });

          serialNumber++;
        } else {
          unmatchedCount++;
          console.log(`❌ No match for: "${incident.vehicleName}" on "${incidentDate}"`);
        }
      });

      // Generate analytics data from matched records only
      const analytics = this.generateComparisonAnalytics(comparisonData);

      const result = {
        comparisonData,
        totalFdmsFuel: Math.round(comparisonData.reduce((sum, item) => sum + item.fdmsReading, 0) * 100) / 100,
        totalSensorFuel: Math.round(comparisonData.reduce((sum, item) => sum + item.sensorReading, 0) * 100) / 100,
        totalDifference: Math.round(comparisonData.reduce((sum, item) => sum + Math.abs(item.difference), 0) * 100) / 100,
        matchedRecords: comparisonData.length,
        totalRecords: comparisonData.length,
        analytics
      };

      console.log('✅ Fuel comparison data processed:', {
        totalIncidents: fuelIncidents.length,
        totalFdmsRecords: fdmsData.length,
        matchedRecords: matchedCount,
        unmatchedRecords: unmatchedCount,
        matchingRate: fuelIncidents.length > 0 ? 
                     `${((matchedCount / fuelIncidents.length) * 100).toFixed(1)}%` : '0%'
      });

      return result;
    } catch (error) {
      console.error('❌ Failed to get fuel comparison data:', error);
      throw error;
    }
  }