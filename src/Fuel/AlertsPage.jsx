import React, { useEffect, useMemo, useState } from "react";
import { Search, ChevronDown, ChevronLeft, ChevronRight, X, User, CheckCircle2, Clock, AlertTriangle, Calendar as CalendarIcon, Filter } from "lucide-react";

/**
 * CastleMatic Tasks – Single-file React UI
 * -------------------------------------------------------------
 * - TailwindCSS for styling
 * - No external date-picker libs; custom presets + native date inputs
 * - Fully client-side with dummy data modeled on the screenshot
 * - Filters: Not assigned / My tasks / High priority, Status filter, search
 * - Date range dropdown + live range label on its left (as requested)
 * - Responsive, attractive table with hover, sticky header, and tooltips
 *
 * HOW TO USE
 * - Drop this file into your React app and render <TasksPage />
 * - Ensure Tailwind is enabled (or swap classes to your CSS framework)
 */

/* --------------------------- Dummy Data --------------------------- */
const currentUserId = "MEIL-3231";

const DUMMY_TASKS = [
  {
    id: "T-0001",
    priority: "High",
    status: "Done",
    title: "Main Power Disconnection...",
    createdAt: "2025-09-08T23:09:22",
    doneRejectedAt: "2025-09-09T10:57:07",
    assignee: null,
    unit: { code: "DG_2022.02.3105", kind: "generator" },
    description:
      "DG_2022.02.3105: Disconnected with Main Power at 2025-09-08 23:09:22; moved with speed 0 km/h near 'Sh1, Pabheri, Dhanarua, Patna, Bihar 804451, India'.",
  },
  {
    id: "T-0002",
    priority: "Normal",
    status: "New",
    title: "Main Power Disconnection...",
    createdAt: "2025-09-08T21:03:54",
    doneRejectedAt: null,
    assignee: null,
    unit: { code: "DG_2022.02.3105", kind: "generator" },
    description: "Disconnected with Main Power.",
  },
  {
    id: "T-0003",
    priority: "Normal",
    status: "New",
    title: "Main Power Disconnection...",
    createdAt: "2025-09-08T19:01:12",
    doneRejectedAt: null,
    assignee: null,
    unit: { code: "Hire_DG_S.No:453", kind: "generator" },
    description: "Hire_DG_S.No:453: Disconnected with Main Power.",
  },
  {
    id: "T-0004",
    priority: "Normal",
    status: "New",
    title: "Main Power Disconnection...",
    createdAt: "2025-09-08T18:08:49",
    doneRejectedAt: null,
    assignee: null,
    unit: { code: "WT_BR01GK1772", kind: "truck" },
    description: "WT_BR01GK1772: Disconnected with Main Power.",
  },
  {
    id: "T-0005",
    priority: "Normal",
    status: "New",
    title: "Main Power Disconnection...",
    createdAt: "2025-09-08T17:59:24",
    doneRejectedAt: null,
    assignee: null,
    unit: { code: "TR_BR01GN6259", kind: "truck" },
    description: "TR_BR01GN6259: Disconnected with Main Power.",
  },
  {
    id: "T-0006",
    priority: "Low",
    status: "New",
    title: "Idle Time Violation 15min",
    createdAt: "2025-09-08T17:48:33",
    doneRejectedAt: null,
    assignee: null,
    unit: { code: "TP_BR01GN1110", kind: "truck" },
    description:
      "TP_BR01GN1110 exceeded idle time 15min at 2025-09-08 near ...",
  },
  {
    id: "T-0007",
    priority: "Low",
    status: "New",
    title: "Idle Time Violation 15min",
    createdAt: "2025-09-08T17:43:10",
    doneRejectedAt: null,
    assignee: null,
    unit: { code: "DB_BR01GJ9752", kind: "truck" },
    description:
      "DB_BR01GJ9752 exceeded idle time 15min at 2025-09-08 near ...",
  },
  {
    id: "T-0008",
    priority: "Normal",
    status: "New",
    title: "Main Power Disconnection...",
    createdAt: "2025-09-08T17:37:55",
    doneRejectedAt: null,
    assignee: currentUserId,
    unit: { code: "DG_2022.02.3105", kind: "generator" },
    description: "Disconnected with Main Power.",
  },
  {
    id: "T-0009",
    priority: "Normal",
    status: "New",
    title: "Main Power Disconnection...",
    createdAt: "2025-09-08T17:06:22",
    doneRejectedAt: null,
    assignee: null,
    unit: { code: "DB_BR01GN3831", kind: "truck" },
    description: "DB_BR01GN3831: Disconnected with Main Power.",
  },
  {
    id: "T-0010",
    priority: "High",
    status: "In Progress",
    title: "Battery Health Alert",
    createdAt: "2025-09-09T08:55:00",
    doneRejectedAt: null,
    assignee: currentUserId,
    unit: { code: "DG_2022.02.3105", kind: "generator" },
    description: "Battery voltage dropped below threshold.",
  },
];

