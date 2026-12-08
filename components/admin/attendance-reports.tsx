"use client";

import { Loader2, PieChart, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface AttendanceRecord {
  id: number;
  student_id: number;
  course_section: string;
  date: string;
  time: string;
  status: string;
  student_name: string;
  student_number: string;
}

interface Session {
  key: string;
  date: string;
  time: string;
}

interface StudentSummary {
  student_id: number;
  student_name: string;
  student_number: string;
  course_section: string;
  present: number;
  late: number;
  absent: number;
  excused: number;
  total: number;
  bySession: Map<string, string>;
}

const statusStyles: Record<string, { background: string; color: string; border: string }> = {
  present: { background: "#ecfdf5", color: "#047857", border: "#a7f3d0" },
  late: { background: "#fffbeb", color: "#b45309", border: "#fde68a" },
  absent: { background: "#fef2f2", color: "#b91c1c", border: "#fecaca" },
  excused: { background: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe" },
};

const statusLetters: Record<string, string> = {
  present: "P",
  late: "L",
  absent: "A",
  excused: "E",
};

const formatDate = (value: string) =>
  new Date(`${value}T00:00:00`).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
  });

const formatTime = (value: string) =>
  new Date(`1970-01-01T${value}`).toLocaleTimeString("en-PH", {
    hour: "numeric",
    minute: "2-digit",
  });

export function AttendanceReports() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [section, setSection] = useState<string>("all");
  const [query, setQuery] = useState("");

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

  const sectionOptions = useMemo(() => {
    const set = new Set<string>();
    for (const record of records) {
      if (record.course_section) set.add(record.course_section);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [records]);

  const sessions = useMemo(() => {
    const map = new Map<string, Session>();
    for (const record of records) {
      if (section !== "all" && record.course_section !== section) continue;
      const key = `${record.date}|${record.time}`;
      if (!map.has(key)) map.set(key, { key, date: record.date, time: record.time });
    }
    return [...map.values()].sort(
      (a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time),
    );
  }, [records, section]);

  const summaries = useMemo(() => {
    const map = new Map<number, StudentSummary>();
    for (const record of records) {
      if (section !== "all" && record.course_section !== section) continue;
      let summary = map.get(record.student_id);
      if (!summary) {
        summary = {
          student_id: record.student_id,
          student_name: record.student_name,
          student_number: record.student_number,
          course_section: record.course_section,
          present: 0,
          late: 0,
          absent: 0,
          excused: 0,
          total: 0,
          bySession: new Map(),
        };
        map.set(record.student_id, summary);
      }
      summary.total += 1;
      if (record.status in statusLetters) {
        summary[record.status as "present" | "late" | "absent" | "excused"] += 1;
      }
      summary.bySession.set(`${record.date}|${record.time}`, record.status);
    }
    return [...map.values()].sort((a, b) => a.student_name.localeCompare(b.student_name));
  }, [records, section]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return summaries;
    return summaries.filter(
      (s) =>
        s.student_name.toLowerCase().includes(q) ||
        s.student_number.toLowerCase().includes(q),
    );
  }, [summaries, query]);

  return (
    <div className="portal-card overflow-hidden">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 px-4 pt-4 pb-3">
        <div>
          <h2 className="fw-bold text-portal mb-1" style={{ fontSize: "0.9375rem" }}>
            Attendance report
          </h2>
          <p className="text-portal-faint mb-0" style={{ fontSize: "0.75rem" }}>
            Per-student status for every recorded session.
          </p>
        </div>
        <div className="d-flex flex-wrap align-items-center gap-2">
          <select
            value={section}
            onChange={(e) => setSection(e.target.value)}
            className="portal-input portal-select"
            style={{ width: "13rem", fontSize: "0.8125rem" }}
            aria-label="Filter by course and section"
          >
            <option value="all">All sections</option>
            {sectionOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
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
          <p className="text-portal-faint small mt-2 mb-0">Loading report…</p>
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
          <span className="icon-tile mx-auto" style={{ width: "3rem", height: "3rem" }}>
            <PieChart size={22} />
          </span>
          <p className="text-portal-soft small mt-3 mb-0">
            {records.length === 0
              ? "No attendance recorded yet."
              : "No students match your search."}
          </p>
        </div>
      )}

      {loadState === "ready" && filtered.length > 0 && (
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                <th
                  className="text-portal-faint fw-semibold px-4 py-3"
                  style={{ fontSize: "0.6875rem", textTransform: "uppercase", letterSpacing: "0.08em" }}
                >
                  Student
                </th>
                {sessions.map((session) => (
                  <th
                    key={session.key}
                    className="text-portal-faint fw-semibold px-3 py-3 text-center"
                    style={{ fontSize: "0.6875rem", textTransform: "uppercase", letterSpacing: "0.08em", whiteSpace: "nowrap" }}
                  >
                    {formatDate(session.date)}
                    <span className="d-block fw-normal" style={{ fontSize: "0.625rem" }}>
                      {formatTime(session.time)}
                    </span>
                  </th>
                ))}
                <th
                  className="text-portal-faint fw-semibold px-3 py-3 text-center"
                  style={{ fontSize: "0.6875rem", textTransform: "uppercase", letterSpacing: "0.08em", minWidth: "10rem" }}
                >
                  Totals
                  <span className="d-flex flex-wrap justify-content-center gap-2 mt-1" style={{ textTransform: "none", letterSpacing: "normal" }}>
                    {(["present", "late", "absent", "excused"] as const).map((status) => (
                      <span key={status} className="d-inline-flex align-items-center gap-1 fw-normal" style={{ fontSize: "0.625rem" }}>
                        <span
                          className="d-inline-block rounded-circle"
                          style={{ width: "0.5rem", height: "0.5rem", background: statusStyles[status].color }}
                        />
                        {status}
                      </span>
                    ))}
                  </span>
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((summary) => (
                <tr key={summary.student_id} className="border-top portal-border">
                  <td className="px-4 py-3" style={{ minWidth: "11rem" }}>
                    <p className="fw-semibold text-portal small mb-0">{summary.student_name}</p>
                    <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
                      {summary.student_number}
                      {section === "all" && summary.course_section ? ` · ${summary.course_section}` : ""}
                    </p>
                  </td>
                  {sessions.map((session) => {
                    const status = summary.bySession.get(session.key);
                    const style = status ? statusStyles[status] : undefined;
                    return (
                      <td key={session.key} className="px-3 py-3 text-center">
                        {status ? (
                          <span
                            className="d-inline-block rounded-circle fw-bold"
                            style={{
                              width: "1.5rem",
                              height: "1.5rem",
                              lineHeight: "1.4rem",
                              fontSize: "0.625rem",
                              textAlign: "center",
                              background: style?.background,
                              color: style?.color,
                              border: `1px solid ${style?.border}`,
                            }}
                            title={status}
                          >
                            {statusLetters[status]}
                          </span>
                        ) : (
                          <span className="text-portal-faint small">—</span>
                        )}
                      </td>
                    );
                  })}
                  <td className="px-3 py-3">
                    <div className="d-flex justify-content-center gap-1">
                      {(["present", "late", "absent", "excused"] as const).map((status) => (
                        <span
                          key={status}
                          className="d-inline-block rounded-pill px-2 fw-bold"
                          style={{
                            fontSize: "0.6875rem",
                            background: statusStyles[status].background,
                            color: statusStyles[status].color,
                          }}
                          title={`Total ${status}`}
                        >
                          {summary[status]}
                        </span>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
