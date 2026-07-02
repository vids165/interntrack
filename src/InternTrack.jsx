import React, { useState, useMemo } from "react";
import {
  LayoutGrid,
  Briefcase,
  Calendar as CalendarIcon,
  Folder,
  Plus,
  Search,
  X,
  CheckCircle2,
  Clock,
  XCircle,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Trash2,
  GraduationCap,
  CalendarClock,
  FileSearch,
  AlertTriangle,
  ThumbsUp,
  Sparkles,
} from "lucide-react";

/* ---------------------------------------------------------
   InternTrack — Internship Application Dashboard
   Single-file React app. Uses in-memory state only
   (no localStorage — swap in your own persistence layer
   when you drop this into a real project, see bottom note).
--------------------------------------------------------- */

const STATUSES = ["Applied", "Interview", "Offer", "Rejected"];

const STATUS_STYLES = {
  Applied: "bg-blue-50 text-blue-700 border-blue-200",
  Interview: "bg-amber-50 text-amber-700 border-amber-200",
  Offer: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Rejected: "bg-rose-50 text-rose-700 border-rose-200",
};

const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { id: "applications", label: "Applications", icon: Briefcase },
  { id: "calendar", label: "Calendar", icon: CalendarIcon },
  { id: "documents", label: "Documents", icon: Folder },
  { id: "resume", label: "Resume review", icon: FileSearch },
];

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function fmtDate(iso) {
  if (!iso) return "";
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function daysUntil(iso) {
  if (!iso) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(iso + "T00:00:00");
  return Math.round((target - today) / 86400000);
}

/* ---------------------------- Sidebar ---------------------------- */

function Sidebar({ page, setPage }) {
  return (
    <aside className="w-64 shrink-0 bg-slate-900 text-slate-100 flex flex-col justify-between min-h-screen">
      <div>
        <div className="flex items-center gap-3 px-6 py-6">
          <div className="w-10 h-10 rounded-xl bg-teal-500 flex items-center justify-center">
            <GraduationCap size={22} className="text-slate-900" />
          </div>
          <div>
            <p className="font-semibold leading-tight">InternTrack</p>
            <p className="text-xs text-slate-400 leading-tight">
              Student dashboard
            </p>
          </div>
        </div>

        <nav className="mt-4 px-3">
          <p className="px-3 text-xs font-medium uppercase tracking-wider text-slate-500 mb-2">
            Workspace
          </p>
          <ul className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = page === item.id;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => setPage(item.id)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                      active
                        ? "bg-teal-500/15 text-teal-300 font-medium"
                        : "text-slate-300 hover:bg-white/5"
                    }`}
                  >
                    <Icon size={18} />
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="px-6 py-5 text-xs text-slate-500 border-t border-white/5">
        In-memory demo · data resets on reload
      </div>
    </aside>
  );
}

/* ---------------------------- Shared bits ---------------------------- */

function StatCard({ label, value, icon: Icon, tone }) {
  const tones = {
    slate: "text-slate-900",
    emerald: "text-emerald-600",
    amber: "text-amber-600",
    rose: "text-rose-600",
  };
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start justify-between">
      <div>
        <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
          {label}
        </p>
        <p className={`text-3xl font-semibold mt-2 ${tones[tone]}`}>
          {value}
        </p>
      </div>
      <div className="w-9 h-9 rounded-full bg-slate-50 flex items-center justify-center text-slate-400">
        <Icon size={18} />
      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${STATUS_STYLES[status]}`}
    >
      {status}
    </span>
  );
}

function EmptyState({ title, action }) {
  return (
    <div className="text-center py-14 text-slate-500">
      <p>{title}</p>
      {action}
    </div>
  );
}

/* ---------------------------- Dashboard ---------------------------- */

