import apiService from '../Services/ApiService';

/** ----------------- helpers ----------------- **/
const toDDMMYYYY = (dateStr) => {
  if (!dateStr) return dateStr;
  if (typeof dateStr !== 'string') return dateStr;
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) return dateStr;
  const m = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})(?:[ T].*)?$/);
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  const d = new Date(dateStr);
  if (!isNaN(d)) {
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const yy = d.getFullYear();
    return `${dd}/${mm}/${yy}`;
  }
  return dateStr;
};

export async function fetchdailylogs({ fromDate, toDate, ownedOrHired = 'Both' } = {}) {
  return apiService.post('/v1/idling-hours', {
    fromDate: toDDMMYYYY(fromDate),
    toDate: toDDMMYYYY(toDate),
    ownedOrHired,
  });
}

export async function getIdlingHours(fromDate, toDate, ownedOrHired = 'Both') {
  return apiService.post('/v1/idling-hours', {
    fromDate: toDDMMYYYY(fromDate),
    toDate: toDDMMYYYY(toDate),
    ownedOrHired,
  });
}

export async function getIdleReasonsSummary(fromDate, toDate, ownedOrHired = 'Both') {
  return apiService.post('/v1/util-log/idle-reasons/summary', {
    fromDate: toDDMMYYYY(fromDate),
    toDate: toDDMMYYYY(toDate),
    ownedOrHired,
  });
}

export async function fetchIdleReasonsCardsData(fromDate, toDate) {
  return apiService.post('/v1/idle-summary', {
    fromDate: toDDMMYYYY(fromDate),
    toDate: toDDMMYYYY(toDate),
  });
}

export async function updateIdleReason(vehicleData) {
  return apiService.post('/v1/util-log', vehicleData);
}




/** ---------- NEW: utilization endpoints ---------- **/
export async function getUtilizationOverall(fromDate, toDate) {
  // POST /v1/utilization/overall
  // { util, avail, totalkm, totalHours, totalDistinct, ownedDistinct, hiredDistinct }
  return apiService.post('/v1/utilization/overall', {
    fromDate: toDDMMYYYY(fromDate),
    toDate: toDDMMYYYY(toDate),
  });
}

export async function getUtilizationAvailabilityRange(fromDate, toDate) {
  // POST /v1/utilization/availability/range
  // returns { hours: {...}, kms: {...} } with groups -> categories -> vehicles
  // POST /v1/utilization/availability/range
  // returns { hours: {...}, kms: {...} } with groups -> categories -> vehicles
  return apiService.post('/v1/utilization/availability/range', {
    fromDate: toDDMMYYYY(fromDate),
    toDate: toDDMMYYYY(toDate),
  });
}