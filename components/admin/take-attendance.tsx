"use client";

import { CalendarCheck, Check, Loader2, Save } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface Student {
  id: number;
  full_name: string;
  student_number: string;
  course_section: string;
  is_active: boolean;
}

interface ExistingRecord {
  student_id: number;
  course_section: string;
  date: string;
  status: string;
  remarks: string | null;
  created_at: string | null;
}

const statusOptions = ["present", "late", "absent", "excused"] as const;

const statusActiveStyles: Record<string, { background: string; color: string; border: string }> = {
  present: { background: "#ecfdf5", color: "#047857", border: "#a7f3d0" },
  late: { background: "#fffbeb", color: "#b45309", border: "#fde68a" },
  absent: { background: "#fef2f2", color: "#b91c1c", border: "#fecaca" },
  excused: { background: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe" },
};

const slipRemarks = ["without Admission Slip", "with Admission Slip"];

const remarksForStatus = (status: string, current?: string) =>
  status === "present"
    ? "Not Applicable"
    : slipRemarks.includes(current ?? "")
      ? (current as string)
      : "without Admission Slip";

const todayLocal = () => new Date().toLocaleDateString("en-CA");
const nowLocal = () => new Date().toTimeString().slice(0, 8);

export function TakeAttendance() {
  const [students, setStudents] = useState<Student[]>([]);
  const [existing, setExisting] = useState<ExistingRecord[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [section, setSection] = useState<string>("");
  const [date, setDate] = useState<string>(todayLocal);
  const [time, setTime] = useState<string>(nowLocal);
  const [statuses, setStatuses] = useState<Record<number, string>>({});
  const [remarks, setRemarks] = useState<Record<number, string>>({});
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  const load = async () => {
    setLoadState("loading");
    try {
      const [studentsRes, attendanceRes] = await Promise.all([
        fetch("/api/students", { cache: "no-store" }),
        fetch("/api/admin-attendance", { cache: "no-store" }),
      ]);
      const studentsJson = await studentsRes.json().catch(() => ({}));
      const attendanceJson = await attendanceRes.json().catch(() => ({}));
      if (!studentsRes.ok) throw new Error(studentsJson.error ?? "Failed to load students.");
      if (!attendanceRes.ok) throw new Error(attendanceJson.error ?? "Failed to load attendance.");
      const roster: Student[] = (studentsJson.students ?? []).filter((s: Student) => s.is_active);
      setStudents(roster);
      setExisting(attendanceJson.records ?? []);
      setSection((current) => current || roster[0]?.course_section || "");
      setLoadState("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load students.");
      setLoadState("error");
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    const tick = setInterval(() => {
      setDate(todayLocal());
      setTime(nowLocal());
    }, 1000);
    return () => clearInterval(tick);
  }, []);

  const sectionOptions = useMemo(() => {
    const set = new Set<string>();
    for (const student of students) {
      if (student.course_section) set.add(student.course_section);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [students]);

  const roster = useMemo(
    () => students.filter((s) => s.course_section === section),
    [students, section],
  );

  useEffect(() => {
    const nextStatuses: Record<number, string> = {};
    const nextRemarks: Record<number, string> = {};
    for (const student of roster) {
      const record = existing.find(
        (r) => r.student_id === student.id && r.date === date && r.course_section === section,
      );
      const status = record?.status ?? "present";
      nextStatuses[student.id] = status;
      nextRemarks[student.id] = record?.remarks ?? remarksForStatus(status);
    }
    setStatuses(nextStatuses);
    setRemarks(nextRemarks);
    setSaveMessage(null);
  }, [roster, existing, date, section]);

  const setAll = (status: string) => {
    setStatuses(Object.fromEntries(roster.map((s) => [s.id, status])));
  };

  const save = async () => {
    if (roster.length === 0 || saving) return;
    setSaving(true);
    setSaveMessage(null);
    try {
      const response = await fetch("/api/admin-attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          time,
          records: roster.map((student) => ({
            student_id: student.id,
            status: statuses[student.id] ?? "present",
            remarks: remarks[student.id] ?? "Not Applicable",
          })),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to save attendance.");
      setSaveMessage({ kind: "ok", text: `Attendance saved — ${result.saved ?? roster.length} records.` });
      load();
    } catch (err) {
      setSaveMessage({
        kind: "error",
        text: err instanceof Error ? err.message : "Failed to save attendance.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="d-grid gap-4">
      <div className="portal-card p-4">
        <div className="d-flex flex-wrap align-items-end gap-3">
          <div>
            <label htmlFor="attendance-section" className="text-portal-faint fw-semibold d-block mb-1" style={{ fontSize: "0.6875rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Course &amp; section
            </label>
            <select
              id="attendance-section"
              value={section}
              onChange={(e) => setSection(e.target.value)}
              className="portal-input portal-select"
              style={{ minWidth: "14rem", fontSize: "0.8125rem" }}
            >
              {sectionOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="attendance-date" className="text-portal-faint fw-semibold d-block mb-1" style={{ fontSize: "0.6875rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Date
            </label>
            <input
              id="attendance-date"
              type="date"
              value={date}
              readOnly
              aria-readonly="true"
              className="portal-input"
              style={{ fontSize: "0.8125rem" }}
            />
          </div>
          <div>
            <label htmlFor="attendance-time" className="text-portal-faint fw-semibold d-block mb-1" style={{ fontSize: "0.6875rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              Time
            </label>
            <input
              id="attendance-time"
              type="time"
              step={1}
              value={time}
              readOnly
              aria-readonly="true"
              className="portal-input"
              style={{ fontSize: "0.8125rem" }}
            />
          </div>
        </div>
      </div>

      <div className="portal-card overflow-hidden">
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 px-4 pt-4 pb-3">
          <div>
            <h2 className="fw-bold text-portal mb-1" style={{ fontSize: "0.9375rem" }}>
              Roster — {section || "No section selected"}
            </h2>
            <p className="text-portal-faint mb-0" style={{ fontSize: "0.75rem" }}>
              Everyone starts as present — change only the exceptions, then save.
            </p>
          </div>
          <div className="d-flex gap-2">
            <button type="button" onClick={() => setAll("present")} className="btn btn-outline-portal btn-sm">
              <Check size={13} className="me-1" /> Mark all present
            </button>
            <button
              type="button"
              onClick={save}
              disabled={saving || loadState !== "ready" || roster.length === 0}
              className="btn btn-portal btn-sm"
            >
              {saving ? <Loader2 size={13} className="spin me-1" /> : <Save size={13} className="me-1" />}
              Save attendance
            </button>
          </div>
        </div>

        {saveMessage && (
          <div className="px-4 pb-3">
            <p className={saveMessage.kind === "ok" ? "portal-alert-success mb-0" : "portal-alert-error mb-0"}>
              {saveMessage.text}
            </p>
          </div>
        )}

        {loadState === "loading" && (
          <div className="p-5 text-center">
            <Loader2 size={20} className="spin text-portal-faint" />
            <p className="text-portal-faint small mt-2 mb-0">Loading roster…</p>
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

        {loadState === "ready" && roster.length === 0 && (
          <div className="p-5 text-center">
            <span className="icon-tile mx-auto" style={{ width: "3rem", height: "3rem" }}>
              <CalendarCheck size={22} />
            </span>
            <p className="text-portal-soft small mt-3 mb-0">
              No active students in this section yet.
            </p>
          </div>
        )}

        {loadState === "ready" && roster.length > 0 && (
          <div className="table-responsive">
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
                {roster.map((student) => {
                  const current = statuses[student.id] ?? "present";
                  return (
                    <tr key={student.id} className="border-top portal-border">
                      <td className="px-4 py-3" style={{ minWidth: "12rem" }}>
                        <p className="fw-semibold text-portal small mb-0">{student.full_name}</p>
                        <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
                          {student.student_number}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="d-flex gap-1">
                          {statusOptions.map((status) => {
                            const active = current === status;
                            const style = statusActiveStyles[status];
                            return (
                              <button
                                key={status}
                                type="button"
                                onClick={() => {
                                  setStatuses((prev) => ({ ...prev, [student.id]: status }));
                                  setRemarks((prev) => ({
                                    ...prev,
                                    [student.id]: remarksForStatus(status, prev[student.id]),
                                  }));
                                }}
                                className="portal-focus d-grid rounded-circle fw-bold border"
                                style={{
                                  width: "2.5rem",
                                  height: "2.5rem",
                                  placeItems: "center",
                                  fontSize: "0.8125rem",
                                  background: active ? style.background : "transparent",
                                  color: active ? style.color : "var(--portal-text-faint)",
                                  borderColor: active ? style.border : "var(--portal-border)",
                                }}
                                title={status}
                                aria-label={`${student.full_name}: ${status}`}
                                aria-pressed={active}
                              >
                                {status[0].toUpperCase()}
                              </button>
                            );
                          })}
                        </div>
                      </td>
                      <td className="px-4 py-3" style={{ minWidth: "12rem" }}>
                        {current === "present" ? (
                          <span className="text-portal-faint small">Not Applicable</span>
                        ) : (
                          <select
                            value={remarks[student.id] ?? "without Admission Slip"}
                            onChange={(e) =>
                              setRemarks((prev) => ({ ...prev, [student.id]: e.target.value }))
                            }
                            className="portal-input portal-select"
                            style={{ fontSize: "0.75rem", paddingTop: "0.375rem", paddingBottom: "0.375rem" }}
                            aria-label={`Remarks for ${student.full_name}`}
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