/* --------------------------- Helpers --------------------------- */
const classNames = (...c) => c.filter(Boolean).join(" ");

function formatDate(d) {
  try {
    const dt = new Date(d);
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, "0");
    const dd = String(dt.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  } catch {
    return d;
  }
}

function formatDateTime(d) {
  try {
    const dt = new Date(d);
    return `${formatDate(dt)} ${String(dt.getHours()).padStart(2, "0")}:${String(
      dt.getMinutes()
    ).padStart(2, "0")}`;
  } catch {
    return d;
  }
}

function withinRange(iso, start, end) {
  const t = new Date(iso).getTime();
  return t >= start.getTime() && t <= end.getTime();
}

/* --------------------------- UI Bits --------------------------- */
const Tab = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={classNames(
      "px-4 py-2 rounded-full border text-sm font-medium transition",
      active
        ? "bg-indigo-600 text-white border-indigo-600 shadow"
        : "bg-white/70 hover:bg-white text-slate-700 border-slate-200"
    )}
  >
    {children}
  </button>
);

const StatusBadge = ({ value }) => {
  const map = {
    Done: {
      icon: <CheckCircle2 className="h-4 w-4" />,
      cls: "bg-emerald-50 text-emerald-700 border-emerald-200",
      text: "Done",
    },
    New: {
      icon: <Clock className="h-4 w-4" />,
      cls: "bg-amber-50 text-amber-700 border-amber-200",
      text: "New",
    },
    "In Progress": {
      icon: <AlertTriangle className="h-4 w-4" />,
      cls: "bg-sky-50 text-sky-700 border-sky-200",
      text: "In Progress",
    },
  };
  const { icon, cls, text } = map[value] || map["New"];
  return (
    <span className={classNames("inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-xs", cls)}>
      {icon} {text}
    </span>
  );
};

const PriorityDot = ({ level }) => {
  const cls =
    level === "High"
      ? "bg-rose-500"
      : level === "Normal"
      ? "bg-slate-400"
      : "bg-emerald-500";
  return <span title={`Priority: ${level}`} className={classNames("inline-block h-2.5 w-2.5 rounded-full", cls)} />;
};

const UnitPill = ({ unit }) => (
  <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700">
    <span className="inline-block h-1.5 w-1.5 rounded-full bg-slate-400" />
    {unit.code}
  </span>
);

const AssigneePill = ({ assignee }) => (
  <span
    className={classNames(
      "inline-flex items-center gap-1 rounded-full border px-2 py-1 text-xs",
      assignee ? "bg-indigo-50 text-indigo-700 border-indigo-200" : "bg-slate-50 text-slate-600 border-slate-200"
    )}
  >
    <User className="h-4 w-4" /> {assignee || "Not assigned"}
  </span>
);

/* --------------------------- Date Controls --------------------------- */
const presets = [
  { key: "today", label: "Today" },
  { key: "yesterday", label: "Yesterday" },
  { key: "last7", label: "Last 7 days" },
  { key: "last30", label: "Last 30 days" },
  { key: "custom", label: "Custom" },
];

