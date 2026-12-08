"use client";

import { CalendarCheck, ClipboardList, Loader2, Search, UserCheck, UserX } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface AttendanceRecord {
  id: number;
  student_id: number;
  course_section: string;
  date: string;
  time: string;
  status: string;
  remarks: string | null;
  created_at: string | null;
  student_name: string;
  student_number: string;
}

const statusStyles: Record<string, { background: string; color: string; border: string }> = {
  present: { background: "#ecfdf5", color: "#047857", border: "#a7f3d0" },
  late: { background: "#fffbeb", color: "#b45309", border: "#fde68a" },
  absent: { background: "#fef2f2", color: "#b91c1c", border: "#fecaca" },
  excused: { background: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe" },
};

const formatDate = (value: string) =>
  new Date(`${value}T00:00:00`).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

const formatTime = (value: string) =>
  new Date(`1970-01-01T${value}`).toLocaleTimeString("en-PH", {
    hour: "numeric",
    minute: "2-digit",
  });

export function AttendanceOverview() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [sectionFilter, setSectionFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const load = async () => {
    setLoadState("loading");
    try {
      const response = await fetch("/api/admin-attendance", { cache: "no-store" });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to load attendance.");
      setRecords(result.records ?? []);
      setLoadState("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load attendance.");
      setLoadState("error");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const today = new Date().toISOString().slice(0, 10);

  const stats = useMemo(() => {
    const present = records.filter((r) => r.status === "present").length;
    const late = records.filter((r) => r.status === "late").length;
    const absent = records.filter((r) => r.status === "absent").length;
    const todayCount = records.filter((r) => r.date === today).length;
    const rate = records.length > 0 ? Math.round(((present + late) / records.length) * 100) : 0;
    return { total: records.length, todayCount, absent, rate };
  }, [records, today]);

  const sectionOptions = useMemo(() => {
    const set = new Set<string>();
    for (const record of records) {
      if (record.course_section) set.add(record.course_section);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [records]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((record) => {
      if (sectionFilter !== "all" && record.course_section !== sectionFilter) return false;
      if (statusFilter !== "all" && record.status !== statusFilter) return false;
      if (!q) return true;
      return (
        record.student_name.toLowerCase().includes(q) ||
        record.student_number.toLowerCase().includes(q)
      );
    });
  }, [records, query, sectionFilter, statusFilter]);

  const cards = [
    { icon: ClipboardList, label: "Total records", value: String(stats.total) },
    { icon: CalendarCheck, label: "Logged today", value: String(stats.todayCount) },
    { icon: UserCheck, label: "Attendance rate", value: `${stats.rate}%` },
    { icon: UserX, label: "Absences", value: String(stats.absent) },
  ];

  return (
    <div className="d-grid gap-4">
      <div className="row g-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="col-sm-6 col-xl-3">
              <div className="portal-card h-100 p-4">
                <div className="d-flex align-items-center justify-content-between">
                  <p className="text-portal-faint fw-semibold mb-0" style={{ fontSize: "0.6875rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                    {card.label}
                  </p>
                  <span className="icon-tile" style={{ width: "2rem", height: "2rem" }}>
                    <Icon size={14} />
                  </span>
                </div>
                <p className="fw-bold text-portal mb-0 mt-2" style={{ fontSize: "1.5rem" }}>
                  {card.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="portal-card overflow-hidden">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 px-4 pt-4 pb-3">
          <div>
            <h2 className="fw-bold text-portal mb-1" style={{ fontSize: "0.9375rem" }}>
              Recent records
            </h2>
            <p className="text-portal-faint mb-0" style={{ fontSize: "0.75rem" }}>
              Latest attendance entries across all sections.
            </p>
          </div>
          <div className="d-flex flex-wrap align-items-center gap-2">
            <select
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              className="portal-input portal-select"
              style={{ width: "12rem", fontSize: "0.8125rem" }}
              aria-label="Filter by course and section"
            >
              <option value="all">All sections</option>
              {sectionOptions.map((section) => (
                <option key={section} value={section}>
                  {section}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="portal-input portal-select"
              style={{ width: "11rem", fontSize: "0.8125rem" }}
              aria-label="Filter by status"
            >
              <option value="all">All statuses</option>
              <option value="present">Present</option>
              <option value="late">Late</option>
              <option value="absent">Absent</option>
              <option value="excused">Excused</option>
            </select>
            <div className="position-relative" style={{ width: "13rem" }}>
              <Search
                size={14}
                className="position-absolute top-50 translate-middle-y text-portal-faint"
                style={{ left: "0.875rem" }}
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search student…"
                className="portal-input"
                style={{ paddingLeft: "2.25rem", fontSize: "0.8125rem" }}
              />
            </div>
          </div>
        </div>

        {loadState === "loading" && (
          <div className="p-5 text-center">
            <Loader2 size={20} className="spin text-portal-faint" />
            <p className="text-portal-faint small mt-2 mb-0">Loading attendance…</p>
          </div>
        )}

        {loadState === "error" && (
          <div className="p-5 text-center">
            <p className="portal-alert-error d-inline-block mb-3">{error}</p>
            <div>
              <button type="button" onClick={load} className="btn btn-outline-portal btn-sm">
                Try again
              </button>
            </div>
          </div>
        )}

        {loadState === "ready" && filtered.length === 0 && (
          <div className="p-5 text-center">
            <p className="text-portal-soft small mb-0">
              {records.length === 0
                ? "No attendance recorded yet."
                : "No records match your filters."}
            </p>
          </div>
        )}

        {loadState === "ready" && filtered.length > 0 && (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  {["Student", "Section", "Date", "Time", "Status", "Remarks"].map((head) => (
                    <th
                      key={head}
                      className="text-portal-faint fw-semibold px-4 py-3"
                      style={{ fontSize: "0.6875rem", textTransform: "uppercase", letterSpacing: "0.08em" }}
                    >
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 50).map((record) => {
                  const style = statusStyles[record.status] ?? statusStyles.excused;
                  return (
                    <tr key={record.id} className="border-top portal-border">
                      <td className="px-4 py-3">
                        <p className="fw-semibold text-portal small mb-0">{record.student_name}</p>
                        <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
                          {record.student_number}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-portal-soft small">{record.course_section}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-portal-soft small">{formatDate(record.date)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-portal-soft small">{formatTime(record.time)}</span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="d-inline-block rounded-pill px-2 fw-bold text-capitalize"
                          style={{
                            fontSize: "0.625rem",
                            background: style.background,
                            color: style.color,
                            border: `1px solid ${style.border}`,
                          }}
                        >
                          {record.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-portal-faint small">{record.remarks ?? "—"}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
