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
  try {
    // Do NOT convert dateOfData — send as-is (likely YYYY-MM-DD)
    // If needed, confirm server expectation and adjust ONLY if required

    // Format fuelTheft to match old code
    const formattedData = {
      ...updateData,
      fuelTheft: updateData.fuelTheft == null ? null : Number(updateData.fuelTheft),
    };

    console.log('🔄 Updating theft log with formatted data:', formattedData); // For debugging

    const response = await apiService.post('/v1/theft-log/update', formattedData);
    
    console.log('✅ Theft log updated successfully:', response);
    return response;
  } catch (error) {
    console.error('❌ Failed to update theft log:', error);
    
    // Preserve old error handling for specific messages
    if (error.message.includes('Query did not return a unique result')) {
      throw new Error(`Multiple theft records found for vehicle ${updateData.vehicleName} on ${updateData.dateOfData}. Database contains duplicate entries that need to be resolved by administrator. Please contact support with vehicle details: ${updateData.vehicleName}, date: ${updateData.dateOfData}, fuel amount: ${updateData.fuelTheft}L`);
    } else if (error.message.includes('null') || error.message.includes('No data found')) {
      throw new Error('Theft record not found in database - it may have been already processed or the search criteria do not match any existing records');
    } else if (error.message.includes('404')) {
      throw new Error('Theft log record not found in database');
    } else if (error.message.includes('400')) {
      throw new Error('Invalid data provided for theft log update');
    } else if (error.message.includes('500')) {
      throw new Error('Server error while updating theft log - please try again or contact administrator');
    }
    
    throw error;
  }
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
  return apiService.post('/v1/fdms-totalVehicleWise', {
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
    // use apiService.request so we can pass `signal`
    const resp = await apiService.request('/v1/fuel-issue/incidents', {
      method: 'POST',
      body: JSON.stringify({
        fromDate: toDDMMYYYY(fromDate),
        toDate: toDDMMYYYY(toDate),
      }),
      signal, // <— now cancellation works
    });

    const list = Array.isArray(resp) ? resp : (resp?.data ?? []);
    // use the free function directly (no `this`)
    const filtered = list.filter((row) => parseFuelLiters(row?.fuelIssued) > 0);

    // newest first by timestamp (accepts "YYYY-MM-DD HH:mm:ss" or ISO)
    filtered.sort((a, b) => {
      const norm = (s) => {
        if (!s) return 0;
        const t = (s + '').includes(' ') ? (s + 'Z').replace(' ', 'T') : s;
        const d = Date.parse(t);
        return Number.isFinite(d) ? d : 0;
        };
      return norm(b?.fuelFillingTime) - norm(a?.fuelFillingTime);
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

    // Call helpers directly (no `this`)
    const [fuelIncidents, fdmsData] = await Promise.all([
      getFuelIncidents(fromDate, toDate),                 // returns []
      fetchFdmsVehicleWise({ fromDate, toDate }),         // expects object {fromDate,toDate}
    ]);

    console.log('📊 Raw data retrieved:', {
      incidents: fuelIncidents.length,
      fdms: Array.isArray(fdmsData) ? fdmsData.length : 0,
    });

    // normalize date to YYYY-MM-DD (no time) for FDMS
    const getFdmsDateString = (dateTime) => {
      if (!dateTime || dateTime === 'null' || dateTime === 'NA') return null;
      try {
        let s = String(dateTime).trim();
        if (s.includes('T')) s = s.split('T')[0];
        else if (s.includes(' ')) s = s.split(' ')[0];
        const d = new Date(s);
        if (Number.isNaN(d.getTime())) return null;
        return d.toISOString().split('T')[0];
      } catch {
        return null;
      }
    };

    // normalize incident date by treating as UTC and adding +05:30 offset
    const getIncidentDateString = (dateTime) => {
      if (!dateTime) return null;
      // Replace space with T and add Z for UTC
      const isoStr = dateTime.replace(' ', 'T') + 'Z';
      const dt = new Date(isoStr);
      if (isNaN(dt.getTime())) return null;
      dt.setMinutes(dt.getMinutes() + 330); // +5:30 hours
      return dt.toISOString().split('T')[0];
    };

    // Build FDMS lookup: `${vehicleLicensePlate}_${YYYY-MM-DD}` -> [records]
    const fdmsMap = new Map();
    (fdmsData || []).forEach((fdms) => {
      const plate = fdms?.vehicleLicensePlate || fdms?.vehicleName || fdms?.vehicleNumber;
      const dateKey = getFdmsDateString(fdms?.transDateTime || fdms?.transactionTime || fdms?.dateTime);
      if (!plate || !dateKey) return;
      const key = `${plate.trim()}_${dateKey}`;
      if (!fdmsMap.has(key)) fdmsMap.set(key, []);
      fdmsMap.get(key).push(fdms);
    });

    const comparisonData = [];
    let serial = 1, matched = 0, unmatched = 0;

    fuelIncidents.forEach((incident) => {
      const plate = incident?.vehicleName?.trim();
      const dateKey = getIncidentDateString(incident?.fuelFillingTime);
      if (!plate || !dateKey) return;

      let matches = fdmsMap.get(`${plate}_${dateKey}`) || [];

      // fallback: partial match same day
      if (matches.length === 0) {
        for (const [k, records] of fdmsMap.entries()) {
          const [kPlate, kDate] = k.split('_');
          if (kDate === dateKey && (kPlate === plate || kPlate.includes(plate) || plate.includes(kPlate))) {
            matches = records;
            break;
          }
        }
      }

      if (matches.length === 0) {
        unmatched++;
        return;
      }

      matched++;
      const totalFdms = matches.reduce((s, r) => s + (Number(r?.totalTransQuantity) || 0), 0);
      const sensor = parseFuelLiters(incident?.fuelIssued);
      const diff = totalFdms - sensor;

      comparisonData.push({
        id: `comparison-${serial}`,
        serialNumber: `FF${String(serial).padStart(3, '0')}`,
        vehicleNumber: plate,
        vehicleCategory: incident?.vehicleCategory || matches[0]?.vehicleCategory || 'UNKNOWN',
        issuedQty: sensor,
        fdmsReading: Math.round(totalFdms * 100) / 100,
        sensorReading: sensor,
        difference: Math.round(diff * 100) / 100,
        percentDiff: sensor > 0 ? Math.round((diff / sensor) * 10000) / 100 : 0,
        timestamp: incident?.fuelFillingTime || 'NA',
        location: incident?.fuelFillingLocation ?? 'N/A',
        status: 'completed',
        severity: Math.abs(diff) > 10 ? 'high' : Math.abs(diff) > 5 ? 'medium' : 'low',
        comments: `Matched with ${matches.length} FDMS record(s)`,
        alertType: 'Fuel reading comparison',
        isProcessed: true,
        transactionId: matches[0]?.terminalDescription || `TXN${Date.now()}${serial}`,
        tagId: matches[0]?.terminalDescription || `TAG${String(Math.floor(Math.random() * 1000) + 1).padStart(4, '0')}`,
        operatorId: `OP${String(Math.floor(Math.random() * 50) + 1).padStart(3, '0')}`,
        ownership: plate.toLowerCase().startsWith('hire')
          ? 'Hired'
          : (matches[0]?.ownedOrHired && matches[0]?.ownedOrHired !== 'null' ? matches[0]?.ownedOrHired : 'Own'),
        originalIncidentData: incident,
        matchingFdmsData: matches,
        isMatched: true,
      });

      serial++;
    });

    const analytics = generateComparisonAnalytics(comparisonData);

    return {
      comparisonData,
      totalFdmsFuel: Math.round(comparisonData.reduce((s, x) => s + x.fdmsReading, 0) * 100) / 100,
      totalSensorFuel: Math.round(comparisonData.reduce((s, x) => s + x.sensorReading, 0) * 100) / 100,
      totalDifference: Math.round(comparisonData.reduce((s, x) => s + Math.abs(x.difference), 0) * 100) / 100,
      matchedRecords: comparisonData.length,
      totalRecords: comparisonData.length,
      analytics,
    };
  } catch (error) {
    console.error('❌ Failed to get fuel comparison data:', error);
    throw error;
  }
}


export function generateComparisonAnalytics(matchedComparisonData) {
    if (!matchedComparisonData || matchedComparisonData.length === 0) {
      return {
        fuelByVehicleType: [],
        rawVehicleData: [],
        topVehiclesByCategory: []
      };
    }

    // Generate category-wise analytics from matched data only
    const categoryStats = {};
    matchedComparisonData.forEach(item => {
      const category = item.vehicleCategory || 'UNKNOWN';
      if (!categoryStats[category]) {
        categoryStats[category] = {
          type: category,
          fdmsReading: 0,
          sensorReading: 0,
          difference: 0,
          count: 0,
          matched: 0
        };
      }
      categoryStats[category].fdmsReading += item.fdmsReading;
      categoryStats[category].sensorReading += item.sensorReading;
      categoryStats[category].difference += Math.abs(item.difference);
      categoryStats[category].count += 1;
      categoryStats[category].matched += 1;
    });

    const fuelByVehicleType = Object.values(categoryStats)
      .map(cat => ({
        ...cat,
        fdmsReading: Math.round(cat.fdmsReading * 100) / 100,
        sensorReading: Math.round(cat.sensorReading * 100) / 100,
        difference: Math.round(cat.difference * 100) / 100
      }))
      .sort((a, b) => b.sensorReading - a.sensorReading);

    return {
      fuelByVehicleType,
      rawVehicleData: matchedComparisonData,
      topVehiclesByCategory: []
    };
  }

