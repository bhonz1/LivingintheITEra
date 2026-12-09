"use client";

import {
  Check,
  ClipboardList,
  ExternalLink,
  Loader2,
  Search,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { chapters } from "@/lib/chapters";

interface ActivityRecord {
  id: number;
  student_id: number;
  activity_id: number;
  score: number | null;
  updated_at: string;
  student_name: string;
  student_number: string;
  course_section: string;
  activity_code: string;
  activity_title: string;
  chapter_id: number | null;
  total_score: number | null;
  gform_link: string | null;
}

const draftKey = (studentId: number, activityId: number) => `${studentId}:${activityId}`;

const presetScoresFor = (total: number | null) => {
  if (total == null || total <= 0) return [2, 4, 6, 8, 10];
  const presets = [0.25, 0.5, 0.75, 1].map((f) => Math.round(total * f));
  return [...new Set(presets)];
};

const formatDateTime = (value: string | null) =>
  value
    ? new Date(value).toLocaleString("en-PH", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "—";

export function ActivityRecordsManager() {
  const [records, setRecords] = useState<ActivityRecord[]>([]);
  const [sections, setSections] = useState<string[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [chapterFilter, setChapterFilter] = useState<number | "all">("all");
  const [sectionFilter, setSectionFilter] = useState<string>("all");
  const [scoreDrafts, setScoreDrafts] = useState<Record<string, string>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoadState("loading");
    try {
      const response = await fetch("/api/admin-activity-records", { cache: "no-store" });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to load activity records.");
      const rows: ActivityRecord[] = result.records ?? [];
      setRecords(rows);
      setScoreDrafts(
        Object.fromEntries(
          rows.map((r) => [draftKey(r.student_id, r.activity_id), r.score?.toString() ?? ""]),
        ),
      );
      setLoadState("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load activity records.");
      setLoadState("error");
    }
  }, []);

  useEffect(() => {
    void load();
    (async () => {
      try {
        const response = await fetch("/api/students", { cache: "no-store" });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) return;
        const rows = (data.students ?? []) as { course_section: string | null }[];
        const unique = new Set<string>(
          rows.map((s) => s.course_section).filter((v): v is string => !!v),
        );
        setSections([...unique].sort((a, b) => a.localeCompare(b)));
      } catch {
        /* section list unavailable — filter falls back to sections in records */
      }
    })();
  }, [load]);

  const chapterOptions = useMemo(() => {
    const map = new Map<number, string>(chapters.map((c) => [c.id, c.title]));
    for (const record of records) {
      if (record.chapter_id != null && !map.has(record.chapter_id)) {
        map.set(record.chapter_id, `Chapter ${record.chapter_id}`);
      }
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [records]);

  const sectionOptions = useMemo(() => {
    const set = new Set<string>(sections);
    for (const record of records) {
      if (record.course_section) set.add(record.course_section);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [sections, records]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((record) => {
      if (chapterFilter !== "all" && record.chapter_id !== chapterFilter) return false;
      if (sectionFilter !== "all" && record.course_section !== sectionFilter) return false;
      if (!q) return true;
      return (
        record.student_name.toLowerCase().includes(q) ||
        record.student_number.toLowerCase().includes(q) ||
        record.activity_code.toLowerCase().includes(q) ||
        record.activity_title.toLowerCase().includes(q)
      );
    });
  }, [records, query, chapterFilter, sectionFilter]);

  const saveScore = async (record: ActivityRecord) => {
    const key = draftKey(record.student_id, record.activity_id);
    const draft = (scoreDrafts[key] ?? "").trim();
    const score = draft === "" ? null : Number(draft);
    if (score !== null && (!Number.isFinite(score) || score < 0)) {
      setSaveError(`Score for ${record.student_name} must be 0 or higher.`);
      return;
    }
    if (score !== null && record.total_score != null && score > record.total_score) {
      setSaveError(`Score for ${record.student_name} cannot exceed ${record.total_score}.`);
      return;
    }
    setSaveError(null);
    setSavingKey(key);
    try {
      const response = await fetch("/api/admin-activity-records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: record.student_id,
          activityId: record.activity_id,
          score,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to save score.");
      setRecords((prev) =>
        prev.map((r) =>
          r.id === record.id ? { ...r, score, updated_at: new Date().toISOString() } : r,
        ),
      );
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Failed to save score.");
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <section className="portal-card p-0 overflow-hidden">
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 p-4 border-bottom portal-border">
        <div className="d-flex align-items-center gap-3">
          <span className="icon-tile" style={{ width: "2.5rem", height: "2.5rem" }}>
            <ClipboardList size={18} />
          </span>
          <div>
            <h2 className="fs-6 fw-bold text-portal mb-0">Activity Scoring</h2>
            <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
              Review student activity answers and record scores.
            </p>
          </div>
        </div>
        <div className="d-flex flex-nowrap gap-2 overflow-auto">
          <select
            value={chapterFilter}
            onChange={(e) =>
              setChapterFilter(e.target.value === "all" ? "all" : Number(e.target.value))
            }
            className="portal-input portal-select"
            style={{ width: "13rem", flexShrink: 0, fontSize: "0.8125rem" }}
            aria-label="Filter by chapter"
          >
            <option value="all">All chapters</option>
            {chapterOptions.map(([id, title]) => (
              <option key={id} value={id}>
                Ch {id} — {title}
              </option>
            ))}
          </select>
          <select
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value)}
            className="portal-input portal-select"
            style={{ width: "11rem", flexShrink: 0, fontSize: "0.8125rem" }}
            aria-label="Filter by course and section"
          >
            <option value="all">All sections</option>
            {sectionOptions.map((section) => (
              <option key={section} value={section}>
                {section}
              </option>
            ))}
          </select>
          <div className="position-relative" style={{ flexShrink: 0 }}>
            <Search
              size={14}
              className="position-absolute top-50 translate-middle-y text-portal-faint"
              style={{ left: "0.875rem" }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search student or activity…"
              className="portal-input"
              style={{ paddingLeft: "2.25rem", width: "13rem" }}
            />
          </div>
        </div>
      </div>

      {loadState === "loading" && (
        <div className="p-5 text-center">
          <Loader2 size={20} className="spin text-portal-faint" />
          <p className="text-portal-faint small mt-2 mb-0">Loading activity records…</p>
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
              ? "No activity submissions yet."
              : "No records match your search."}
          </p>
        </div>
      )}

      {loadState === "ready" && filtered.length > 0 && (
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                {["Student", "Activity", "Answers", "Score", "Updated"].map((head) => (
                  <th
                    key={head}
                    className="text-portal-faint fw-semibold px-4 py-3"
                    style={{
                      fontSize: "0.6875rem",
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}
                  >
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((record) => {
                const key = draftKey(record.student_id, record.activity_id);
                const draft = scoreDrafts[key] ?? "";
                const dirty = draft !== (record.score?.toString() ?? "");
                const presets = presetScoresFor(record.total_score);
                return (
                  <tr key={record.id} className="border-top portal-border">
                    <td className="px-4 py-3">
                      <p className="fw-semibold text-portal small mb-0">
                        {record.student_name}
                      </p>
                      <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
                        {record.student_number}
                        {record.course_section ? ` · ${record.course_section}` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3" style={{ minWidth: "12rem" }}>
                      {record.chapter_id != null && (
                        <span
                          className="d-inline-block rounded-pill px-2 fw-bold"
                          style={{
                            fontSize: "0.625rem",
                            background: "var(--portal-primary-soft)",
                            color: "var(--portal-primary-dark)",
                            border: "1px solid var(--portal-primary-soft-border)",
                          }}
                        >
                          Ch {String(record.chapter_id).padStart(2, "0")}
                        </span>
                      )}
                      <p
                        className="fw-semibold text-portal mb-0 mt-1"
                        style={{ fontSize: "0.75rem" }}
                      >
                        {record.activity_title}
                      </p>
                      <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
                        {record.activity_code}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {record.gform_link ? (
                        <a
                          href={record.gform_link}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-outline-portal btn-sm"
                          style={{ fontSize: "0.75rem", whiteSpace: "nowrap" }}
                        >
                          <ExternalLink size={12} className="me-1" /> Open form
                        </a>
                      ) : (
                        <span className="text-portal-faint small">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3" style={{ minWidth: "11rem" }}>
                      <div className="d-flex gap-1 mb-1">
                        {presets.map((value) => {
                          const active = record.score === value;
                          return (
                            <button
                              key={value}
                              type="button"
                              onClick={() =>
                                setScoreDrafts((prev) => ({ ...prev, [key]: String(value) }))
                              }
                              disabled={savingKey === key}
                              title={`Score ${value}`}
                              className="rounded-pill fw-bold border-0"
                              style={{
                                fontSize: "0.625rem",
                                padding: "0.2rem 0.45rem",
                                background: active
                                  ? "var(--portal-primary)"
                                  : "var(--portal-muted)",
                                color: active ? "#fff" : "var(--portal-text-faint)",
                                border: `1px solid ${active ? "var(--portal-primary)" : "var(--portal-border)"}`,
                                transition: "all 160ms ease",
                              }}
                            >
                              {value}
                            </button>
                          );
                        })}
                      </div>
                      <div className="d-flex align-items-center gap-1">
                        <input
                          type="number"
                          min={0}
                          max={record.total_score ?? undefined}
                          step={0.5}
                          value={draft}
                          onChange={(e) =>
                            setScoreDrafts((prev) => ({ ...prev, [key]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") void saveScore(record);
                          }}
                          placeholder="—"
                          aria-label={`Score for ${record.student_name}`}
                          className="portal-input text-center"
                          style={{
                            width: "4.5rem",
                            padding: "0.3rem 0.5rem",
                            fontSize: "0.8125rem",
                          }}
                        />
                        {record.total_score != null && (
                          <span className="text-portal-faint" style={{ fontSize: "0.75rem" }}>
                            / {record.total_score}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => void saveScore(record)}
                          disabled={savingKey === key || !dirty}
                          title="Save score"
                          className="btn btn-portal btn-sm d-grid"
                          style={{
                            placeItems: "center",
                            width: "2rem",
                            height: "2rem",
                            padding: 0,
                          }}
                        >
                          {savingKey === key ? (
                            <Loader2 size={13} className="spin" />
                          ) : (
                            <Check size={13} />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3" style={{ whiteSpace: "nowrap" }}>
                      <span className="text-portal-faint" style={{ fontSize: "0.6875rem" }}>
                        {formatDateTime(record.updated_at)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {saveError && (
        <div className="px-4 pb-4">
          <p className="portal-alert-error mb-0">{saveError}</p>
        </div>
      )}
    </section>
  );
}