function Dashboard({ applications, setPage, openNewApplication }) {
  const total = applications.length;
  const offers = applications.filter((a) => a.status === "Offer").length;
  const pending = applications.filter(
    (a) => a.status === "Applied" || a.status === "Interview"
  ).length;
  const rejected = applications.filter((a) => a.status === "Rejected").length;

  const applied = applications.filter((a) => a.status === "Applied").length;
  const interviews = applications.filter(
    (a) => a.status === "Interview"
  ).length;

  const decidedPct =
    total === 0 ? 0 : Math.round(((offers + rejected) / total) * 100);

  const upcomingInterviews = applications
    .filter((a) => {
      const d = daysUntil(a.interviewDate);
      return d !== null && d >= 0 && d <= 14;
    })
    .sort((a, b) => a.interviewDate.localeCompare(b.interviewDate));

  const upcomingDeadlines = applications
    .filter((a) => {
      const d = daysUntil(a.deadline);
      return d !== null && d >= 0 && d <= 14;
    })
    .sort((a, b) => a.deadline.localeCompare(b.deadline));

  const recent = [...applications]
    .sort((a, b) => b.appliedDate.localeCompare(a.appliedDate))
    .slice(0, 5);

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Dashboard
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Your internship search at a glance
          </p>
        </div>
        <button
          onClick={openNewApplication}
          className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
        >
          <Plus size={16} />
          New application
        </button>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Total applications"
          value={total}
          icon={Briefcase}
          tone="slate"
        />
        <StatCard
          label="Offers received"
          value={offers}
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard label="Pending" value={pending} icon={Clock} tone="amber" />
        <StatCard
          label="Rejected"
          value={rejected}
          icon={XCircle}
          tone="rose"
        />
      </div>

      <div className="grid grid-cols-3 gap-6 mb-6">
        <div className="col-span-2 bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">
              Application progress
            </h2>
            <span className="text-sm text-slate-500">
              {decidedPct}% decided
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 overflow-hidden mb-6">
            <div
              className="h-full bg-teal-500 transition-all"
              style={{ width: `${decidedPct}%` }}
            />
          </div>
          <div className="grid grid-cols-4 gap-4">
            {[
              ["Applied", applied],
              ["Interviews", interviews],
              ["Offers", offers],
              ["Rejected", rejected],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-xs text-slate-400">{label}</p>
                <p className="text-xl font-semibold text-slate-900 mt-1">
                  {value}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">
              Upcoming interviews
            </h2>
            <CalendarClock size={16} className="text-slate-400" />
          </div>
          {upcomingInterviews.length === 0 ? (
            <p className="text-sm text-slate-400 bg-slate-50 rounded-lg p-4 text-center">
              No interviews in the next 14 days.
            </p>
          ) : (
            <ul className="space-y-3">
              {upcomingInterviews.map((a) => (
                <li key={a.id} className="text-sm">
                  <p className="font-medium text-slate-900">{a.company}</p>
                  <p className="text-slate-500">{fmtDate(a.interviewDate)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">
              Recent applications
            </h2>
            <button
              onClick={() => setPage("applications")}
              className="text-sm text-teal-600 hover:text-teal-700 flex items-center gap-1"
            >
              View all <ExternalLink size={13} />
            </button>
          </div>
          {recent.length === 0 ? (
            <p className="text-sm text-slate-400 bg-slate-50 rounded-lg p-4 text-center">
              No applications yet. Add your first to start tracking.
            </p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {recent.map((a) => (
                <li
                  key={a.id}
                  className="py-3 flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium text-slate-900 text-sm">
                      {a.company}
                    </p>
                    <p className="text-xs text-slate-500">{a.role}</p>
                  </div>
                  <StatusBadge status={a.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">
            Upcoming deadlines
          </h2>
          {upcomingDeadlines.length === 0 ? (
            <p className="text-sm text-slate-400 bg-slate-50 rounded-lg p-4 text-center">
              No deadlines in the next 14 days.
            </p>
          ) : (
            <ul className="space-y-3">
              {upcomingDeadlines.map((a) => (
                <li key={a.id} className="text-sm">
                  <p className="font-medium text-slate-900">{a.company}</p>
                  <p className="text-slate-500">{fmtDate(a.deadline)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------- Applications ---------------------------- */

function Applications({ applications, openNewApplication, deleteApplication }) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All statuses");

  const filtered = applications.filter((a) => {
    const matchesQuery =
      query.trim() === "" ||
      [a.company, a.role, a.notes]
        .join(" ")
        .toLowerCase()
        .includes(query.toLowerCase());
    const matchesStatus =
      statusFilter === "All statuses" || a.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Applications
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Track every internship you've applied to
          </p>
        </div>
        <button
          onClick={openNewApplication}
          className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
        >
          <Plus size={16} />
          New application
        </button>
      </div>

      <div className="flex gap-3 mb-4">
        <div className="flex-1 relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by company, role, notes..."
            className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30"
        >
          <option>All statuses</option>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        {filtered.length === 0 ? (
          <EmptyState
            title={
              applications.length === 0
                ? "You haven't tracked any applications yet."
                : "No applications match your search."
            }
            action={
              applications.length === 0 && (
                <button
                  onClick={openNewApplication}
                  className="mt-4 inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
                >
                  <Plus size={16} />
                  Add your first
                </button>
              )
            }
          />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wider text-slate-400">
                <th className="px-5 py-3 font-medium">Company</th>
                <th className="px-5 py-3 font-medium">Role</th>
                <th className="px-5 py-3 font-medium">Applied</th>
                <th className="px-5 py-3 font-medium">Deadline</th>
                <th className="px-5 py-3 font-medium">Status</th>
                <th className="px-5 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-medium text-slate-900">
                    {a.company}
                  </td>
                  <td className="px-5 py-3 text-slate-600">{a.role}</td>
                  <td className="px-5 py-3 text-slate-500">
                    {fmtDate(a.appliedDate)}
                  </td>
                  <td className="px-5 py-3 text-slate-500">
                    {a.deadline ? fmtDate(a.deadline) : "—"}
                  </td>
                  <td className="px-5 py-3">
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => deleteApplication(a.id)}
                      className="text-slate-300 hover:text-rose-500 transition-colors"
                      aria-label={`Delete ${a.company}`}
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

/* ---------------------------- Calendar ---------------------------- */

function buildMonthGrid(year, month) {
  const first = new Date(year, month, 1);
  const startDay = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  const cells = [];
  for (let i = startDay - 1; i >= 0; i--) {
    cells.push({ day: daysInPrevMonth - i, inMonth: false });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, inMonth: true });
  }
  while (cells.length % 7 !== 0 || cells.length < 42) {
    cells.push({ day: cells.length - (startDay + daysInMonth) + 1, inMonth: false });
  }
  return cells;
}

function isoFor(year, month, day) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(
    2,
    "0"
  )}`;
}

function Calendar({ applications }) {
  const now = new Date();
  const [cursor, setCursor] = useState({
    year: now.getFullYear(),
    month: now.getMonth(),
  });

  const cells = useMemo(
    () => buildMonthGrid(cursor.year, cursor.month),
    [cursor]
  );

  const eventsByDate = useMemo(() => {
    const map = {};
    applications.forEach((a) => {
      if (a.deadline) {
        (map[a.deadline] ||= []).push({ type: "Deadline", app: a });
      }
      if (a.interviewDate) {
        (map[a.interviewDate] ||= []).push({ type: "Interview", app: a });
      }
      if (a.followupDate) {
        (map[a.followupDate] ||= []).push({ type: "Follow-up", app: a });
      }
    });
    return map;
  }, [applications]);

  const upcoming = useMemo(() => {
    const items = [];
    applications.forEach((a) => {
      [
        ["Deadline", a.deadline],
        ["Interview", a.interviewDate],
        ["Follow-up", a.followupDate],
      ].forEach(([type, date]) => {
        const d = daysUntil(date);
        if (d !== null && d >= 0 && d <= 30) {
          items.push({ type, date, company: a.company, d });
        }
      });
    });
    return items.sort((a, b) => a.date.localeCompare(b.date));
  }, [applications]);

  const monthLabel = new Date(cursor.year, cursor.month, 1).toLocaleDateString(
    undefined,
    { month: "long", year: "numeric" }
  );

  const todayIso = todayISO();

  const dotColor = { Deadline: "bg-rose-500", Interview: "bg-amber-500", "Follow-up": "bg-teal-500" };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">Calendar</h1>
        <p className="text-slate-500 text-sm mt-1">
          Deadlines, interviews, and follow-ups
        </p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-white rounded-2xl border border-slate-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">{monthLabel}</h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() =>
                  setCursor((c) => {
                    const m = c.month - 1;
                    return m < 0
                      ? { year: c.year - 1, month: 11 }
                      : { year: c.year, month: m };
                  })
                }
                className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={() => setCursor({ year: now.getFullYear(), month: now.getMonth() })}
                className="px-3 h-8 rounded-lg border border-slate-200 hover:bg-slate-50 text-sm"
              >
                Today
              </button>
              <button
                onClick={() =>
                  setCursor((c) => {
                    const m = c.month + 1;
                    return m > 11
                      ? { year: c.year + 1, month: 0 }
                      : { year: c.year, month: m };
                  })
                }
                className="w-8 h-8 flex items-center justify-center rounded-lg border border-slate-200 hover:bg-slate-50"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 text-xs font-medium text-slate-400 mb-2">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="py-1 text-center">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {cells.map((cell, i) => {
              const iso = isoFor(cursor.year, cursor.month, cell.day);
              const events = cell.inMonth ? eventsByDate[iso] || [] : [];
              const isToday = cell.inMonth && iso === todayIso;
              return (
                <div
                  key={i}
                  className={`min-h-[76px] rounded-lg p-2 border ${
                    cell.inMonth
                      ? "border-slate-100"
                      : "border-transparent"
                  }`}
                >
                  <span
                    className={`text-xs inline-flex items-center justify-center w-6 h-6 rounded-full ${
                      isToday
                        ? "bg-teal-600 text-white font-semibold"
                        : cell.inMonth
                        ? "text-slate-700"
                        : "text-slate-300"
                    }`}
                  >
                    {cell.day}
                  </span>
                  <div className="mt-1 space-y-1">
                    {events.slice(0, 2).map((e, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-1 text-[10px] text-slate-500 truncate"
                        title={`${e.type} — ${e.app.company}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor[e.type]}`}
                        />
                        <span className="truncate">{e.app.company}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-5 mt-5 text-xs text-slate-500">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500" /> Deadline
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" /> Interview
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-teal-500" /> Follow-up
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Upcoming</h2>
          {upcoming.length === 0 ? (
            <p className="text-sm text-slate-400 bg-slate-50 rounded-lg p-4 text-center">
              Nothing on the horizon. Add deadlines or interviews to see them
              here.
            </p>
          ) : (
            <ul className="space-y-3">
              {upcoming.map((e, i) => (
                <li key={i} className="text-sm flex items-start gap-2">
                  <span
                    className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${dotColor[e.type]}`}
                  />
                  <div>
                    <p className="font-medium text-slate-900">
                      {e.company} · {e.type}
                    </p>
                    <p className="text-slate-500">{fmtDate(e.date)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------- Documents ---------------------------- */

function Documents({ documents, openNewDocument, deleteDocument }) {
  return (
    <div>
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Documents
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Resumes, portfolios, and cover letters in one place
          </p>
        </div>
        <button
          onClick={openNewDocument}
          className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
        >
          <Plus size={16} />
          Save document
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-2">
        {documents.length === 0 ? (
          <EmptyState title="No documents saved yet. Add a resume, portfolio link, or cover letter to keep things organized." />
        ) : (
          <ul className="divide-y divide-slate-100">
            {documents.map((d) => (
              <li
                key={d.id}
                className="flex items-center justify-between px-4 py-4"
              >
                <div>
                  <p className="font-medium text-slate-900 text-sm">
                    {d.title}
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {d.type}
                    {d.notes ? ` · ${d.notes}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  {d.url && (
                    <a
                      href={d.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-teal-600 hover:text-teal-700 text-sm flex items-center gap-1"
                    >
                      Open <ExternalLink size={13} />
                    </a>
                  )}
                  <button
                    onClick={() => deleteDocument(d.id)}
                    className="text-slate-300 hover:text-rose-500"
                    aria-label={`Delete ${d.title}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/* ---------------------------- Resume Review / ATS Scoring ---------------------------- */

/*
  This is a rule-based scoring engine, not a call to a language model —
  it runs entirely in the browser, needs no API key, and gives the same
  honest, reproducible answer every time for the same input. It checks
  the things real ATS parsers and recruiters actually check: structure,
  contact info, quantified impact, strong verbs, keyword overlap with
  a job description, and common formatting pitfalls.
*/

const ACTION_VERBS = [
  "led", "built", "designed", "developed", "created", "managed", "launched",
  "implemented", "improved", "increased", "decreased", "reduced", "optimized",
  "automated", "streamlined", "spearheaded", "architected", "delivered",
  "drove", "mentored", "coordinated", "analyzed", "researched", "presented",
  "negotiated", "founded", "scaled", "migrated", "engineered", "resolved",
];

const PASSIVE_PHRASES = [
  "responsible for", "duties included", "was tasked with", "worked on",
  "helped with", "involved in", "assisted with",
];

const SECTION_KEYWORDS = {
  Contact: ["email", "@", "phone", "linkedin", "github", "portfolio"],
  Summary: ["summary", "objective", "profile"],
  Education: ["education", "university", "college", "b.tech", "bachelor", "gpa", "degree"],
  Experience: ["experience", "internship", "intern", "employment", "work history"],
  Skills: ["skills", "technologies", "tech stack", "tools", "languages"],
  Projects: ["projects", "project"],
};

const STOPWORDS = new Set([
  "the", "and", "a", "to", "of", "in", "for", "on", "with", "as", "is",
  "at", "by", "an", "be", "this", "that", "will", "are", "or", "your",
  "you", "our", "we", "from", "have", "has", "who", "role", "team",
  "including", "such", "into", "using", "able", "years", "year", "work",
  "job", "candidate", "responsibilities", "requirements", "preferred",
  "strong", "excellent", "etc",
]);

function extractKeywords(text) {
  return Array.from(
    new Set(
      (text.toLowerCase().match(/[a-z][a-z0-9+.#-]{2,}/g) || []).filter(
        (w) => !STOPWORDS.has(w)
      )
    )
  );
}

function scoreResume(resumeText, jobText) {
  const text = resumeText.trim();
  const lower = text.toLowerCase();
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const findings = { strengths: [], improvements: [] };
  const sub = {};

  // 1. Contact info (10)
  const hasEmail = /[\w.+-]+@[\w-]+\.[\w.-]+/.test(text);
  const hasPhone = /(\+?\d[\d\s().-]{8,})/.test(text);
  const hasLink = /(linkedin\.com|github\.com|http)/i.test(text);
  let contactScore = (hasEmail ? 4 : 0) + (hasPhone ? 3 : 0) + (hasLink ? 3 : 0);
  sub.contact = contactScore;
  if (!hasEmail) findings.improvements.push("Add a clear email address near the top — many ATS parsers use it as the primary identifier for your file.");
  if (!hasPhone) findings.improvements.push("Add a phone number so recruiters can reach you without opening a second document.");
  if (!hasLink) findings.improvements.push("Add a LinkedIn, GitHub, or portfolio link — for technical roles this is often the first thing reviewers click.");
  if (contactScore === 10) findings.strengths.push("Contact details are complete and easy to find.");

  // 2. Structure / sections (20)
  const sectionsFound = Object.entries(SECTION_KEYWORDS).filter(([, kws]) =>
    kws.some((k) => lower.includes(k))
  );
  const structureScore = Math.round((sectionsFound.length / Object.keys(SECTION_KEYWORDS).length) * 20);
  sub.structure = structureScore;
  const missingSections = Object.keys(SECTION_KEYWORDS).filter(
    (s) => !sectionsFound.map((f) => f[0]).includes(s)
  );
  if (missingSections.length) {
    findings.improvements.push(
      `Add or clearly label these sections so parsers can find them: ${missingSections.join(", ")}.`
    );
  } else {
    findings.strengths.push("All the core resume sections are present and labeled.");
  }

  // 3. Quantified impact (20)
  const bulletLines = lines.filter((l) => /^[-•*▪]/.test(l) || l.length < 200);
  const numberBullets = lines.filter((l) => /\d/.test(l));
  const quantRatio = lines.length ? numberBullets.length / lines.length : 0;
  const quantScore = Math.min(20, Math.round(quantRatio * 40));
  sub.quantified = quantScore;
  if (quantRatio < 0.25) {
    findings.improvements.push(
      "Quantify more of your bullet points — add numbers, percentages, or scale (e.g. \"cut load time by 30%\" instead of \"improved performance\")."
    );
  } else {
    findings.strengths.push("Good use of numbers to back up your impact — this is exactly what ATS keyword scans and recruiters reward.");
  }

  // 4. Action verbs vs passive language (15)
  const bulletCount = lines.filter((l) => /^[-•*▪]/.test(l)).length || lines.length;
  const strongVerbHits = lines.filter((l) =>
    ACTION_VERBS.some((v) => new RegExp(`\\b${v}\\b`, "i").test(l.split(" ").slice(0, 3).join(" ")))
  ).length;
  const passiveHits = PASSIVE_PHRASES.filter((p) => lower.includes(p)).length;
  let verbScore = Math.min(15, Math.round((strongVerbHits / Math.max(1, bulletCount)) * 20));
  verbScore = Math.max(0, verbScore - passiveHits * 2);
  sub.verbs = verbScore;
  if (passiveHits > 0) {
    findings.improvements.push(
      `Replace passive phrasing like "responsible for" or "worked on" with a strong opening verb (built, led, designed, reduced) — found ${passiveHits} instance(s).`
    );
  }
  if (strongVerbHits / Math.max(1, bulletCount) < 0.4) {
    findings.improvements.push("Start more bullet points with a strong action verb instead of a noun or \"I\".");
  } else {
    findings.strengths.push("Bullet points mostly lead with strong action verbs — reads as active and outcome-driven.");
  }

  // 5. Length (10)
  let lengthScore;
  if (wordCount < 150) lengthScore = 3;
  else if (wordCount < 250) lengthScore = 7;
  else if (wordCount <= 700) lengthScore = 10;
  else if (wordCount <= 900) lengthScore = 7;
  else lengthScore = 4;
  sub.length = lengthScore;
  if (wordCount < 250) findings.improvements.push("Your resume reads short — add more detail on projects or experience so ATS keyword matching has more to work with.");
  if (wordCount > 900) findings.improvements.push("Your resume reads long for an internship/entry-level application — tighten it toward one page (roughly 400–650 words).");

  // 6. Formatting red flags (5, informational — can't see visual layout from text)
  const hasTabsOrWeirdSpacing = /\t/.test(text);
  let formatScore = 5;
  if (hasTabsOrWeirdSpacing) {
    formatScore -= 2;
    findings.improvements.push("Avoid tab characters and multi-column layouts — many ATS parsers read tables and columns out of order or drop them entirely.");
  }
  sub.format = formatScore;

  // 7. Keyword match against job description (20, only if provided)
  let keywordScore = 0;
  let matchedKeywords = [];
  let missingKeywords = [];
  const hasJob = jobText && jobText.trim().length > 20;
  if (hasJob) {
    const jobKeywords = extractKeywords(jobText).slice(0, 40);
    const resumeKeywords = new Set(extractKeywords(text));
    matchedKeywords = jobKeywords.filter((k) => resumeKeywords.has(k));
    missingKeywords = jobKeywords.filter((k) => !resumeKeywords.has(k)).slice(0, 12);
    const matchRatio = jobKeywords.length ? matchedKeywords.length / jobKeywords.length : 0;
    keywordScore = Math.round(matchRatio * 20);
    sub.keywords = keywordScore;
    if (missingKeywords.length) {
      findings.improvements.push(
        `Work these job-posting terms into your resume where genuinely true: ${missingKeywords.slice(0, 8).join(", ")}.`
      );
    }
    if (matchRatio > 0.5) {
      findings.strengths.push("Strong keyword overlap with the job description — an ATS keyword scan would likely rank this highly.");
    }
  }

  const maxPossible = 10 + 20 + 20 + 15 + 10 + 5 + (hasJob ? 20 : 0);
  const rawTotal = contactScore + structureScore + quantScore + verbScore + lengthScore + formatScore + keywordScore;
  const overall = Math.round((rawTotal / maxPossible) * 100);

  return {
    overall,
    hasJob,
    wordCount,
    breakdown: [
      { label: "Contact info", score: contactScore, max: 10 },
      { label: "Structure & sections", score: structureScore, max: 20 },
      { label: "Quantified impact", score: quantScore, max: 20 },
      { label: "Action verbs", score: verbScore, max: 15 },
      { label: "Length", score: lengthScore, max: 10 },
      { label: "ATS-safe formatting", score: formatScore, max: 5 },
      ...(hasJob ? [{ label: "Keyword match", score: keywordScore, max: 20 }] : []),
    ],
    strengths: findings.strengths,
    improvements: findings.improvements,
    matchedKeywords,
    missingKeywords,
  };
}

function ScoreRing({ value }) {
  const r = 46;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  const color = value >= 80 ? "#0d9488" : value >= 60 ? "#d97706" : "#e11d48";
  return (
    <div className="relative w-28 h-28 shrink-0">
      <svg viewBox="0 0 100 100" className="w-28 h-28 -rotate-90">
        <circle cx="50" cy="50" r={r} fill="none" stroke="#e2e8f0" strokeWidth="8" />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-semibold text-slate-900">{value}</span>
        <span className="text-[10px] text-slate-400">/ 100</span>
      </div>
    </div>
  );
}

function ResumeReview() {
  const [resumeText, setResumeText] = useState("");
  const [jobText, setJobText] = useState("");
  const [result, setResult] = useState(null);

  const canAnalyze = resumeText.trim().length > 40;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-slate-900">
          Resume review
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          Paste your resume text for an ATS-style score and honest, specific
          feedback — runs locally, no upload required.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Resume text
          </label>
          <textarea
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Paste the plain text of your resume here..."
            className={inputCls() + " min-h-[220px] resize-y"}
          />
          <p className="text-xs text-slate-400 mt-1">
            {resumeText.trim() ? resumeText.trim().split(/\s+/).length : 0} words
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Job description <span className="text-slate-400 font-normal">(optional, improves keyword scoring)</span>
          </label>
          <textarea
            value={jobText}
            onChange={(e) => setJobText(e.target.value)}
            placeholder="Paste the internship or job posting text here..."
            className={inputCls() + " min-h-[220px] resize-y"}
          />
        </div>
      </div>

      <button
        disabled={!canAnalyze}
        onClick={() => setResult(scoreResume(resumeText, jobText))}
        className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors mb-8"
      >
        <Sparkles size={16} />
        Analyze resume
      </button>

      {result && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center gap-8">
            <ScoreRing value={result.overall} />
            <div>
              <p className="font-semibold text-slate-900 mb-1">
                {result.overall >= 80
                  ? "Strong — likely to clear most ATS filters."
                  : result.overall >= 60
                  ? "Decent, but there's clear room to improve."
                  : "Needs work before you submit this."}
              </p>
              <p className="text-sm text-slate-500">
                Based on {result.wordCount} words across contact info,
                structure, quantified impact, action verbs, length, and
                formatting{result.hasJob ? ", plus keyword overlap with the job description." : "."}
              </p>
              {!result.hasJob && (
                <p className="text-xs text-slate-400 mt-2">
                  Add a job description above for a keyword-match score too.
                </p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h2 className="font-semibold text-slate-900 mb-4">Score breakdown</h2>
            <div className="space-y-3">
              {result.breakdown.map((b) => (
                <div key={b.label}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-slate-600">{b.label}</span>
                    <span className="text-slate-400">{b.score} / {b.max}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-teal-500"
                      style={{ width: `${(b.score / b.max) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <ThumbsUp size={16} className="text-emerald-600" />
                <h2 className="font-semibold text-slate-900">What's working</h2>
              </div>
              {result.strengths.length === 0 ? (
                <p className="text-sm text-slate-400">
                  Nothing stood out as a clear strength yet — work through the
                  improvements list first.
                </p>
              ) : (
                <ul className="space-y-2">
                  {result.strengths.map((s, i) => (
                    <li key={i} className="text-sm text-slate-600 flex gap-2">
                      <span className="text-emerald-500 mt-0.5">•</span>
                      {s}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle size={16} className="text-amber-600" />
                <h2 className="font-semibold text-slate-900">Where to improve</h2>
              </div>
              {result.improvements.length === 0 ? (
                <p className="text-sm text-slate-400">
                  No major issues found — nice work.
                </p>
              ) : (
                <ul className="space-y-2">
                  {result.improvements.map((s, i) => (
                    <li key={i} className="text-sm text-slate-600 flex gap-2">
                      <span className="text-amber-500 mt-0.5">•</span>
                      {s}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {result.hasJob && result.missingKeywords.length > 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="font-semibold text-slate-900 mb-3">
                Job-posting terms missing from your resume
              </h2>
              <div className="flex flex-wrap gap-2">
                {result.missingKeywords.map((k) => (
                  <span
                    key={k}
                    className="px-2.5 py-1 rounded-full text-xs bg-rose-50 text-rose-700 border border-rose-200"
                  >
                    {k}
                  </span>
                ))}
              </div>
              <p className="text-xs text-slate-400 mt-3">
                Only add terms that are genuinely true of your experience —
                padding a resume with unearned keywords tends to fall apart
                at interview stage.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------------------------- Modals ---------------------------- */

function ModalShell({ title, subtitle, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-slate-900/40 flex items-start justify-center p-4 pt-16 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl">
        <div className="flex items-start justify-between px-6 pt-6">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
            {subtitle && (
              <p className="text-sm text-slate-500 mt-1">{subtitle}</p>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </div>
    </div>
  );
}

function inputCls() {
  return "w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-400";
}

function NewApplicationModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    company: "",
    role: "",
    appliedDate: todayISO(),
    status: "Applied",
    deadline: "",
    interviewDate: "",
    followupDate: "",
    postingLink: "",
    notes: "",
  });

  const update = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const canSave = form.company.trim() && form.role.trim();

  return (
    <ModalShell
      title="New application"
      subtitle="Keep the essential details so you don't lose track later."
      onClose={onClose}
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Company
          </label>
          <input
            className={inputCls()}
            placeholder="Acme Corp"
            value={form.company}
            onChange={update("company")}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Role
          </label>
          <input
            className={inputCls()}
            placeholder="Software Engineering Intern"
            value={form.role}
            onChange={update("role")}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Applied date
            </label>
            <input
              type="date"
              className={inputCls()}
              value={form.appliedDate}
              onChange={update("appliedDate")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Status
            </label>
            <select
              className={inputCls()}
              value={form.status}
              onChange={update("status")}
            >
              {STATUSES.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Deadline
            </label>
            <input
              type="date"
              className={inputCls()}
              value={form.deadline}
              onChange={update("deadline")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Interview date
            </label>
            <input
              type="date"
              className={inputCls()}
              value={form.interviewDate}
              onChange={update("interviewDate")}
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Follow-up date
          </label>
          <input
            type="date"
            className={inputCls()}
            value={form.followupDate}
            onChange={update("followupDate")}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Posting link
          </label>
          <input
            className={inputCls()}
            placeholder="https://..."
            value={form.postingLink}
            onChange={update("postingLink")}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Notes
          </label>
          <textarea
            className={inputCls() + " min-h-[80px] resize-y"}
            placeholder="Optional context"
            value={form.notes}
            onChange={update("notes")}
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            disabled={!canSave}
            onClick={() => canSave && onSave({ id: uid(), ...form })}
            className="px-4 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium"
          >
            Save
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function NewDocumentModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    title: "",
    type: "Resume",
    url: "",
    notes: "",
  });

  const update = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const canSave = form.title.trim();

  return (
    <ModalShell
      title="Save a document or link"
      subtitle="Paste a link to a Google Doc, PDF, portfolio site, or anything you want quick access to."
      onClose={onClose}
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Title
          </label>
          <input
            className={inputCls()}
            placeholder="Resume — Software Engineering"
            value={form.title}
            onChange={update("title")}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Type
          </label>
          <select
            className={inputCls()}
            value={form.type}
            onChange={update("type")}
          >
            {["Resume", "Cover letter", "Portfolio", "Transcript", "Other"].map(
              (t) => (
                <option key={t}>{t}</option>
              )
            )}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            URL
          </label>
          <input
            className={inputCls()}
            placeholder="https://..."
            value={form.url}
            onChange={update("url")}
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Notes
          </label>
          <textarea
            className={inputCls() + " min-h-[80px] resize-y"}
            placeholder="Optional context"
            value={form.notes}
            onChange={update("notes")}
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            disabled={!canSave}
            onClick={() => canSave && onSave({ id: uid(), ...form })}
            className="px-4 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium"
          >
            Save
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* ---------------------------- App ---------------------------- */

export default function InternTrackApp() {
  const [page, setPage] = useState("dashboard");
  const [applications, setApplications] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [showAppModal, setShowAppModal] = useState(false);
  const [showDocModal, setShowDocModal] = useState(false);

  const addApplication = (app) => {
    setApplications((prev) => [app, ...prev]);
    setShowAppModal(false);
  };
  const deleteApplication = (id) =>
    setApplications((prev) => prev.filter((a) => a.id !== id));

  const addDocument = (doc) => {
    setDocuments((prev) => [doc, ...prev]);
    setShowDocModal(false);
  };
  const deleteDocument = (id) =>
    setDocuments((prev) => prev.filter((d) => d.id !== id));

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans text-slate-900">
      <Sidebar page={page} setPage={setPage} />

      <main className="flex-1 px-10 py-8 max-w-6xl">
        {page === "dashboard" && (
          <Dashboard
            applications={applications}
            setPage={setPage}
            openNewApplication={() => setShowAppModal(true)}
          />
        )}
        {page === "applications" && (
          <Applications
            applications={applications}
            openNewApplication={() => setShowAppModal(true)}
            deleteApplication={deleteApplication}
          />
        )}
        {page === "calendar" && <Calendar applications={applications} />}
        {page === "resume" && <ResumeReview />}
        {page === "documents" && (
          <Documents
            documents={documents}
            openNewDocument={() => setShowDocModal(true)}
            deleteDocument={deleteDocument}
          />
        )}
      </main>

      {showAppModal && (
        <NewApplicationModal
          onClose={() => setShowAppModal(false)}
          onSave={addApplication}
        />
      )}
      {showDocModal && (
        <NewDocumentModal
          onClose={() => setShowDocModal(false)}
          onSave={addDocument}
        />
      )}
    </div>
  );
}

/* ---------------------------------------------------------
   Persistence note: this version keeps everything in React
   state so it works as a standalone preview. To persist data
   across reloads in your own project, replace the useState
   calls for `applications` and `documents` with a small
   localStorage-backed hook, e.g.:

   function usePersistedState(key, initial) {
     const [state, setState] = useState(() => {
       const saved = localStorage.getItem(key);
       return saved ? JSON.parse(saved) : initial;
     });
     useEffect(() => {
       localStorage.setItem(key, JSON.stringify(state));
     }, [key, state]);
     return [state, setState];
   }
--------------------------------------------------------- */