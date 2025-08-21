import React, { useState, useEffect, useMemo } from 'react';
import {
  Fuel, Truck, Activity, Clock,
  ArrowUpDown, Download
} from 'lucide-react';

import LoadingSpinner from '../LoadingSpinner/LoadingSpinner';

import {
  fetchPumpStatus,
  getFdmsStats,
  fetchFdmsVehicleWise,
  getOwnedHiredCounts,
} from '../Api/FuelApi';

/**
 * FDMS Page (Refined)
 * - Default view: Dashboard
 * - Global filters: date range + Own/Hire (Both|Own|Hire) + Tag (Both|RFID|Master), all side-by-side
 * - Navigation as pills: Dashboard | Pump Status (same pill style as filters)
 * - Dashboard = KPIs + Live Transactions (table)
 * - Pump Status = pump cards only (no overview box, no transactions)
 */

const FDMSNew = () => {
  // ---- Global filters ----
  const [dateRange, setDateRange] = useState('past7days'); // 'past7days' | 'past30days' | 'past90days' | 'custom'
  const [showCustomCalendar, setShowCustomCalendar] = useState(false);
  const [customFromDate, setCustomFromDate] = useState('');
  const [customToDate, setCustomToDate] = useState('');
  const [isDateFilterApplied, setIsDateFilterApplied] = useState(false);

  const [ownedFilter, setOwnedFilter] = useState('both');  // both | own | hired
  const [tagFilter, setTagFilter] = useState('both');      // both | rfid | master

  // ---- Navigation (pills like global filters) ----
  const [selectedView, setSelectedView] = useState('dashboard'); // 'dashboard' | 'pumps'

  // ---- Date range helpers ----
  const iso = (d) => d.toISOString().split('T')[0];
  const pickPresetRange = (preset) => {
    const today = new Date();
    const start = new Date(today);
    if (preset === 'past7days') start.setDate(start.getDate() - 7);
    else if (preset === 'past30days') start.setDate(start.getDate() - 30);
    else if (preset === 'past90days') start.setDate(start.getDate() - 90);
    return { from: iso(start), to: iso(today) };
  };
  const getEffectiveRange = () => {
    if (dateRange === 'custom' && isDateFilterApplied && customFromDate && customToDate) {
      return { effectiveFrom: customFromDate, effectiveTo: customToDate };
    }
    const { from, to } = pickPresetRange(dateRange);
    return { effectiveFrom: from, effectiveTo: to };
  };
  const { effectiveFrom, effectiveTo } = getEffectiveRange();

  const onChangeDateRangeSelect = (val) => {
    setDateRange(val);
    if (val !== 'custom') {
      setShowCustomCalendar(false);
      setIsDateFilterApplied(false);
    }
  };
  const handleDateRangeChange = (which, val) => {
    if (which === 'from') setCustomFromDate(val);
    if (which === 'to') setCustomToDate(val);
    setIsDateFilterApplied(false);
  };
  const applyDateFilter = () => {
    if (customFromDate && customToDate && new Date(customFromDate) <= new Date(customToDate)) {
      setIsDateFilterApplied(true);
      setShowCustomCalendar(false);
    }
  };
  const clearDateFilter = () => {
    setCustomFromDate('');
    setCustomToDate('');
    setIsDateFilterApplied(false);
    setDateRange('past7days');
    setShowCustomCalendar(false);
  };

  // ---- API State ----
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState('');
  const [fdmsStats, setFdmsStats] = useState(null); // { rfNumber: {totalTransQuantity, numberOfTransactions}, mastercard: {...} }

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

  // ---- Fetch on global range changes ----
  useEffect(() => {
    const load = async () => {
      // Stats
      setStatsLoading(true);
      setStatsError('');
      try {
        const stats = await getFdmsStats(effectiveFrom, effectiveTo, 'Both');
        setFdmsStats(stats || null);
      } catch (e) {
        setFdmsStats(null);
        setStatsError(e?.message || 'Failed to fetch FDMS stats');
      } finally {
        setStatsLoading(false);
      }

      // Counts (fixed)
      setCountsLoading(true);
      setCountsError('');
      try {
        const c = await getOwnedHiredCounts(effectiveFrom, effectiveTo);
        setOwnedCount(Number(c?.ownedDistinct || 0));
        setHiredCount(Number(c?.hiredDistinct || 0));
      } catch (e) {
        setOwnedCount(0);
        setHiredCount(0);
        setCountsError(e?.message || 'Failed to fetch active vehicle counts');
      } finally {
        setCountsLoading(false);
      }

      // Transactions
      setTxLoading(true);
      setTxError('');
      try {
        const rows = await fetchFdmsVehicleWise({ fromDate: effectiveFrom, toDate: effectiveTo });
        setVehicleWiseRows(Array.isArray(rows) ? rows : []);
      } catch (e) {
        setVehicleWiseRows([]);
        setTxError(e?.message || 'Failed to fetch vehicle-wise transactions');
      } finally {
        setTxLoading(false);
      }

      // Pump Status
      setPumpLoading(true);
      setPumpError('');
      try {
        const res = await fetchPumpStatus({ fromDate: effectiveFrom, toDate: effectiveTo });
        const rows = Array.isArray(res) ? res : [];
        const mapped = rows.map((r) => {
          const { pumpId, pumpName } = parseTerminalForCard(r.terminalDescription || '');
          const tx = Number(r.numberOfTransactions || 0);
          return {
            pumpId,
            pumpName,
            project: r.project || 'N/A',
            todayDispensed: Number(r.totalTransQuantity || 0),
            totalTransactions: tx,
            operator: r.operator || 'N/A',
            operatorContact: r.contact || 'N/A',
            status: tx > 0 ? 'Active' : 'Idle',
          };
        });
        setPumpList(mapped);
      } catch (e) {
        setPumpList([]);
        setPumpError(e?.message || 'Failed to fetch pump status');
      } finally {
        setPumpLoading(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange, isDateFilterApplied, customFromDate, customToDate]);

  // ---- Helpers ----
  const parseTerminalForCard = (desc = '') => {
    // Extract "DT01" from "DT01(BR...)" or normalize "DT 01" -> "DT01"
    const idMatch = desc.match(/^\s*([A-Za-z0-9 ]+?)(?=\(|$)/);
    let pumpId = idMatch ? idMatch[1] : (desc || 'N/A');
    pumpId = pumpId.replace(/\s+/g, ''); // remove spaces (DT 01 -> DT01)
    const nameMatch = desc.match(/\(([^)]+)\)/);
    return {
      pumpId: pumpId || 'N/A',
      pumpName: nameMatch ? nameMatch[1] : (desc || 'N/A'),
    };
  };

  // Transactions mapping
  const mappedTransactions = useMemo(() => {
    return vehicleWiseRows.map((r, idx) => {
      const isMaster = String(r?.vehicleLicensePlate || '').toUpperCase() === 'MASTER CARD';
      const vehicleNo = isMaster ? String(r?.additionalEntry ?? 'N/A') : (r?.vehicleLicensePlate || 'N/A');
      const { pumpId } = parseTerminalForCard(r?.terminalDescription || '');
      return {
        _idx: idx,
        vehicleNumber: vehicleNo,
        pump: pumpId,
        card: isMaster ? 'Master' : 'RFID',
        fuel: Number(r?.totalTransQuantity || 0),
      };
    });
  }, [vehicleWiseRows]);

  // Apply global tag filter
  const globallyTagFilteredTx = useMemo(() => {
    if (tagFilter === 'rfid') return mappedTransactions.filter(t => t.card === 'RFID');
    if (tagFilter === 'master') return mappedTransactions.filter(t => t.card === 'Master');
    return mappedTransactions;
  }, [mappedTransactions, tagFilter]);

  // ---- KPIs (use global filters) ----
  const rfQty = Number(fdmsStats?.rfNumber?.totalTransQuantity || 0);
  const rfCount = Number(fdmsStats?.rfNumber?.numberOfTransactions || 0);
  const mcQty = Number(fdmsStats?.mastercard?.totalTransQuantity || 0);
  const mcCount = Number(fdmsStats?.mastercard?.numberOfTransactions || 0);

  const totalsByTag = useMemo(() => {
    if (tagFilter === 'rfid') return { qty: rfQty, count: rfCount };
    if (tagFilter === 'master') return { qty: mcQty, count: mcCount };
    return { qty: rfQty + mcQty, count: rfCount + mcCount };
  }, [rfQty, rfCount, mcQty, mcCount, tagFilter]);

  const activeVehiclesDisplay = useMemo(() => {
    if (ownedFilter === 'own') return ownedCount;
    if (ownedFilter === 'hired') return hiredCount;
    return ownedCount + hiredCount;
  }, [ownedFilter, ownedCount, hiredCount]);

  // ---- Header (global filters side-by-side) ----
  const Header = () => {
    const totalRecordsCount = totalsByTag.count || 0;

    return (
      <>
        {/* Top line: Title + Date selectors */}
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between mb-4 gap-4">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{selectedView === 'dashboard' ? 'Dashboard' : 'Pump Status'}</h2>
            <p className="text-sm text-gray-500">
              {selectedView === 'dashboard'
                ? 'Monitor totals and recent fuel transactions'
                : 'Monitor dispenser performance across sites'}
            </p>
          </div>

          {/* Date range and pick button inline */}
          <div className="flex items-center gap-3">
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

            {dateRange === 'custom' && !isDateFilterApplied && (
              <button
                onClick={() => setShowCustomCalendar((s) => !s)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
              >
                {showCustomCalendar ? 'Hide calendar' : 'Pick dates'}
              </button>
            )}
          </div>
        </div>

        {/* Second line: All pill groups side-by-side (Owned | Tag | Nav) */}
        <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-3 mb-4">
          <div className="flex flex-wrap items-center gap-3">
            {/* Owned/Hired pill */}
            <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
              {['both', 'own', 'hired'].map((v) => (
                <button
                  key={v}
                  onClick={() => setOwnedFilter(v)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    ownedFilter === v ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {v === 'both' ? 'Both' : v[0].toUpperCase() + v.slice(1)}
                </button>
              ))}
            </div>

            {/* Tag pill */}
            <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
              {['both', 'rfid', 'master'].map((v) => (
                <button
                  key={v}
                  onClick={() => setTagFilter(v)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    tagFilter === v ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {v === 'both' ? 'Both' : v === 'rfid' ? 'RFID' : 'Master'}
                </button>
              ))}
            </div>

            {/* Navigation pill (same style) */}
            <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
              {[
                { id: 'dashboard', label: 'Dashboard' },
                { id: 'pumps', label: 'Pump Status' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedView(tab.id)}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    selectedView === tab.id ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Current range quick info */}
          <div className="px-3 py-2 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
            📅 Current Range: <span className="font-medium">{effectiveFrom} → {effectiveTo}</span>
          </div>
        </div>

        {/* Custom Date Range Picker */}
        {showCustomCalendar && dateRange === 'custom' && (
          <div className="mb-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">From Date</label>
                <input
                  type="date"
                  value={customFromDate}
                  onChange={(e) => handleDateRangeChange('from', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">To Date</label>
                <input
                  type="date"
                  value={customToDate}
                  onChange={(e) => handleDateRangeChange('to', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex space-x-3">
                <button
                  onClick={applyDateFilter}
                  disabled={!customFromDate || !customToDate || new Date(customFromDate) > new Date(customToDate)}
                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
                >
                  Apply Filter
                </button>
                <button
                  onClick={clearDateFilter}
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
        )}

        {/* Totals mini-strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-6">
            <div className="text-sm text-gray-700">
              <span className="font-semibold">Total Fuel:</span> {Number(totalsByTag.qty || 0).toLocaleString()} L
            </div>
            <div className="text-sm text-gray-700">
              <span className="font-semibold">RFID:</span> {rfQty.toLocaleString()} L
            </div>
            <div className="text-sm text-gray-700">
              <span className="font-semibold">Master:</span> {mcQty.toLocaleString()} L
            </div>
          </div>
          <div className="text-sm text-gray-700">
            <span className="font-semibold">Active Vehicles:</span> {activeVehiclesDisplay} &nbsp;
            <span className="text-gray-500">(Own {ownedCount} / Hire {hiredCount})</span>
          </div>
          <div className="flex items-center text-sm text-gray-600">
            <Clock className="w-4 h-4 mr-2 text-gray-500" />
            Data as of: {new Date().toLocaleTimeString()}
          </div>
        </div>
      </>
    );
  };

  // ---- KPI Cards (only on Dashboard) ----
  const Kpis = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6 mb-6">
      {/* Total Fuel */}
      <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg text-white p-4 lg:p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-blue-100 text-sm font-medium">Total Fuel Dispensed</p>
            <div className="flex items-center space-x-2 mt-2">
              <p className="text-2xl lg:text-3xl font-bold">
                {Number(totalsByTag.qty || 0).toLocaleString()} L
              </p>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs lg:text-sm">
              <div className="text-blue-200">RFID: {rfQty.toLocaleString()} L</div>
              <div className="text-blue-200">Master: {mcQty.toLocaleString()} L</div>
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
            <p className="text-2xl lg:text-3xl font-bold mt-2">
              {Number(totalsByTag.count || 0).toLocaleString()}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs lg:text-sm">
              <div className="text-purple-200">RFID: {rfCount}</div>
              <div className="text-purple-200">Master: {mcCount}</div>
            </div>
          </div>
          <div className="w-12 h-12 lg:w-16 lg:h-16 bg-purple-400 bg-opacity-30 rounded-xl flex items-center justify-center ml-4">
            <Activity className="w-6 h-6 lg:w-8 lg:h-8" />
          </div>
        </div>
      </div>
    </div>
  );

  // ---- Live Transactions Table (only on Dashboard) ----
  const TransactionsTable = () => {
    // Local table filters (as requested)
    const [pumpFilter, setPumpFilter] = useState('all');    // all | DT01 | DT02 | DT03 | DT04
    const [cardLocal, setCardLocal] = useState('both');     // both | rfid | master
    const [sortOrder, setSortOrder] = useState('desc');     // asc | desc
    const [page, setPage] = useState(1);
    const pageSize = 10; // fixed

    const pumpOptions = ['all', 'DT01', 'DT02', 'DT03', 'DT04'];

    // Apply table filters on top of global tag filter
    const tableFiltered = useMemo(() => {
      let rows = globallyTagFilteredTx;

      if (pumpFilter !== 'all') {
        rows = rows.filter(r => (r.pump || '').toUpperCase() === pumpFilter.toUpperCase());
      }

      if (cardLocal !== 'both') {
        const target = cardLocal === 'rfid' ? 'RFID' : 'Master';
        rows = rows.filter(r => r.card === target);
      }

      // Sort by fuel
      rows = [...rows].sort((a, b) => {
        const diff = (a.fuel || 0) - (b.fuel || 0);
        return sortOrder === 'asc' ? diff : -diff;
      });

      return rows;
    }, [globallyTagFilteredTx, pumpFilter, cardLocal, sortOrder]);

    const totalRows = tableFiltered.length;
    const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
    const currentPage = Math.min(page, totalPages);
    const startIdx = (currentPage - 1) * pageSize;
    const pagedRows = tableFiltered.slice(startIdx, startIdx + pageSize);

    const toggleSort = () => setSortOrder((s) => (s === 'asc' ? 'desc' : 'asc'));

    const exportCsv = () => {
      const rowsForExport = tableFiltered; // export all filtered rows (not only current page)
      const header = ['S.No', 'Vehicle Number', 'Pump', 'Card Used', 'Fuel Filled (L)'];
      const csvRows = [header.join(',')];

      rowsForExport.forEach((r, i) => {
        const line = [
          i + 1,
          `"${String(r.vehicleNumber || 'N/A').replace(/"/g, '""')}"`,
          `"${String(r.pump || 'N/A').replace(/"/g, '""')}"`,
          r.card || 'N/A',
          Number(r.fuel || 0),
        ].join(',');
        csvRows.push(line);
      });

      const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `live-transactions_${effectiveFrom}_${effectiveTo}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    };

    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold text-gray-900">Live Transaction Feed</h3>
          <div className="flex items-center gap-2">
            <button
              onClick={exportCsv}
              className="inline-flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>

        {/* Table-level filters */}
        <div className="flex flex-wrap items-center gap-3 mb-4">
          {/* Pump filter */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Pump:</span>
            <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
              {pumpOptions.map((opt) => (
                <button
                  key={opt}
                  onClick={() => { setPumpFilter(opt); setPage(1); }}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    pumpFilter === opt ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {opt === 'all' ? 'All' : opt}
                </button>
              ))}
            </div>
          </div>

          {/* Card filter */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Card:</span>
            <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
              {['both', 'rfid', 'master'].map((v) => (
                <button
                  key={v}
                  onClick={() => { setCardLocal(v); setPage(1); }}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    cardLocal === v ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {v === 'both' ? 'Both' : v === 'rfid' ? 'RFID' : 'Master'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Loading / Error */}
        {(txLoading || statsLoading) && (
          <div className="mb-4">
            <LoadingSpinner label="Loading transactions..." />
          </div>
        )}
        {txError && (
          <div className="mb-4 p-3 rounded border border-red-200 text-red-700 bg-red-50">{txError}</div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">S.No</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Vehicle Number</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Pump</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">Card Used</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">
                  <button
                    onClick={toggleSort}
                    className="inline-flex items-center gap-1 hover:underline"
                    title="Sort by Fuel Filled"
                  >
                    Fuel Filled (L)
                    <ArrowUpDown className="w-4 h-4 inline" />
                    <span className="text-xs text-gray-500 ml-1">{sortOrder === 'asc' ? 'Asc' : 'Desc'}</span>
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {pagedRows.map((r, i) => (
                <tr key={`${r._idx}-${i}`} className="hover:bg-gray-50">
                  <td className="px-4 py-3">{startIdx + i + 1}</td>
                  <td className="px-4 py-3 font-medium text-gray-900">{r.vehicleNumber || 'N/A'}</td>
                  <td className="px-4 py-3">{r.pump || 'N/A'}</td>
                  <td className="px-4 py-3">{r.card || 'N/A'}</td>
                  <td className="px-4 py-3">{Number(r.fuel || 0).toLocaleString()}</td>
                </tr>
              ))}
              {!txLoading && !txError && pagedRows.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-6 text-center text-gray-600">
                    No transactions for current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between mt-4">
          <div className="text-sm text-gray-600">
            Showing {pagedRows.length} of {totalRows} records
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 border border-gray-300 rounded-md text-sm disabled:opacity-50"
            >
              Prev
            </button>
            <span className="text-sm text-gray-700">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="px-3 py-1.5 border border-gray-300 rounded-md text-sm disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ---- Pump Status (no overview, only cards) ----
  const PumpStatus = () => (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {pumpLoading ? (
          <div className="col-span-full">
            <LoadingSpinner label="Loading pump status..." />
          </div>
        ) : pumpError ? (
          <div className="col-span-full p-4 bg-red-50 text-red-700 rounded-lg border border-red-200">
            {pumpError}
          </div>
        ) : pumpList.length === 0 ? (
          <div className="col-span-full p-8 text-center bg-white rounded-xl border border-gray-100">
            <p className="text-gray-600">No data for the selected date range.</p>
          </div>
        ) : (
          pumpList.map((pump) => (
            <div
              key={`${pump.pumpId}-${pump.pumpName}`}
              className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-shadow"
            >
              <div className="text-center mb-4">
                <h3 className="font-bold text-gray-900 text-lg">{pump.pumpId}</h3>
                <p className="text-sm text-gray-600 font-medium">{pump.pumpName}</p>
                <span
                  className={`inline-block mt-2 px-3 py-1 text-sm font-medium rounded-full ${
                    pump.status === 'Active' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                  }`}
                >
                  {pump.status}
                </span>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Project:</span>
                  <span className="font-medium text-right">{pump.project}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-600">Dispensed (range):</span>
                  <span className="font-bold text-blue-600">{(pump.todayDispensed || 0).toLocaleString()} L</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-600">Transactions:</span>
                  <span className="font-medium">{pump.totalTransactions}</span>
                </div>

                <div className="pt-2 border-t">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Operator:</span>
                    <span className="font-medium">{pump.operator}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Contact:</span>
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

  return (
    <div className="bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      {/* Header with global filters & nav pills */}
      <div className="max-w-7xl mx-auto px-6 pt-6">
        <Header />
        {(statsError || countsError) && (
          <div className="mb-4">
            {statsError && <div className="mb-2 p-3 rounded border border-red-200 text-red-700 bg-red-50">{statsError}</div>}
            {countsError && <div className="p-3 rounded border border-red-200 text-red-700 bg-red-50">{countsError}</div>}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 pb-10">
        {selectedView === 'dashboard' && (
          <>
            {(statsLoading || countsLoading) ? <LoadingSpinner label="Loading summary..." /> : <Kpis />}
            <TransactionsTable />
          </>
        )}

        {selectedView === 'pumps' && (
          <PumpStatus />
        )}
      </div>
    </div>
  );
};

export default FDMSNew