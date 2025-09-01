// src/Api/UtilityApi.js
import apiService from '../Services/ApiService';

/** ----------------- helpers ----------------- **/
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
  return apiService.post('/v1/utilization/availability/range', {
    fromDate: toDDMMYYYY(fromDate),
    toDate: toDDMMYYYY(toDate),
  });
}
