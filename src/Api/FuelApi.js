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