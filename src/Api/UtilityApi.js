// src/Api/UtilityApi.js
import apiService from '../Services/ApiService';

/** ----------------- helpers ----------------- **/
const toDDMMYYYY = (dateStr) => {
  if (!dateStr) return dateStr;
  if (String(dateStr).includes('/')) return dateStr; // already d/m/Y
  const [y, m, d] = String(dateStr).split('-');
  return (y && m && d) ? `${d}/${m}/${y}` : dateStr;
};

const f = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};

const roundPct = (v) => Math.max(0, Math.min(100, Math.round((v + Number.EPSILON) * 100) / 100));

const normalizeList = (list) =>
  (Array.isArray(list) ? list : []).map(r => ({
    total: Number(r.totalVehicles) || 0,
    cat: (r.vehicleCategory || '').trim(),
    util: f(r.utilization),   // percent (e.g., "19.56")
    avail: f(r.availability), // percent (e.g., "80.44")
  }));

const splitEmpty = (rows) => ({
  nonEmpty: rows.filter(r => r.cat),
  empty: rows.filter(r => !r.cat),
});

const aggWeighted = (rows) => {
  const total = rows.reduce((s, r) => s + r.total, 0);
  if (total <= 0) return { util: 0, avail: 100, count: 0 };
  const util = rows.reduce((s, r) => s + r.util * r.total, 0) / total;
  return { util, avail: 100 - util, count: total };
};

/**
 * Calls /v1/util-avail and RETURNS the transformed shape your page expects:
 * {
 *   summary,
 *   breakdownBarData,
 *   equipmentData,
 *   equipmentDetailsData: { hired: { [group]: Item[] }, own: { [group]: Item[] } }
 * }
 */
export async function fetchUtilvsAvail({ fromDate, toDate, ownedOrHired = 'Both' } = {}) {
  const res = await apiService.post('/v1/util-avail', {
    fromDate: toDDMMYYYY(fromDate),
    toDate: toDDMMYYYY(toDate),
    ownedOrHired,
  });

  const ownedRows = normalizeList(res?.ownedVehicles);
  const hiredRows = normalizeList(res?.hiredVehicles);

  // Prefer category rows; if none, use the empty (uncategorized) rows as totals.
  const o = splitEmpty(ownedRows);
  const h = splitEmpty(hiredRows);
  const ownedForAgg = o.nonEmpty.length ? o.nonEmpty : o.empty;
  const hiredForAgg = h.nonEmpty.length ? h.nonEmpty : h.empty;

  const ownAgg  = aggWeighted(ownedForAgg);
  const hireAgg = aggWeighted(hiredForAgg);
  const bothAgg = aggWeighted([...ownedForAgg, ...hiredForAgg]);

  const summaryAgg = ownedOrHired === 'Own' ? ownAgg : ownedOrHired === 'Hired' ? hireAgg : bothAgg;
  const ownCount   = ownAgg.count;
  const hireCount  = hireAgg.count;
  const totalCount = (ownedOrHired === 'Own' ? ownCount : ownedOrHired === 'Hired' ? hireCount : ownCount + hireCount);

  // Own vs Hired breakdown (percentages)
  const breakdownBarData = [
    { name: 'Own',   utilized: roundPct(ownAgg.util),  available: roundPct(ownAgg.avail) },
    { name: 'Hired', utilized: roundPct(hireAgg.util), available: roundPct(hireAgg.avail) },
  ];

  // Union of categories for the Equipment Group chart (exclude empty names)
  const unionCats = Array.from(new Set([
    ...ownedForAgg.map(r => r.cat).filter(Boolean),
    ...hiredForAgg.map(r => r.cat).filter(Boolean),
  ]));

  const equipmentData = unionCats
    .map(cat => {
      const orec = ownedForAgg.find(r => r.cat === cat);
      const hrec = hiredForAgg.find(r => r.cat === cat);
      const ownUtil   = orec ? orec.util : 0;
      const hiredUtil = hrec ? hrec.util : 0;
      return {
        name: cat,
        hiredUtilized:  roundPct(hiredUtil),
        hiredAvailable: roundPct(100 - hiredUtil),
        ownUtilized:    roundPct(ownUtil),
        ownAvailable:   roundPct(100 - ownUtil),
        _score: hiredUtil + ownUtil, // sort helper
      };
    })
    .sort((a, b) => b._score - a._score)
    .map(({ _score, ...rest }) => rest);

  // Details table: single aggregated row per category (placeholder hours/km)
  const detailItem = (r) => ({
    name: r.cat,
    type: r.cat,
    utilized: roundPct(r.util),
    available: roundPct(r.avail),
    count: r.total,
    utilizedHours: 0, totalHours: 0,
    utilizedKm: 0, totalKm: 0,
  });

  const hiredDetails = {};
  hiredForAgg.forEach(r => { if (r.cat) hiredDetails[r.cat] = [detailItem(r)]; });

  const ownDetails = {};
  ownedForAgg.forEach(r => { if (r.cat) ownDetails[r.cat] = [detailItem(r)]; });

  return {
    summary: {
      totalEquipment: totalCount,
      ownEquipment: ownCount,
      hireEquipment: hireCount,
      // API provides percentages; reflect that in both "time" and "km" splits.
      utilizationTimeData: { utilized: roundPct(summaryAgg.util), available: roundPct(100 - summaryAgg.util) },
      utilizationKmData:   { utilized: roundPct(summaryAgg.util), available: roundPct(100 - summaryAgg.util) },
    },
    breakdownBarData,
    equipmentData,
    equipmentDetailsData: { hired: hiredDetails, own: ownDetails },
  };
}

export async function fetchdailylogs({ fromDate, toDate, ownedOrHired = 'Both' } = {}) {
  // This sends a POST request to '/v1/daily-log' with the filter parameters
  return apiService.post('/v1/daily-log', {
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