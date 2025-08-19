// src/api/fuelApi.js
import apiService from '../Services/ApiService';

const toDDMMYYYY = (dateStr) => {
  if (!dateStr) return dateStr;
  if (dateStr.includes('/')) return dateStr; // already DD/MM/YYYY
  const [y, m, d] = String(dateStr).split('-');
  if (y && m && d) return `${d}/${m}/${y}`;
  return dateStr;
};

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

export function fetchPumpStatus({ fromDate, toDate } = {}) {
  return apiService.post('/v1/fdmsReportByTerminal', {
    fromDate: toDDMMYYYY(fromDate), // expects DD/MM/YYYY
    toDate: toDDMMYYYY(toDate),
  });
}

export function fetchVehicleLiveData() {
  return apiService.get('/v1/vehicle-live-data'); // GET, token auto-added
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

export async function getFdmsStats(fromDate, toDate, ownedOrHired = 'Both') {
  const response = await apiService.request('/v1/fdmsStats', {
    method: 'POST',
    body: JSON.stringify({
      fromDate: toDDMMYYYY(fromDate),
      toDate: toDDMMYYYY(toDate),
      ownedOrHired
    }),
  });
  return response || { rfNumber: {}, mastercard: {} };
}

export async function getFuelIssued(fromDate, toDate) {
  const response = await apiService.request('/v1/fuel-issued', {
    method: 'POST',
    body: JSON.stringify({
      fromDate: toDDMMYYYY(fromDate),
      toDate: toDDMMYYYY(toDate)
    }),
  });
  return response || { totalFuelFilled: "0", totalTransactions: "0", activeVehicles: "0" };
}

export async function getFuelStatsByCategory(fromDate, toDate) {
  const response = await apiService.request('/v1/fuel-stats/category', {
    method: 'POST',
    body: JSON.stringify({
      fromDate: toDDMMYYYY(fromDate),
      toDate: toDDMMYYYY(toDate)
    }),
  });
  return response || [];
}

export async function getFuelIssueVehicles(fromDate, toDate) {
  const response = await apiService.request('/v1/fuel-issue/vehicles', {
    method: 'POST',
    body: JSON.stringify({
      fromDate: toDDMMYYYY(fromDate),
      toDate: toDDMMYYYY(toDate)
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