import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Fuel, Truck, Activity, ArrowUpDown, Download } from 'lucide-react';
import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';
import {
  fetchPumpStatus,
  getFdmsStats,
  fetchFdmsVehicleWise,
  getOwnedHiredCounts,
} from '../Api/FuelApi';

// ===== Charts =====
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Bar, Pie, getElementAtEvent } from 'react-chartjs-2';
import ChartDataLabels from 'chartjs-plugin-datalabels';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement, ChartDataLabels);

const FDMSNew = () => {
  // ---- Date helpers ----
  const ymdLocal = (d) => {
    const yy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yy}-${mm}-${dd}`;
  };

  // Avoid UTC coercion on YYYY-MM-DD by pinning to local midnight
  const toLocalDate = (s) => (s ? new Date(`${s}T00:00:00`) : null);

  const getYesterdayIso = () => {
    const end = new Date();
    end.setHours(0, 0, 0, 0);
    end.setDate(end.getDate() - 1);
    return ymdLocal(end);
  };

  const pickPresetRange = (preset) => {
    const end = new Date();
    end.setHours(0, 0, 0, 0);
    end.setDate(end.getDate() - 1); // yesterday (local)
    const start = new Date(end);
    if (preset === 'past7days') start.setDate(end.getDate() - 6);
    else if (preset === 'past30days') start.setDate(end.getDate() - 29);
    else if (preset === 'past90days') start.setDate(end.getDate() - 89);
    return { from: ymdLocal(start), to: ymdLocal(end) };
  };

  const yesterdayIso = useMemo(() => getYesterdayIso(), []);

  // If backend expects DD MM YYYY instead of ISO, flip this to true or implement conversion in the API layer
  const USE_API_DDMMYYYY = false;
  const toDdMmYyyy = (iso) => {
    if (!iso) return '';
    const [yy, mm, dd] = iso.split('-');
    return `${dd} ${mm} ${yy}`;
  };
  const mapDateForApi = (iso) => (USE_API_DDMMYYYY ? toDdMmYyyy(iso) : iso);

  // Safe timestamp for filenames (avoid : and .)
  const safeStamp = () =>
    new Date()
      .toISOString()
      .replace('T', '_')
      .replace('Z', '')
      .replace(/[:.]/g, '-');

  const MAX_EXPORT_ROWS = 1000;

  // ---- Global filters ----
  const [dateRange, setDateRange] = useState('past7days'); // 'past7days' | 'past30days' | 'past90days' | 'custom'
  const [showCustomCalendar, setShowCustomCalendar] = useState(false);
  const [customFromDate, setCustomFromDate] = useState('');
  const [customToDate, setCustomToDate] = useState('');
  const [isDateFilterApplied, setIsDateFilterApplied] = useState(false);

  const initial = pickPresetRange('past7days');
  const [appliedFrom, setAppliedFrom] = useState(initial.from);
  const [appliedTo, setAppliedTo] = useState(initial.to);

  const [ownedFilter, setOwnedFilter] = useState('both'); // both | own | hired
  const [tagFilter, setTagFilter] = useState('both'); // both | rfid | master

  // ---- Navigation ----
  const [selectedView, setSelectedView] = useState('dashboard'); // 'dashboard' | 'pumps'

  // pump filter
  const [pumpFilter, setPumpFilter] = useState('all');

  // ---- Scroll-preservation helper ----
  const scrollYRef = useRef(0);
  const preserveScroll = (mutate, after) => {
    scrollYRef.current = window.scrollY || document.documentElement.scrollTop || 0;
    mutate();
    requestAnimationFrame(() => {
      window.scrollTo(0, scrollYRef.current);
      if (typeof after === 'function') after();
    });
  };

  // IST formatter (UTC -> IST)
  const toIst = (iso) => {
    if (!iso) return 'N/A';
    try {
      const d = new Date(iso);
      return d.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });
    } catch {
      return 'N/A';
    }
  };

  const onChangeDateRangeSelect = (val) => {
    setDateRange(val);
    if (val === 'custom') {
      const { from, to } = pickPresetRange('past7days');
      setCustomFromDate(from);
      setCustomToDate(to);
      setIsDateFilterApplied(false);
      setShowCustomCalendar(true);
    } else {
      const { from, to } = pickPresetRange(val);
      setAppliedFrom(from);
      setAppliedTo(to);
      setIsDateFilterApplied(false);
      setShowCustomCalendar(false);
    }
  };

  const handleDateRangeChange = (which, val) => {
    if (!val) return;
    if (val > yesterdayIso) return; // clamp to yesterday
    if (which === 'from') {
      setCustomFromDate(val);
      if (customToDate && toLocalDate(val) > toLocalDate(customToDate)) setCustomToDate(val);
    } else {
      setCustomToDate(val);
    }
    setIsDateFilterApplied(false);
  };

  const applyDateFilter = () => {
    if (
      customFromDate &&
      customToDate &&
      toLocalDate(customFromDate) <= toLocalDate(customToDate) &&
      toLocalDate(customToDate) <= toLocalDate(yesterdayIso)
    ) {
      setAppliedFrom(customFromDate);
      setAppliedTo(customToDate);
      setIsDateFilterApplied(true);
      setShowCustomCalendar(false);
    }
  };

  const clearDateFilter = () => {
    const { from, to } = pickPresetRange('past7days');
    setCustomFromDate('');
    setCustomToDate('');
    setIsDateFilterApplied(false);
    setDateRange('past7days');
    setShowCustomCalendar(false);
    setAppliedFrom(from);
    setAppliedTo(to);
  };

  // ---- API State ----
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState('');
  const [fdmsStats, setFdmsStats] = useState(null);

  const [countsLoading, setCountsLoading] = useState(false);
  const [countsError, setCountsError] = useState('');
  const [ownedCount, setOwnedCount] = useState(0);
  const [hiredCount, setHiredCount] = useState(0);

  const [txLoading, setTxLoading] = useState(false);
  const [txError, setTxError] = useState('');
  const [vehicleWiseRows, setVehicleWiseRows] = useState([]);

  const [pumpLoading, setPumpLoading] = useState(false);
  const [pumpError, setPumpError] = useState('');
  const [pumpList, setPumpList] = useState([]);

  // ---- Helpers ----
  const parseTerminalForCard = (desc = '') => {
    const s = String(desc || '');
    // Extract DTxx (before '(') and remove spaces (DT 01 -> DT01)
    const idMatch = s.match(/^\s*([A-Za-z0-9 ]+?)(?=\(|$)/);
    let pumpId = idMatch?.[1] ?? (s || 'N/A');
    pumpId = String(pumpId).replace(/\s+/g, '');
    const nameMatch = s.match(/\(([^)]+)\)/);
    const pumpName = nameMatch?.[1] ?? (s || 'N/A');
    return { pumpId, pumpName };
  };

  // ---- Fetch on applied range only (debounced, parallel, cleanup-safe) ----
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        if (cancelled) return;

        setStatsLoading(true);
        setCountsLoading(true);
        setTxLoading(true);
        setPumpLoading(true);
        setStatsError('');
        setCountsError('');
        setTxError('');
        setPumpError('');

        const fromArg = mapDateForApi(appliedFrom);
        const toArg = mapDateForApi(appliedTo);

        const [statsRes, countsRes, txRes, pumpsRes] = await Promise.allSettled([
          getFdmsStats(fromArg, toArg, 'Both'),
          getOwnedHiredCounts(fromArg, toArg),
          fetchFdmsVehicleWise({ fromDate: fromArg, toDate: toArg }),
          fetchPumpStatus({ fromDate: fromArg, toDate: toArg }),
        ]);

        if (cancelled) return;

        // Stats
        if (statsRes.status === 'fulfilled') {
          setFdmsStats(statsRes.value || null);
        } else {
          setFdmsStats(null);
          setStatsError(statsRes.reason?.message || 'Failed to fetch FDMS stats');
        }
        setStatsLoading(false);

        // Counts
        if (countsRes.status === 'fulfilled') {
          const c = countsRes.value || {};
          setOwnedCount(Number(c?.ownedDistinct || 0));
          setHiredCount(Number(c?.hiredDistinct || 0));
        } else {
          setOwnedCount(0);
          setHiredCount(0);
          setCountsError(countsRes.reason?.message || 'Failed to fetch active vehicle counts');
        }
        setCountsLoading(false);

        // Transactions
        if (txRes.status === 'fulfilled') {
          const rows = Array.isArray(txRes.value) ? txRes.value : [];
          setVehicleWiseRows(rows);
        } else {
          setVehicleWiseRows([]);
          setTxError(txRes.reason?.message || 'Failed to fetch vehicle-wise transactions');
        }
        setTxLoading(false);

        // Pumps
        if (pumpsRes.status === 'fulfilled') {
          const rows = Array.isArray(pumpsRes.value) ? pumpsRes.value : [];
          const mapped = rows.map((r) => {
            const { pumpId, pumpName } = parseTerminalForCard(r.terminalDescription || '');
            const tx = Number(r.numberOfTransactions || 0);
            const mcQty = Number(r.masterCardQuantity || 0);
            const mcTx = Number(r.masterCardTransactions || 0);
            const rfQty = Number(r.rfidQuantity || 0);
            const rfTx = Number(r.rfidTransactions || 0);
            return {
              pumpId,
              pumpName,
              project: r.project || 'N/A',
              todayDispensed: Number(r.totalTransQuantity || 0),
              totalTransactions: tx,
              operator: r.operator || 'N/A',
              operatorContact: r.contact || 'N/A',
              masterCardQuantity: mcQty,
              masterCardTransactions: mcTx,
              rfidQuantity: rfQty,
              rfidTransactions: rfTx,
              status: tx > 0 ? 'Active' : 'Idle',
            };
          });
          setPumpList(mapped);
        } else {
          setPumpList([]);
          setPumpError(pumpsRes.reason?.message || 'Failed to fetch pump status');
        }
        setPumpLoading(false);
      } catch (e) {
        if (cancelled) return;
        setStatsLoading(false);
        setCountsLoading(false);
        setTxLoading(false);
        setPumpLoading(false);
      }
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [appliedFrom, appliedTo]);

  // Transactions mapping
  const mappedTransactions = useMemo(() => {
    return vehicleWiseRows.map((r, idx) => {
      const isMaster = String(r?.vehicleLicensePlate || '').toUpperCase() === 'MASTER CARD';
      const vehicleNo = isMaster ? String(r?.additionalEntry ?? 'N/A') : r?.vehicleLicensePlate || 'N/A';
      const { pumpId } = parseTerminalForCard(r?.terminalDescription || '');
      const utcIso = r?.transDateTime || null;
      return {
        _idx: idx,
        vehicleNumber: vehicleNo,
        pump: pumpId, // short id (DT01)
        pumpFull: r?.terminalDescription || 'N/A', // full label for table
        card: isMaster ? 'Master' : 'RFID',
        fuel: Number(r?.totalTransQuantity || 0),
        txTimeUtc: utcIso,
        txTimeIst: toIst(utcIso),
      };
    });
  }, [vehicleWiseRows]);

  // Apply global tag filter (affects KPIs & table; charts show both series)
  const globallyTagFilteredTx = useMemo(() => {
    if (tagFilter === 'rfid') return mappedTransactions.filter((t) => t.card === 'RFID');
    if (tagFilter === 'master') return mappedTransactions.filter((t) => t.card === 'Master');
    return mappedTransactions;
  }, [mappedTransactions, tagFilter]);

  // ---- KPI numbers ----
  const rfQty = Number(fdmsStats?.rfNumber?.totalTransQuantity || 0);
  const rfCount = Number(fdmsStats?.rfNumber?.numberOfTransactions || 0);
  const mcQty = Number(fdmsStats?.mastercard?.totalTransQuantity || 0);
  const mcCount = Number(fdmsStats?.mastercard?.numberOfTransactions || 0);

  const totalsByTag = useMemo(() => {
    if (tagFilter === 'rfid') return { qty: rfQty, count: rfCount };
    if (tagFilter === 'master') return { qty: mcQty, count: mcCount };
    return { qty: rfQty + mcQty, count: rfCount + mcCount };
  }, [rfQty, rfCount, mcQty, mcCount, tagFilter]);

  // Zero-out subtotals based on RFID/Master filter
  const displayRfQty = tagFilter === 'master' ? 0 : rfQty;
  const displayMcQty = tagFilter === 'rfid' ? 0 : mcQty;
  const displayRfCount = tagFilter === 'master' ? 0 : rfCount;
  const displayMcCount = tagFilter === 'rfid' ? 0 : mcCount;

  // Active vehicles headline and subtotals per Owned/Hired filter
  const activeVehiclesDisplay = useMemo(() => {
    if (ownedFilter === 'own') return ownedCount;
    if (ownedFilter === 'hired') return hiredCount;
    return ownedCount + hiredCount;
  }, [ownedFilter, ownedCount, hiredCount]);

  const ownedLabels = { both: 'Both', own: 'Own', hired: 'Hire' };

  // ===== Header =====
  const Header = () => {
    return (
      <>
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Fuel Dispenser Management System</h2>
            <p className="text-sm text-gray-500">Monitor totals, transactions and dispenser status</p>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-3 mb-3 w-full">
          {/* LEFT: Navigation */}
          <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
            {[
              { id: 'dashboard', label: 'Dashboard' },
              { id: 'pumps', label: 'Pump Status' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  preserveScroll(() => setSelectedView(tab.id));
                }}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  selectedView === tab.id ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* MIDDLE: Owned/Hired + Tag pills */}
          <div className="flex items-center gap-3">
            <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
              {['both', 'own', 'hired'].map((v) => (
                <button
                  key={v}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    preserveScroll(() => setOwnedFilter(v));
                  }}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    ownedFilter === v ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {ownedLabels[v]}
                </button>
              ))}
            </div>

            <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
              {['both', 'rfid', 'master'].map((v) => (
                <button
                  key={v}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    preserveScroll(() => setTagFilter(v));
                  }}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    tagFilter === v ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {v === 'both' ? 'Both' : v === 'rfid' ? 'RFID' : 'Master'}
                </button>
              ))}
            </div>
          </div>

          {/* FAR RIGHT: Date select + inline Edit button (when custom applied) */}
          <div className="ml-auto flex items-center gap-2">
            <select
              value={dateRange}
              onChange={(e) => onChangeDateRangeSelect(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white"
            >
              <option value="past7days">Past 7 days</option>
              <option value="past30days">Past 30 days</option>
              <option value="past90days">Past 90 days</option>
              <option value="custom">Custom range…</option>
            </select>

            {dateRange === 'custom' && isDateFilterApplied && (
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  preserveScroll(() => setShowCustomCalendar(true));
                }}
                className="px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-md text-sm font-medium"
              >
                Edit dates
              </button>
            )}
          </div>
        </div>

        <div className="px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700 mb-3">
          📅 Current Range: <span className="font-medium">{appliedFrom} → {appliedTo}</span>
        </div>

        {dateRange === 'custom' && (
          <>
            {showCustomCalendar ? (
              <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
                    <input
                      type="date"
                      value={customFromDate}
                      onChange={(e) => handleDateRangeChange('from', e.target.value)}
                      max={customToDate}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
                    <input
                      type="date"
                      value={customToDate}
                      onChange={(e) => handleDateRangeChange('to', e.target.value)}
                      min={customFromDate || undefined}
                      max={yesterdayIso}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex space-x-3">
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        preserveScroll(() => applyDateFilter());
                      }}
                      disabled={
                        !customFromDate ||
                        !customToDate ||
                        toLocalDate(customFromDate) > toLocalDate(customToDate) ||
                        toLocalDate(customToDate) > toLocalDate(yesterdayIso)
                      }
                      className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      Apply Filter
                    </button>
                    <button
                      type="button"
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        preserveScroll(() => clearDateFilter());
                      }}
                      className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      Clear
                    </button>
                  </div>
                  {isDateFilterApplied && (
                    <div className="flex items-center text-sm text-green-600 font-medium">
                      <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
                      Filter Applied
                    </div>
                  )}
                </div>
              </div>
            ) : isDateFilterApplied ? null : null}
          </>
        )}
      </>
    );
  };

  // ---- KPI Cards ----
  const Kpis = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6 mb-6">
      {/* Total Fuel */}
      <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg text-white p-4 lg:p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-blue-100 text-sm font-medium">Total Fuel Dispensed</p>
            <div className="flex items-center space-x-2 mt-2">
              <p className="text-2xl lg:text-3xl font-bold">{Number(totalsByTag.qty || 0).toLocaleString()} L</p>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs lg:text-sm">
              <div className="text-blue-200">RFID: {displayRfQty.toLocaleString()} L</div>
              <div className="text-blue-200">Master: {displayMcQty.toLocaleString()} L</div>
            </div>
          </div>
          <div className="w-12 h-12 lg:w-16 lg:h-16 bg-blue-400 bg-opacity-30 rounded-xl flex items-center justify-center ml-4">
            <Fuel className="w-6 h-6 lg:w-8 lg:h-8" />
          </div>
        </div>
      </div>

      {/* Active Vehicles */}
      <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg text-white p-4 lg:p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-green-100 text-sm font-medium">Active Vehicles</p>
            <p className="text-2xl lg:text-3xl font-bold mt-2">{activeVehiclesDisplay}</p>
            <div className="mt-3 text-xs lg:text-sm space-y-1">
              <div className="text-green-200">Own: {ownedCount}</div>
              <div className="text-green-200">Hire: {hiredCount}</div>
            </div>
          </div>
          <div className="w-12 h-12 lg:w-16 lg:h-16 bg-green-400 bg-opacity-30 rounded-xl flex items-center justify-center ml-4">
            <Truck className="w-6 h-6 lg:w-8 lg:h-8" />
          </div>
        </div>
      </div>

      {/* Total Transactions */}
      <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg text-white p-4 lg:p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-purple-100 text-sm font-medium">Total Transactions</p>
            <p className="text-2xl lg:text-3xl font-bold mt-2">{Number(totalsByTag.count || 0).toLocaleString()}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs lg:text-sm">
              <div className="text-purple-200">RFID: {displayRfCount.toLocaleString()}</div>
              <div className="text-purple-200">Master: {displayMcCount.toLocaleString()}</div>
            </div>
          </div>
          <div className="w-12 h-12 lg:w-16 lg:h-16 bg-purple-400 bg-opacity-30 rounded-xl flex items-center justify-center ml-4">
            <Activity className="w-6 h-6 lg:w-8 lg:h-8" />
          </div>
        </div>
      </div>
    </div>
  );

  // ======== Charts (values via datalabels) ========
  const ChartsSection = React.memo(function ChartsSection() {
    // Prepare pump-wise arrays (numeric-aware sort)
    const { labels, rfidQtyArr, masterQtyArr, rfidTxArr, masterTxArr } = useMemo(() => {
      const sorted = [...pumpList].sort((a, b) =>
        String(a.pumpId).localeCompare(String(b.pumpId), undefined, { numeric: true })
      );
      return {
        labels: sorted.map((p) => p.pumpId || 'N/A'),
        rfidQtyArr: sorted.map((p) => Number(p.rfidQuantity || 0)),
        masterQtyArr: sorted.map((p) => Number(p.masterCardQuantity || 0)),
        rfidTxArr: sorted.map((p) => Number(p.rfidTransactions || 0)),
        masterTxArr: sorted.map((p) => Number(p.masterCardTransactions || 0)),
      };
    }, [pumpList]);

    const totalRFIDQty = useMemo(() => rfidQtyArr?.reduce((s, v) => s + v, 0) || 0, [rfidQtyArr]);
    const totalMasterQty = useMemo(() => masterQtyArr?.reduce((s, v) => s + v, 0) || 0, [masterQtyArr]);
    const totalRFIDTx = useMemo(() => rfidTxArr?.reduce((s, v) => s + v, 0) || 0, [rfidTxArr]);
    const totalMasterTx = useMemo(() => masterTxArr?.reduce((s, v) => s + v, 0) || 0, [masterTxArr]);

    const qtyBarData = useMemo(
      () => ({
        labels,
        datasets: [
          {
            label: 'RFID Dispensed (L)',
            data: rfidQtyArr,
            backgroundColor: 'rgba(99, 102, 241, 0.8)',
            borderColor: 'rgba(99, 102, 241, 1)',
            borderWidth: 1,
          },
          {
            label: 'Master Dispensed (L)',
            data: masterQtyArr,
            backgroundColor: 'rgba(168, 85, 247, 0.8)',
            borderColor: 'rgba(168, 85, 247, 1)',
            borderWidth: 1,
          },
        ],
      }),
      [labels, rfidQtyArr, masterQtyArr]
    );

    const txBarData = useMemo(
      () => ({
        labels,
        datasets: [
          {
            label: 'RFID Transactions',
            data: rfidTxArr,
            backgroundColor: 'rgba(34, 197, 94, 0.8)',
            borderColor: 'rgba(34, 197, 94, 1)',
            borderWidth: 1,
          },
          {
            label: 'Master Transactions',
            data: masterTxArr,
            backgroundColor: 'rgba(239, 68, 68, 0.8)',
            borderColor: 'rgba(239, 68, 68, 1)',
            borderWidth: 1,
          },
        ],
      }),
      [labels, rfidTxArr, masterTxArr]
    );

    // Datalabels: clamp to canvas; show value+percent for Qty bars
    const datalabelsBarQty = useMemo(
      () => ({
        anchor: 'end',
        align: 'end',
        offset: 6,
        color: '#111827',
        font: { weight: '600' },
        clip: false,
        clamp: true,
        formatter: (value, ctx) => {
          if (!value) return '';
          const idx = ctx.dataIndex;
          const datasets = ctx.chart.data.datasets || [];
          const total = datasets.reduce((sum, ds) => sum + (Number(ds.data?.[idx]) || 0), 0);
          const pct = total ? Math.round((value / total) * 100) : 0;
          return `${value.toLocaleString()} (${pct}%)`;
        },
      }),
      []
    );

    const datalabelsBarTx = useMemo(
      () => ({
        anchor: 'end',
        align: 'end',
        offset: 6,
        color: '#111827',
        font: { weight: '600' },
        clip: false,
        clamp: true,
        formatter: (value) => (value > 0 ? value.toLocaleString() : ''),
      }),
      []
    );

    const datalabelsPie = useMemo(
      () => ({
        color: '#111827',
        font: { weight: '600' },
        formatter: (value, ctx) => {
          const data = ctx.dataset?.data || [];
          const sum = data.reduce((s, v) => s + (Number(v) || 0), 0);
          const pct = sum ? Math.round((value / sum) * 100) : 0;
          return `${value.toLocaleString()} (${pct}%)`;
        },
      }),
      []
    );

    const baseBarOptions = useMemo(
      () => ({
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top' },
          title: { display: true, text: 'Pump-wise Dispensed / Transactions' },
          tooltip: { mode: 'index', intersect: false },
        },
        layout: { padding: { top: 24, right: 8 } },
        scales: { y: { beginAtZero: true, ticks: { padding: 6 } } },
      }),
      []
    );

    const pieQtyData = useMemo(
      () => ({
        labels: ['RFID', 'Master'],
        datasets: [
          {
            data: [totalRFIDQty, totalMasterQty],
            backgroundColor: ['rgba(99, 102, 241, 0.8)', 'rgba(168, 85, 247, 0.8)'],
            borderColor: ['rgba(99, 102, 241, 1)', 'rgba(168, 85, 247, 1)'],
            borderWidth: 1,
          },
        ],
      }),
      [totalRFIDQty, totalMasterQty]
    );

    const pieTxData = useMemo(
      () => ({
        labels: ['RFID', 'Master'],
        datasets: [
          {
            data: [totalRFIDTx, totalMasterTx],
            backgroundColor: ['rgba(34, 197, 94, 0.8)', 'rgba(239, 68, 68, 0.8)'],
            borderColor: ['rgba(34, 197, 94, 1)', 'rgba(239, 68, 68, 1)'],
            borderWidth: 1,
          },
        ],
      }),
      [totalRFIDTx, totalMasterTx]
    );

    const qtyBarRef = useRef(null);
    const txBarRef = useRef(null);

    const onQtyBarClick = (e) => {
      const els = getElementAtEvent(qtyBarRef.current, e);
      if (els && els.length) {
        const idx = els[0].index; // keep as-is per your current usage
        const label = labels[idx];
        if (label) {
          preserveScroll(() => setPumpFilter(label));
        }
      }
    };

    const onTxBarClick = (e) => {
      const els = getElementAtEvent(txBarRef.current, e);
      if (els && els.length) {
        const idx = els[0].index;
        const label = labels[idx];
        if (label) {
          preserveScroll(() => setPumpFilter(label));
        }
      }
    };

    // Dynamic height based on number of pumps to avoid label overlap
    const dynamicHeight = Math.min(Math.max(360, (labels?.length || 0) * 28), 720);

    return (
      <div className="grid grid-cols-1 2xl:grid-cols-3 gap-6 mb-8">
        {/* Bar: Dispensed per pump */}
        <div className="2xl:col-span-2 bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Pump-wise Fuel Dispensed (RFID vs Master)</h3>
          <div style={{ height: dynamicHeight }}>
            <Bar
              ref={qtyBarRef}
              data={qtyBarData}
              options={{
                ...baseBarOptions,
                plugins: {
                  ...baseBarOptions.plugins,
                  title: { display: true, text: 'Fuel Dispensed by Pump (L)' },
                  datalabels: datalabelsBarQty,
                },
              }}
              onClick={onQtyBarClick}
            />
          </div>
          <p className="mt-2 text-xs text-gray-500">Tip: Click a bar to filter the Live Transaction Feed by that pump.</p>
        </div>

        {/* Pie: Overall share (Quantity) */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Overall Share — Fuel Dispensed</h3>
          <div style={{ height: 320 }}>
            <Pie
              data={pieQtyData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' }, datalabels: datalabelsPie },
              }}
            />
          </div>
        </div>

        {/* Bar: Transactions per pump */}
        <div className="2xl:col-span-2 bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Pump-wise Transactions (RFID vs Master)</h3>
          <div style={{ height: dynamicHeight }}>
            <Bar
              ref={txBarRef}
              data={txBarData}
              options={{
                ...baseBarOptions,
                plugins: {
                  ...baseBarOptions.plugins,
                  title: { display: true, text: 'Transactions by Pump' },
                  datalabels: datalabelsBarTx,
                },
              }}
              onClick={onTxBarClick}
            />
          </div>
          <p className="mt-2 text-xs text-gray-500">Tip: Click a bar to filter the Live Transaction Feed by that pump.</p>
        </div>

        {/* Pie: Overall share (Transactions) */}
        <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-semibold text-gray-800 mb-3">Overall Share — Transactions</h3>
          <div style={{ height: 320 }}>
            <Pie
              data={pieTxData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { position: 'bottom' }, datalabels: datalabelsPie },
              }}
            />
          </div>
        </div>
      </div>
    );
  });

  // ---- Live Transactions (toolbar OUTSIDE card + table card) ----
  const TransactionsTable = () => {
    const [sortOrder, setSortOrder] = useState('desc');
    const [page, setPage] = useState(1);
    const pageSize = 10;

    // NEW: vehicle-number-only search
    const [vehicleSearch, setVehicleSearch] = useState('');

    // Export modal state
    const [showExportModal, setShowExportModal] = useState(false);
    const [selectedExportFormat, setSelectedExportFormat] = useState('csv');
    const [isExporting, setIsExporting] = useState(false);

    // Pump options derived from pumpList so pills show clean DTxx and remain stable
    const pumpOptions = useMemo(() => {
      const ids = (pumpList || []).map((p) => String(p.pumpId)).filter(Boolean);
      const uniq = Array.from(new Set(ids));
      uniq.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
      return ['all', ...uniq];
    }, [pumpList]);

    // If current pumpFilter isn’t in options (e.g., after refresh), fall back to 'all'
    useEffect(() => {
      if (pumpFilter !== 'all' && !pumpOptions.includes(pumpFilter)) {
        setPumpFilter('all');
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [pumpOptions]);

    const tableFiltered = useMemo(() => {
      let rows = globallyTagFilteredTx;

      // vehicle number search (case-insensitive substring)
      const term = vehicleSearch.trim().toLowerCase();
      if (term) {
        rows = rows.filter((r) => (r.vehicleNumber || '').toLowerCase().includes(term));
      }

      if (pumpFilter !== 'all') {
        rows = rows.filter((r) => (r.pump || '').toUpperCase() === pumpFilter.toUpperCase());
      }
      rows = [...rows].sort((a, b) =>
        sortOrder === 'asc' ? (a.fuel || 0) - (b.fuel || 0) : (b.fuel || 0) - (a.fuel || 0)
      );
      return rows;
    }, [globallyTagFilteredTx, pumpFilter, sortOrder, vehicleSearch]);

    const totalRows = tableFiltered.length;
    const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
    const currentPage = Math.min(page, totalPages);
    const startIdx = (currentPage - 1) * pageSize;
    const pagedRows = tableFiltered.slice(startIdx, startIdx + pageSize);

    const toggleSort = () => setSortOrder((s) => (s === 'asc' ? 'desc' : 'asc'));

    // --- Export helpers ---
    const downloadFile = (blob, filename) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    };

    const exportToCSV = (data, filename) => {
      const headers = ['S.No', 'Vehicle Number', 'Date & Time (IST)', 'Pump', 'Card Used', 'Fuel Filled (L)'];
      const csvRows = [headers.join(',')];
      data.forEach((item, i) => {
        const row = [
          i + 1,
          `"${String(item.vehicleNumber || 'N/A').replace(/"/g, '""')}"`,
          `"${String(item.txTimeIst || 'N/A').replace(/"/g, '""')}"`,
          `"${String(item.pumpFull || 'N/A').replace(/"/g, '""')}"`,
          item.card || 'N/A',
          Number(item.fuel || 0),
        ];
        csvRows.push(row.join(','));
      });
      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      downloadFile(blob, filename);
    };

    const exportToHTML = (data, filename) => {
      const rowsHtml = data
        .map(
          (d, i) => `
          <tr>
            <td>${i + 1}</td>
            <td>${d.vehicleNumber || 'N/A'}</td>
            <td>${d.txTimeIst || 'N/A'}</td>
            <td>${d.pumpFull || 'N/A'}</td>
            <td>${d.card || 'N/A'}</td>
            <td>${Number(d.fuel || 0).toLocaleString()}</td>
          </tr>`
        )
        .join('');

      const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>FDMS Transactions</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 20px; }
    h1 { color: #4f46e5; text-align: center; }
    .header-info { background: #eef2ff; padding: 12px 16px; border: 1px solid #c7d2fe; border-radius: 8px; }
    table { width: 100%; border-collapse: collapse; margin-top: 16px; }
    th, td { border: 1px solid #e5e7eb; padding: 8px; text-align: left; }
    th { background: #4f46e5; color: white; }
    tr:nth-child(even) { background: #f9fafb; }
  </style>
</head>
<body>
  <h1>FDMS Transactions</h1>
  <div class="header-info">
    <p><strong>Report Generated:</strong> ${new Date().toLocaleString()}</p>
    <p><strong>Date Range:</strong> ${appliedFrom} to ${appliedTo}</p>
    <p><strong>Total Records:</strong> ${data.length}</p>
  </div>
  <table>
    <thead>
      <tr>
        <th>S.No</th>
        <th>Vehicle Number</th>
        <th>Date & Time (IST)</th>
        <th>Pump</th>
        <th>Card Used</th>
        <th>Fuel Filled (L)</th>
      </tr>
    </thead>
    <tbody>
      ${rowsHtml}
    </tbody>
  </table>
</body>
</html>`;
      const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
      downloadFile(blob, filename);
    };

    const exportToXLS = async (data, filename) => {
      try {
        const XLSX = await import('xlsx');
        const sheet = [
          ['FDMS Transactions'],
          [`Report Generated: ${new Date().toLocaleString()}`],
          [`Date Range: ${appliedFrom} to ${appliedTo}`],
          [`Total Records: ${data.length}`],
          [],
          ['S.No', 'Vehicle Number', 'Date & Time (IST)', 'Pump', 'Card Used', 'Fuel Filled (L)'],
          ...data.map((d, i) => [
            i + 1,
            d.vehicleNumber || 'N/A',
            d.txTimeIst || 'N/A',
            d.pumpFull || 'N/A',
            d.card || 'N/A',
            Number(d.fuel || 0),
          ]),
        ];
        const ws = XLSX.utils.aoa_to_sheet(sheet);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'FDMS');
        XLSX.writeFile(wb, filename);
      } catch (err) {
        console.error('XLS export error:', err);
        alert('XLS export failed. Please install: npm install xlsx');
      }
    };

    const handleExport = async () => {
      if (tableFiltered.length === 0) {
        alert('No data available to export.');
        return;
      }
      setIsExporting(true);
      try {
        const exportData = tableFiltered.slice(0, MAX_EXPORT_ROWS);
        const stamp = safeStamp();
        let filename = `fdms-transactions_${appliedFrom}_${appliedTo}_${stamp}`;
        if (selectedExportFormat === 'csv') {
          filename += '.csv';
          exportToCSV(exportData, filename);
        } else if (selectedExportFormat === 'html') {
          filename += '.html';
          exportToHTML(exportData, filename);
        } else if (selectedExportFormat === 'xls') {
          filename += '.xlsx';
          await exportToXLS(exportData, filename);
        }
        alert(`Export completed successfully! File: ${filename}`);
        setShowExportModal(false);
      } catch (e) {
        console.error('Export error:', e);
        alert('Export failed: ' + e.message);
      } finally {
        setIsExporting(false);
      }
    };

    const ExportModal = () => (
      <div className={`fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 ${showExportModal ? 'block' : 'hidden'}`}>
        <div className="bg-white rounded-lg p-6 w-96 max-w-md mx-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Data</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Select Export Format:</label>
              <div className="space-y-2">
                {[
                  { value: 'csv', label: 'CSV (Excel Compatible)', icon: '📊' },
                  { value: 'xls', label: 'Excel (.xlsx)', icon: '📈' },
                  { value: 'html', label: 'HTML Report', icon: '🌐' },
                ].map((format) => (
                  <label key={format.value} className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="radio"
                      value={format.value}
                      checked={selectedExportFormat === format.value}
                      onChange={(e) => setSelectedExportFormat(e.target.value)}
                      className="text-purple-600 focus:ring-purple-500"
                    />
                    <span className="text-sm">{format.icon} {format.label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-700"><strong>Records to export:</strong> {Math.min(tableFiltered.length, MAX_EXPORT_ROWS)}</p>
              <p className="text-xs text-blue-600 mt-1">Date Range: {appliedFrom} to {appliedTo}</p>
            </div>
          </div>
          <div className="flex space-x-3 mt-6">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleExport();
              }}
              disabled={isExporting}
              className="flex-1 px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm font-medium flex items-center justify-center space-x-2"
            >
              {isExporting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>Exporting...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Export</span>
                </>
              )}
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowExportModal(false);
              }}
              disabled={isExporting}
              className="px-4 py-2 bg-gray-500 hover:bg-gray-600 text-white rounded-lg transition-colors text-sm font-medium"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );

    return (
      <>
        {/* Toolbar OUTSIDE the table card */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3 flex-wrap">
            <h3 className="text-base font-semibold text-gray-900">Live Transaction Feed</h3>

            {/* Pump filter pills */}
            <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1 overflow-x-auto">
              {pumpOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onMouseDown={(e) => e.preventDefault()} // keep focus; prevents scroll jumps
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    preserveScroll(() => {
                      setPumpFilter(opt);
                      setPage(1);
                    });
                  }}
                  className={`px-3 py-2 rounded-md text-sm font-medium flex-shrink-0 transition-colors ${
                    pumpFilter === opt ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {opt === 'all' ? 'All' : opt}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Vehicle number search */}
            <div className="relative">
              <input
                type="text"
                value={vehicleSearch}
                onChange={(e) => {
                  setVehicleSearch(e.target.value);
                  setPage(1); // reset paging when searching
                }}
                placeholder="Search vehicle number…"
                className="w-56 px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
              {vehicleSearch && (
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setVehicleSearch('');
                    setPage(1);
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  aria-label="Clear search"
                  title="Clear"
                >
                  ×
                </button>
              )}
            </div>

            {/* Export button */}
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setShowExportModal(true);
              }}
              disabled={txLoading || tableFiltered.length === 0}
              className="flex items-center space-x-2 px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm font-medium"
            >
              <Download className="w-4 h-4" />
              <span>Export ({Math.min(tableFiltered.length, MAX_EXPORT_ROWS)})</span>
            </button>
          </div>
        </div>

        {/* Table card */}
        <div className="bg-white border border-gray-200 rounded-lg overflow-hidden mb-8">
          <ExportModal />

          {txLoading && (
            <div className="p-4"><LoadingSpinner label="Loading transactions..." /></div>
          )}
          {txError && (
            <div className="m-4 p-3 rounded border border-red-200 text-red-700 bg-red-50">{txError}</div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">S.No</th>
                  <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Vehicle Number</th>
                  <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Date & Time (IST)</th>
                  <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Pump</th>
                  <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">Card</th>
                  <th
                    className="px-3 sm:px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      preserveScroll(() => toggleSort());
                    }}
                  >
                    <div className="flex items-center justify-end space-x-1">
                      <span>Fuel Filled (L)</span>
                      <ArrowUpDown className="w-3 h-3" />
                      <span className="text-[10px] text-gray-500">{sortOrder === 'asc' ? 'Asc' : 'Desc'}</span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pagedRows.map((r, i) => (
                  <tr key={`${r._idx}-${i}`} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-3 sm:px-6 py-4">{startIdx + i + 1}</td>
                    <td className="px-3 sm:px-6 py-4 text-gray-900 font-medium">{r.vehicleNumber || 'N/A'}</td>
                    <td className="px-3 sm:px-6 py-4 text-gray-700">{r.txTimeIst || 'N/A'}</td>
                    <td className="px-3 sm:px-6 py-4 text-left">
                      <span className="text-sm text-gray-900">{r.pumpFull || 'N/A'}</span>
                    </td>
                    <td className="px-3 sm:px-6 py-4 text-center">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${
                          r.card === 'RFID' ? 'bg-indigo-100 text-indigo-800' : 'bg-purple-100 text-purple-800'
                        }`}
                      >
                        {r.card || 'N/A'}
                      </span>
                    </td>
                    <td className="px-3 sm:px-6 py-4 text-right">
                      <div className="text-sm font-semibold text-gray-900">{Number(r.fuel || 0).toLocaleString()}</div>
                    </td>
                  </tr>
                ))}
                {!txLoading && !txError && pagedRows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-sm text-gray-500">No transactions for current filters.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <div className="text-xs text-gray-600">
              Showing {(pagedRows.length && startIdx + 1) || 0}–{Math.min(startIdx + pagedRows.length, totalRows)} of {totalRows}
            </div>
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  preserveScroll(() => setPage((p) => Math.max(1, p - 1)));
                }}
                disabled={currentPage === 1}
                className="px-3 py-1.5 text-sm rounded-md border disabled:opacity-50 bg-white hover:bg-gray-50"
              >
                Prev
              </button>
              <span className="text-sm text-gray-700">Page {currentPage} of {totalPages}</span>
              <button
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  preserveScroll(() => setPage((p) => Math.min(totalPages, p + 1)));
                }}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 text-sm rounded-md border disabled:opacity-50 bg-white hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </>
    );
  };

  // ---- Pump Status (export uses applied range) ----
  const PumpStatus = () => {
    const downloadFile = (blob, filename) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    };

    const exportPumpsToHTML = () => {
      if (!pumpList || pumpList.length === 0) {
        alert('No pump data to export.');
        return;
      }
      const cardHtml = pumpList
        .map(
          (pump) => `
        <div style="border:1px solid #e5e7eb;border-radius:16px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.06);">
          <div style="padding:16px 20px;background:linear-gradient(90deg,#6366f1,#8b5cf6);color:white;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <div>
                <div style="font-size:12px;opacity:.9;">Pump</div>
                <div style="font-size:20px;font-weight:800;letter-spacing:.02em;">${pump.pumpId ?? ''}</div>
                <div style="font-size:11px;opacity:.9;margin-top:4px;">${pump.pumpName ?? ''}</div>
              </div>
            </div>
          </div>
          <div style="padding:20px;">
            <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;">
              <div style="background:#eef2ff;border:1px solid #e0e7ff;border-radius:12px;padding:12px;">
                <div style="font-size:12px;color:#3730a3;">Dispensed (range)</div>
                <div style="font-size:18px;font-weight:800;color:#111827;margin-top:4px;">${Number(pump.todayDispensed||0).toLocaleString()} L</div>
                <div style="margin-top:8px;font-size:12px;color:#1f2937;">
                  <div style="display:flex;justify-content:space-between;"><span>RFID</span><span style="font-weight:600;">${Number(pump.rfidQuantity||0).toLocaleString()} L</span></div>
                  <div style="display:flex;justify-content:space-between;"><span>Master</span><span style="font-weight:600;">${Number(pump.masterCardQuantity||0).toLocaleString()} L</span></div>
                </div>
              </div>
              <div style="background:#f3e8ff;border:1px solid #e9d5ff;border-radius:12px;padding:12px;">
                <div style="font-size:12px;color:#6b21a8;">Transactions</div>
                <div style="font-size:18px;font-weight:800;color:#111827;margin-top:4px;">${Number(pump.totalTransactions||0)}</div>
                <div style="margin-top:8px;font-size:12px;color:#1f2937;">
                  <div style="display:flex;justify-content:space-between;"><span>RFID</span><span style="font-weight:600;">${Number(pump.rfidTransactions||0)}</span></div>
                  <div style="display:flex;justify-content:space-between;"><span>Master</span><span style="font-weight:600;">${Number(pump.masterCardTransactions||0)}</span></div>
                </div>
              </div>
            </div>

            <div style="margin-top:12px;font-size:13px;color:#374151;">
              <div style="display:flex;justify-content:space-between;"><span>Project</span><span style="font-weight:600;color:#111827;">${pump.project ?? 'N/A'}</span></div>
              <div style="display:flex;justify-content:space-between;"><span>Operator</span><span style="font-weight:600;color:#111827;">${pump.operator ?? 'N/A'}</span></div>
              <div style="display:flex;justify-content:space-between;"><span>Contact</span><span style="font-weight:600;color:#1d4ed8;">${pump.operatorContact ?? 'N/A'}</span></div>
            </div>
          </div>
        </div>
      `
        )
        .join('');

      const html = `<!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8" />
    <title>FDMS Pump Status</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      body { font-family: Arial, sans-serif; margin: 20px; background:#f8fafc; }
      h1 { color:#111827; font-size:22px; margin:0 0 8px 0; }
      .sub { color:#4b5563; font-size:13px; }
      .grid { display:grid; grid-template-columns:repeat(1,minmax(0,1fr)); gap:20px; margin-top:16px; }
      @media(min-width:768px){ .grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
      @media(min-width:1024px){ .grid { grid-template-columns:repeat(3,minmax(0,1fr)); } }
      @media(min-width:1280px){ .grid { grid-template-columns:repeat(4,minmax(0,1fr)); } }
      .header-info { background:#eef2ff; border:1px solid #c7d2fe; border-radius:8px; padding:10px 14px; display:flex; flex-wrap:wrap; gap:10px; }
      .header-info span { margin-right:16px; color:#3730a3; font-size:12px; }
    </style>
  </head>
  <body>
    <h1>FDMS Pump Status</h1>
    <div class="header-info">
      <span><strong>Report Generated:</strong> ${new Date().toLocaleString()}</span>
      <span><strong>Date Range:</strong> ${appliedFrom} to ${appliedTo}</span>
      <span><strong>Total Pumps:</strong> ${pumpList.length}</span>
    </div>
    <div class="grid">
      ${cardHtml}
    </div>
  </body>
  </html>`;
      const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
      const filename = `fdms-pumps_${appliedFrom}_${appliedTo}_${safeStamp()}.html`;
      downloadFile(blob, filename);
    };

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-end">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setTimeout(exportPumpsToHTML, 0);
            }}
            disabled={pumpLoading || (pumpList?.length ?? 0) === 0}
            className="px-4 py-2 bg-green-500 hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg transition-colors text-sm font-medium flex items-center"
          >
            <Download className="w-4 h-4 mr-2" />
            Export Pumps (HTML)
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {pumpLoading ? (
            <div className="col-span-full"><LoadingSpinner label="Loading pump status..." /></div>
          ) : pumpError ? (
            <div className="col-span-full p-4 bg-red-50 text-red-700 rounded-lg border border-red-200">{pumpError}</div>
          ) : (pumpList?.length ?? 0) === 0 ? (
            <div className="col-span-full p-8 text-center bg-white rounded-xl border border-gray-100">
              <p className="text-gray-600">No data for the selected date range.</p>
            </div>
          ) : (
            pumpList.map((pump) => (
              <div key={`${pump.pumpId}-${pump.pumpName}`} className="rounded-2xl overflow-hidden border border-gray-200 bg-white shadow-sm hover:shadow-xl transition-shadow">
                <div className="px-5 py-4 bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm opacity-90">Pump</div>
                      <div className="text-xl font-bold tracking-wide">{pump.pumpId}</div>
                      <div className="text-xs opacity-90 mt-1">{pump.pumpName}</div>
                    </div>
                  </div>
                </div>

                <div className="p-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3">
                      <div className="text-xs text-indigo-700">Dispensed (range)</div>
                      <div className="text-lg font-bold text-indigo-900 mt-1">{Number(pump.todayDispensed || 0).toLocaleString()} L</div>
                      <div className="mt-2 text-xs text-indigo-800 space-y-1">
                        <div className="flex justify-between">
                          <span>RFID</span>
                          <span className="font-medium">{Number(pump.rfidQuantity || 0).toLocaleString()} L</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Master</span>
                          <span className="font-medium">{Number(pump.masterCardQuantity || 0).toLocaleString()} L</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-purple-50 border border-purple-100 rounded-xl p-3">
                      <div className="text-xs text-purple-700">Transactions</div>
                      <div className="text-lg font-bold text-purple-900 mt-1">{Number(pump.totalTransactions || 0)}</div>
                      <div className="mt-2 text-xs text-purple-800 space-y-1">
                        <div className="flex justify-between">
                          <span>RFID</span>
                          <span className="font-medium">{Number(pump.rfidTransactions || 0)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Master</span>
                          <span className="font-medium">{Number(pump.masterCardTransactions || 0)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Project</span>
                      <span className="font-medium text-gray-900">{pump.project}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Operator</span>
                      <span className="font-medium text-gray-900">{pump.operator}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Contact</span>
                      <span className="font-medium text-blue-600">{pump.operatorContact}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen"
      onKeyDownCapture={(e) => {
        // Safety net: stop Enter bubbling to any outer <form> (prevents reload-ish jumps)
        if (e.key === 'Enter') e.stopPropagation();
      }}
    >
      {/* Header with global filters & nav pills */}
      <div className="max-w-8xl mx-auto px-5 pt-6">
        <Header />
        {(statsError || countsError) && (
          <div className="mb-4">
            {statsError && <div className="mb-2 p-3 rounded border border-red-200 text-red-700 bg-red-50">{statsError}</div>}
            {countsError && <div className="p-3 rounded border border-red-200 text-red-700 bg-red-50">{countsError}</div>}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="max-w-8xl mx-auto px-5 pb-10">
        {(statsLoading || countsLoading) ? <LoadingSpinner label="Loading summary..." /> : <Kpis />}

        {/* Charts under summary cards (dashboard only) */}
        {selectedView === 'dashboard' && (
          pumpLoading ? (
            <div className="mb-6"><LoadingSpinner label="Preparing charts..." /></div>
          ) : pumpError ? (
            <div className="mb-6 p-3 rounded border border-red-200 text-red-700 bg-red-50">{pumpError}</div>
          ) : (pumpList?.length ?? 0) > 0 ? (
            <ChartsSection />
          ) : null
        )}

        {selectedView === 'dashboard' && <TransactionsTable />}
        {selectedView === 'pumps' && <PumpStatus />}
      </div>
    </div>
  );
};

export default FDMSNew;
