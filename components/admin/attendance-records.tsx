"use client";

import { ClipboardList, Eye, Loader2, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface AttendanceRecord {
  id: number;
  student_id: number;
  course_section: string;
  date: string;
  time: string;
  status: string;
  remarks: string | null;
  student_name: string;
  student_number: string;
}

interface AttendanceSession {
  key: string;
  date: string;
  time: string;
  course_section: string;
  records: AttendanceRecord[];
}

const statusStyles: Record<string, { background: string; color: string; border: string }> = {
  present: { background: "#ecfdf5", color: "#047857", border: "#a7f3d0" },
  late: { background: "#fffbeb", color: "#b45309", border: "#fde68a" },
  absent: { background: "#fef2f2", color: "#b91c1c", border: "#fecaca" },
  excused: { background: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe" },
};

const slipRemarks = ["without Admission Slip", "with Admission Slip"];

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

const StatusBadge = ({ status }: { status: string }) => {
  const style = statusStyles[status] ?? statusStyles.excused;
  return (
    <span
      className="d-inline-block rounded-pill px-2 fw-bold text-capitalize"
      style={{
        fontSize: "0.625rem",
        background: style.background,
        color: style.color,
        border: `1px solid ${style.border}`,
      }}
    >
      {status}
    </span>
  );
};

export function AttendanceRecords() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [section, setSection] = useState<string>("all");
  const [date, setDate] = useState<string>("all");
  const [openSession, setOpenSession] = useState<AttendanceSession | null>(null);
  const [savingRemarksId, setSavingRemarksId] = useState<number | null>(null);
  const [remarksError, setRemarksError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const deleteIds = async (ids: number[]) => {
    setDeleting(true);
    setDeleteError(null);
    try {
      const response = await fetch("/api/admin-attendance", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to delete records.");
      setRecords((prev) => prev.filter((r) => !ids.includes(r.id)));
      setOpenSession((prev) => {
        if (!prev) return prev;
        const remaining = prev.records.filter((r) => !ids.includes(r.id));
        return remaining.length > 0 ? { ...prev, records: remaining } : null;
      });
      return true;
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : "Failed to delete records.");
      return false;
    } finally {
      setDeleting(false);
    }
  };

  const deleteSession = async (session: AttendanceSession) => {
    const ok = window.confirm(
      `Delete all ${session.records.length} attendance records for ${session.course_section} on ${formatDate(session.date)} at ${formatTime(session.time)}?`,
    );
    if (ok) await deleteIds(session.records.map((r) => r.id));
  };

  const updateRemarks = async (record: AttendanceRecord, remarks: string) => {
    setSavingRemarksId(record.id);
    setRemarksError(null);
    try {
      const response = await fetch("/api/admin-attendance", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: record.id, remarks }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to update remarks.");
      const apply = (rows: AttendanceRecord[]) =>
        rows.map((r) => (r.id === record.id ? { ...r, remarks } : r));
      setRecords(apply);
      setOpenSession((prev) =>
        prev ? { ...prev, records: apply(prev.records) } : prev,
      );
    } catch (err) {
      setRemarksError(err instanceof Error ? err.message : "Failed to update remarks.");
    } finally {
      setSavingRemarksId(null);
    }
  };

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

  useEffect(() => {
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenSession(null);
    };
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, []);

  const sectionOptions = useMemo(() => {
    const set = new Set<string>();
    for (const record of records) {
      if (record.course_section) set.add(record.course_section);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [records]);

  const dateOptions = useMemo(() => {
    const set = new Set<string>();
    for (const record of records) {
      if (section === "all" || record.course_section === section) set.add(record.date);
    }
    return [...set].sort((a, b) => b.localeCompare(a));
  }, [records, section]);

  const sessions = useMemo(() => {
    const map = new Map<string, AttendanceSession>();
    for (const record of records) {
      if (section !== "all" && record.course_section !== section) continue;
      if (date !== "all" && record.date !== date) continue;
      const key = `${record.date}|${record.time}|${record.course_section}`;
      let session = map.get(key);
      if (!session) {
        session = {
          key,
          date: record.date,
          time: record.time,
          course_section: record.course_section,
          records: [],
        };
        map.set(key, session);
      }
      session.records.push(record);
    }
    for (const session of map.values()) {
      session.records.sort((a, b) => a.student_name.localeCompare(b.student_name));
    }
    return [...map.values()].sort(
      (a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time),
    );
  }, [records, section, date]);

  const sessionCounts = (session: AttendanceSession) => {
    const tally = { present: 0, late: 0, absent: 0, excused: 0 };
    for (const record of session.records) {
      if (record.status in tally) tally[record.status as keyof typeof tally] += 1;
    }
    return tally;
  };

  return (
    <div className="portal-card overflow-hidden">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 px-4 pt-4 pb-3">
        <div>
          <h2 className="fw-bold text-portal mb-1" style={{ fontSize: "0.9375rem" }}>
            Attendance records
          </h2>
          <p className="text-portal-faint mb-0" style={{ fontSize: "0.75rem" }}>
            {sessions.length} session{sessions.length === 1 ? "" : "s"} recorded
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
          <select
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="portal-input portal-select"
            style={{ width: "12rem", fontSize: "0.8125rem" }}
            aria-label="Filter by date"
          >
            <option value="all">All dates</option>
            {dateOptions.map((option) => (
              <option key={option} value={option}>
                {formatDate(option)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {deleteError && (
        <div className="px-4 pb-3">
          <p className="portal-alert-error mb-0">{deleteError}</p>
        </div>
      )}

      {loadState === "loading" && (
        <div className="p-5 text-center">
          <Loader2 size={20} className="spin text-portal-faint" />
          <p className="text-portal-faint small mt-2 mb-0">Loading records…</p>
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

      {loadState === "ready" && sessions.length === 0 && (
        <div className="p-5 text-center">
          <span className="icon-tile mx-auto" style={{ width: "3rem", height: "3rem" }}>
            <ClipboardList size={22} />
          </span>
          <p className="text-portal-soft small mt-3 mb-0">
            {records.length === 0
              ? "No attendance recorded yet. Use Take attendance to log a session."
              : "No sessions match your filters."}
          </p>
        </div>
      )}

      {loadState === "ready" && sessions.length > 0 && (
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                {["Date", "Time", "Section", "Summary", ""].map((head) => (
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
              {sessions.map((session) => {
                const counts = sessionCounts(session);
                return (
                  <tr key={session.key} className="border-top portal-border">
                    <td className="px-4 py-3">
                      <span className="fw-semibold text-portal small">{formatDate(session.date)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-portal-soft small">{formatTime(session.time)}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-portal-soft small">{session.course_section}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-portal-faint small">
                        {counts.present} P / {counts.late} L / {counts.absent} A / {counts.excused} E
                      </span>
                    </td>
                    <td className="px-4 py-3 text-end">
                      <div className="d-flex justify-content-end gap-2">
                        <button
                          type="button"
                          onClick={() => setOpenSession(session)}
                          className="btn btn-outline-portal btn-sm"
                        >
                          <Eye size={13} className="me-1" /> View record
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteSession(session)}
                          disabled={deleting}
                          className="btn btn-outline-portal btn-sm"
                          style={{ color: "#dc2626" }}
                          aria-label={`Delete attendance for ${session.course_section} on ${formatDate(session.date)}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {openSession && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: "rgba(0, 0, 0, 0.45)", zIndex: 1050 }}
          onClick={() => setOpenSession(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Attendance session details"
        >
          <div
            className="portal-card overflow-hidden w-100"
            style={{ maxWidth: "42rem", maxHeight: "80vh", display: "flex", flexDirection: "column" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between gap-3 px-4 pt-4 pb-3">
              <div>
                <h2 className="fw-bold text-portal mb-1" style={{ fontSize: "0.9375rem" }}>
                  {openSession.course_section}
                </h2>
                <p className="text-portal-faint mb-0" style={{ fontSize: "0.75rem" }}>
                  {formatDate(openSession.date)} · {formatTime(openSession.time)} ·{" "}
                  {openSession.records.length} student{openSession.records.length === 1 ? "" : "s"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpenSession(null)}
                className="theme-toggle portal-focus"
                aria-label="Close"
              >
                <X size={16} style={{ position: "static" }} />
              </button>
            </div>
            {remarksError && (
              <div className="px-4 pb-2">
                <p className="portal-alert-error mb-0">{remarksError}</p>
              </div>
            )}
            <div className="table-responsive overflow-auto">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    {["Student", "Status", "Remarks"].map((head) => (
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
                  {openSession.records.map((record) => (
                    <tr key={record.id} className="border-top portal-border">
                      <td className="px-4 py-3">
                        <p className="fw-semibold text-portal small mb-0">{record.student_name}</p>
                        <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
                          {record.student_number}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={record.status} />
                      </td>
                      <td className="px-4 py-3" style={{ minWidth: "13rem" }}>
                        {record.status === "present" ? (
                          <span className="text-portal-faint small">Not Applicable</span>
                        ) : (
                          <select
                            value={
                              slipRemarks.includes(record.remarks ?? "")
                                ? (record.remarks as string)
                                : "without Admission Slip"
                            }
                            onChange={(e) => updateRemarks(record, e.target.value)}
                            disabled={savingRemarksId === record.id}
                            className="portal-input portal-select"
                            style={{ fontSize: "0.75rem", paddingTop: "0.375rem", paddingBottom: "0.375rem" }}
                            aria-label={`Remarks for ${record.student_name}`}
                          >
                            {slipRemarks.map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="d-flex justify-content-end gap-2 px-4 py-3 border-top portal-border">
              <button
                type="button"
                onClick={() => deleteSession(openSession)}
                disabled={deleting}
                className="btn btn-outline-portal btn-sm"
                style={{ color: "#dc2626" }}
              >
                <Trash2 size={13} className="me-1" /> Delete session
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
