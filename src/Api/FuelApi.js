// src/api/fuelApi.js

/**
 * Fuel totals by category (Own/Hired arrays)
 * Used for summary cards.
 */
export async function fetchFuelConsumption({
  baseUrl = 'http://3.109.216.230:8080',
  endpoint = '/api/v1/fuel-consumption',
  clientId = 'MEIL-5345',
  token = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJVU0VSMTIzNDUiLCJjbGllbnRJZCI6Ik1FSUwtNTM0NSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc1NDkxMDYyNywiZXhwIjoxNzU0OTQ2NjI3fQ.H3zuDgKXl3qJdtLki8UPvTWnyd6-qvi1WHA5u8Hcgsg',
  fromDate, // DD/MM/YYYY
  toDate,   // DD/MM/YYYY
  ownedOrHired = 'Both', // "Both" | "Own" | "Hired"
} = {}) {
  const url = `${baseUrl}${endpoint}`;
  const body = { fromDate, toDate, ownedOrHired };

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Client-Id': clientId,
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }

  const json = await res.json();
  return {
    ownVehicles: Array.isArray(json?.ownVehicles) ? json.ownVehicles : [],
    hiredVehicles: Array.isArray(json?.hiredVehicles) ? json.hiredVehicles : [],
  };
}


/**
 * Per-vehicle consumption list.
 * Used for the equipment table and the "Vehicle Types by Consumption" bar chart.
 * Returns an array like:
 * [
 *   { vehicleCategory, vehicleName, consumption, efficiency, workingHours, ownership, project }
 * ]
 */
export async function fetchConsumptionByVehicle({
  baseUrl = 'http://3.109.216.230:8080',
  endpoint = '/api/v1/consumptionByVehicle',
  clientId = 'MEIL-5345',
  token = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJVU0VSMTIzNDUiLCJjbGllbnRJZCI6Ik1FSUwtNTM0NSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc1NDkxMDYyNywiZXhwIjoxNzU0OTQ2NjI3fQ.H3zuDgKXl3qJdtLki8UPvTWnyd6-qvi1WHA5u8Hcgsg',
  fromDate, // DD/MM/YYYY
  toDate,   // DD/MM/YYYY
  ownedOrHired = 'Both', // "Both" | "Own" | "Hired"
} = {}) {
  const url = `${baseUrl}${endpoint}`;
  const body = { fromDate, toDate, ownedOrHired };

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Client-Id': clientId,
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }

  const json = await res.json();
  return Array.isArray(json) ? json : [];
}

/**
 * Group-wise excess fuel consumption.
 * Used for the Excess Fuel pie chart (group-wise).
 */
export async function fetchExcessConsumption({
  baseUrl = 'http://3.109.216.230:8080',
  endpoint = '/api/v1/excess-consumption',
  clientId = 'MEIL-5345',
  token = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJVU0VSMTIzNDUiLCJjbGllbnRJZCI6Ik1FSUwtNTM0NSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc1NDkxMDYyNywiZXhwIjoxNzU0OTQ2NjI3fQ.H3zuDgKXl3qJdtLki8UPvTWnyd6-qvi1WHA5u8Hcgsg',
  fromDate,
  toDate,
  ownedOrHired = 'Both',
} = {}) {
  const url = `${baseUrl}${endpoint}`;
  const body = { fromDate, toDate, ownedOrHired };

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Client-Id': clientId,
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }

  const json = await res.json();
  return Array.isArray(json) ? json : [];
}

/**
 * Live fuel level in tank (per vehicle).
 * Returns raw API array; component will sanitize/parse.
 */
/**
 * Live fuel level in tank (per vehicle).
 * Returns raw API array; component will sanitize/parse.
 */
export async function fetchVehicleLiveData({
  baseUrl = 'http://3.109.216.230:8080',
  endpoint = '/api/v1/vehicle-live-data',
  clientId = 'MEIL-5345',
  token = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJVU0VSMTIzNDUiLCJjbGllbnRJZCI6Ik1FSUwtNTM0NSIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTc1NDkxMDYyNywiZXhwIjoxNzU0OTQ2NjI3fQ.H3zuDgKXl3qJdtLki8UPvTWnyd6-qvi1WHA5u8Hcgsg',
} = {}) {
  const url = `${baseUrl}${endpoint}`;

  const res = await fetch(url, {
    method: 'GET',
    headers: {
      'Client-Id': clientId,
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`API ${res.status}: ${text || res.statusText}`);
  }

  const json = await res.json();
  return Array.isArray(json) ? json : [];
}