function computePresetRange(key) {
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
  let start = new Date(end);
  switch (key) {
    case "today":
      start = new Date(end.getFullYear(), end.getMonth(), end.getDate(), 0, 0, 0);
      break;
    case "yesterday":
      start = new Date(end);
      start.setDate(start.getDate() - 1);
      start.setHours(0, 0, 0, 0);
      end.setDate(end.getDate() - 1);
      break;
    case "last7":
      start = new Date(end);
      start.setDate(start.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      break;
    case "last30":
      start = new Date(end);
      start.setDate(start.getDate() - 29);
      start.setHours(0, 0, 0, 0);
      break;
    default:
      start = new Date(end);
  }
  return { start, end };
}

const DateRangePicker = ({ range, setRange }) => {
  const [mode, setMode] = useState("last7");
  const [custom, setCustom] = useState({ from: formatDate(range.start), to: formatDate(range.end) });

  useEffect(() => {
    if (mode === "custom") return; // custom managed separately
    const r = computePresetRange(mode);
    setRange(r);
    setCustom({ from: formatDate(r.start), to: formatDate(r.end) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  useEffect(() => {
    // keep custom inputs in sync when external range changes
    setCustom({ from: formatDate(range.start), to: formatDate(range.end) });
  }, [range.start, range.end]);

  function onCustomChange(part, val) {
    const next = { ...custom, [part]: val };
    setCustom(next);
    const [y1, m1, d1] = next.from.split("-").map(Number);
    const [y2, m2, d2] = next.to.split("-").map(Number);
    if (y1 && y2) {
      const start = new Date(y1, (m1 || 1) - 1, d1 || 1, 0, 0, 0);
      const end = new Date(y2, (m2 || 1) - 1, d2 || 1, 23, 59, 59);
      setRange({ start, end });
    }
  }

  return (
    <div className="flex items-center gap-3">
      {/* Left-side live label of selected date range */}
      <div className="text-sm text-slate-600 whitespace-nowrap hidden sm:block">
        <strong>From:</strong> {formatDate(range.start)} <strong className="ml-2">To:</strong> {formatDate(range.end)}
      </div>

      <div className="relative">
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
          <CalendarIcon className="h-4 w-4 text-slate-500" />
          <select
            className="appearance-none bg-transparent pr-6 text-sm focus:outline-none"
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            title="Date range presets"
          >
            {presets.map((p) => (
              <option key={p.key} value={p.key}>
                {p.label}
              </option>
            ))}
          </select>
          <ChevronDown className="h-4 w-4 text-slate-500" />
        </div>

        {mode === "custom" && (
          <div className="mt-2 flex flex-wrap gap-2">
            <input
              type="date"
              className="rounded-lg border border-slate-200 px-2 py-1 text-sm"
              value={custom.from}
              onChange={(e) => onCustomChange("from", e.target.value)}
            />
            <span className="text-sm text-slate-500">to</span>
            <input
              type="date"
              className="rounded-lg border border-slate-200 px-2 py-1 text-sm"
              value={custom.to}
              onChange={(e) => onCustomChange("to", e.target.value)}
            />
          </div>
        )}
      </div>
    </div>
  );
};

/* --------------------------- Main Page --------------------------- */
export default function TasksPage() {
  // date range state
  const [range, setRange] = useState(() => computePresetRange("last7"));

  // filters
  const [tab, setTab] = useState("not-assigned"); // not-assigned | my-tasks | high-priority
  const [statusFilter, setStatusFilter] = useState("all"); // all | New | Done | In Progress
  const [search, setSearch] = useState("");

  // pagination (client-side)
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    let arr = DUMMY_TASKS.filter((t) => withinRange(t.createdAt, range.start, range.end));

    if (tab === "not-assigned") arr = arr.filter((t) => !t.assignee);
    if (tab === "my-tasks") arr = arr.filter((t) => t.assignee === currentUserId);
    if (tab === "high-priority") arr = arr.filter((t) => t.priority === "High");

    if (statusFilter !== "all") arr = arr.filter((t) => t.status === statusFilter);

    if (s) {
      arr = arr.filter((t) =>
        [t.title, t.description, t.unit?.code].some((v) => (v || "").toLowerCase().includes(s))
      );
    }

    // newest first
    arr.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return arr;
  }, [range.start, range.end, tab, statusFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  useEffect(() => setPage(1), [filtered.length, pageSize]);
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Top bar */}
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              {/* <img src="https://dummyimage.com/32x32/111827/ffffff&text=C" alt="logo" className="h-8 w-8 rounded" /> */}
              <h1 className="text-lg font-semibold text-slate-800">Alerts</h1>
            </div>

            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <Tab active={tab === "not-assigned"} onClick={() => setTab("not-assigned")}>
                Not assigned
              </Tab>
              <Tab active={tab === "my-tasks"} onClick={() => setTab("my-tasks")}>
                My tasks
              </Tab>
              <Tab active={tab === "high-priority"} onClick={() => setTab("high-priority")}>
                High priority
              </Tab>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Controls row */}
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
            <Search className="h-4 w-4 text-slate-500" />
            <input
              className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
              placeholder="Search tasks, unit, or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button className="rounded-full p-1 hover:bg-slate-100" onClick={() => setSearch("")}> 
                <X className="h-4 w-4 text-slate-500" />
              </button>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">Date range</label>
              <DateRangePicker range={range} setRange={setRange} />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-500">Status</label>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm">
                <Filter className="h-4 w-4 text-slate-500" />
                <select
                  className="bg-transparent text-sm focus:outline-none"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All</option>
                  <option value="New">New</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Done">Done</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow">
          <div className="max-h-[70vh] overflow-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Task Details
                  </th>
                  <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Assignee
                  </th>
                  <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Unit
                  </th>
                  <th className="px-3 sm:px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Done/Rejected
                  </th>
                  <th className="px-3 sm:px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                    Description
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {pageRows.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-10 text-center text-sm text-gray-500">Nil</td>
                  </tr>
                )}

                {pageRows.map((t, idx) => (
                  <tr key={t.id} className="hover:bg-gray-50 transition-colors duration-150">
                    <td className="px-3 sm:px-6 py-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-indigo-100 to-violet-100 rounded-lg flex items-center justify-center">
                          <span className="text-sm">📋</span>
                        </div>
                        <div>
                          <div className="text-sm font-semibold text-gray-900">{t.title}</div>
                          <div className="text-xs text-gray-500">{formatDateTime(t.createdAt)}</div>
                        </div>
                      </div>
                    </td>

                    <td className="px-3 sm:px-6 py-4 text-center">
                      <StatusBadge value={t.status} />
                    </td>

                    <td className="px-3 sm:px-6 py-4 text-center">
                      <AssigneePill assignee={t.assignee} />
                    </td>

                    <td className="px-3 sm:px-6 py-4 text-center">
                      <UnitPill unit={t.unit} />
                    </td>

                    <td className="px-3 sm:px-6 py-4 text-center">
                      <div className="text-sm font-semibold text-gray-900">{t.doneRejectedAt ? formatDateTime(t.doneRejectedAt) : '—'}</div>
                    </td>

                    <td className="px-3 sm:px-6 py-4">
                      <div className="text-sm text-gray-700 truncate" title={t.description}>{t.description}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer / Pagination */}
          <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
            <div>
              Showing <strong>{pageRows.length}</strong> of <strong>{filtered.length}</strong> tasks
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm hover:bg-slate-100 disabled:opacity-50"
                disabled={page <= 1}
              >
                <ChevronLeft className="h-4 w-4" /> Prev
              </button>
              <span className="min-w-[6ch] text-center">Page {page} / {totalPages}</span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm hover:bg-slate-100 disabled:opacity-50"
                disabled={page >= totalPages}
              >
                Next <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
