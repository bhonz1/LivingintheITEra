"use client";

import {
  Check,
  FolderOpen,
  Loader2,
  Search,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { chapters } from "@/lib/chapters";
import { recommendEssayScore, type ScoreRecommendation } from "@/lib/essay-scorer";

interface ProgressRecord {
  id: number;
  student_id: number;
  chapter_id: number;
  completed_lessons: string[];
  survey_response: number | null;
  essay_answer: string | null;
  score: number | null;
  completed_at: string | null;
  updated_at: string | null;
  student_name: string;
  student_number: string;
  course_section: string;
  chapter_title: string;
}

const presetScores = [2, 4, 6, 8, 10];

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

export function RecordsManager() {
  const [records, setRecords] = useState<ProgressRecord[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [chapterFilter, setChapterFilter] = useState<number | "all">("all");
  const [sectionFilter, setSectionFilter] = useState<string>("all");
  const [sections, setSections] = useState<string[]>([]);
  const [scoreDrafts, setScoreDrafts] = useState<Record<number, string>>({});
  const [savingId, setSavingId] = useState<number | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<Record<number, ScoreRecommendation>>({});

  const load = async () => {
    setLoadState("loading");
    try {
      const response = await fetch("/api/admin-records", { cache: "no-store" });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to load records.");
      const rows: ProgressRecord[] = result.records ?? [];
      setRecords(rows);
      setScoreDrafts(Object.fromEntries(rows.map((r) => [r.id, r.score?.toString() ?? ""])));
      setSuggestions(
        Object.fromEntries(
          rows
            .filter((r) => r.essay_answer)
            .map((r) => [r.id, recommendEssayScore(r.essay_answer as string, r.chapter_id)]),
        ),
      );
      setLoadState("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load records.");
      setLoadState("error");
    }
  };

  useEffect(() => {
    load();
    (async () => {
      try {
        const response = await fetch("/api/students", { cache: "no-store" });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) return;
        const students = (data.students ?? []) as { course_section: string | null }[];
        const unique = new Set<string>(
          students.map((s) => s.course_section).filter((v): v is string => !!v),
        );
        setSections([...unique].sort((a, b) => a.localeCompare(b)));
      } catch {
        /* section list unavailable — filter falls back to sections in records */
      }
    })();
  }, []);

  const chapterOptions = useMemo(() => {
    const map = new Map<number, string>(chapters.map((c) => [c.id, c.title]));
    for (const record of records) map.set(record.chapter_id, record.chapter_title);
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
        record.chapter_title.toLowerCase().includes(q)
      );
    });
  }, [records, query, chapterFilter, sectionFilter]);

  const saveScore = async (record: ProgressRecord, preset?: number) => {
    const draft = preset !== undefined ? String(preset) : (scoreDrafts[record.id] ?? "").trim();
    const score = draft === "" ? null : Number(draft);
    if (score !== null && (!Number.isFinite(score) || score < 0 || score > 100)) {
      setSaveError(`Score for ${record.student_name} must be between 0 and 100.`);
      return;
    }
    setSaveError(null);
    setSavingId(record.id);
    try {
      const response = await fetch("/api/admin-records", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recordId: record.id, score }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to save score.");
      setRecords((prev) =>
        prev.map((r) => (r.id === record.id ? { ...r, score } : r)),
      );
      if (preset !== undefined) {
        setScoreDrafts((prev) => ({ ...prev, [record.id]: String(preset) }));
      }
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Failed to save score.");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <section className="portal-card p-0 overflow-hidden">
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 p-4 border-bottom portal-border">
        <div className="d-flex align-items-center gap-3">
          <span className="icon-tile" style={{ width: "2.5rem", height: "2.5rem" }}>
            <FolderOpen size={18} />
          </span>
          <div>
            <h2 className="fs-6 fw-bold text-portal mb-0">Essay Scoring</h2>
            <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
              Review student essay answers and record scores.
            </p>
          </div>
        </div>
        <div className="d-flex gap-2">
          <select
            value={chapterFilter}
            onChange={(e) => setChapterFilter(e.target.value === "all" ? "all" : Number(e.target.value))}
            className="portal-input portal-select"
            style={{ maxWidth: "15rem", fontSize: "0.8125rem" }}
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
            style={{ maxWidth: "13rem", fontSize: "0.8125rem" }}
            aria-label="Filter by course and section"
          >
            <option value="all">All sections</option>
            {sectionOptions.map((section) => (
              <option key={section} value={section}>
                {section}
              </option>
            ))}
          </select>
          <div className="position-relative">
            <Search
              size={14}
              className="position-absolute top-50 translate-middle-y text-portal-faint"
              style={{ left: "0.875rem" }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search student or chapter…"
              className="portal-input"
              style={{ paddingLeft: "2.25rem", minWidth: "14rem" }}
            />
          </div>
        </div>
      </div>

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

      {loadState === "ready" && filtered.length === 0 && (
        <div className="p-5 text-center">
          <p className="text-portal-soft small mb-0">
            {records.length === 0
              ? "No student progress recorded yet."
              : "No records match your search."}
          </p>
        </div>
      )}

      {loadState === "ready" && filtered.length > 0 && (
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                {["Student", "Chapter", "Essay Answer", "AI Suggest", "Score"].map((head) => (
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
              {filtered.map((record) => {
                const draft = scoreDrafts[record.id] ?? "";
                const dirty = draft !== (record.score?.toString() ?? "");
                return (
                  <tr key={record.id} className="border-top portal-border">
                    <td className="px-4 py-3">
                      <p className="fw-semibold text-portal small mb-0">{record.student_name}</p>
                      <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
                        {record.student_number}
                      </p>
                    </td>
                    <td className="px-4 py-3">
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
                      <p className="text-portal-soft mb-0 mt-1" style={{ fontSize: "0.75rem" }}>
                        {record.chapter_title}
                      </p>
                    </td>
                    <td className="px-4 py-3" style={{ minWidth: "16rem", maxWidth: "26rem" }}>
                      {record.essay_answer ? (
                        <p
                          className="text-portal-soft small mb-1"
                          style={{ lineHeight: 1.7, whiteSpace: "pre-wrap" }}
                        >
                          {record.essay_answer}
                        </p>
                      ) : (
                        <span className="text-portal-faint small d-block mb-1">
                          No essay
                        </span>
                      )}
                      <span className="text-portal-faint" style={{ fontSize: "0.6875rem" }}>
                        {formatDateTime(record.completed_at)}
                      </span>
                    </td>
                    <td className="px-4 py-3" style={{ minWidth: "10rem" }}>
                      {suggestions[record.id] ? (
                        <div
                          className="rounded-3 border p-2"
                          style={{
                            background: "var(--portal-primary-soft)",
                            borderColor: "var(--portal-primary-soft-border)",
                            maxWidth: "14rem",
                          }}
                        >
                          <p
                            className="d-flex align-items-center gap-1 fw-bold mb-1"
                            style={{ fontSize: "0.75rem", color: "var(--portal-primary-dark)" }}
                          >
                            <Sparkles size={11} />
                            Suggested: {suggestions[record.id].score}/10
                            <span className="fw-normal text-portal-faint ms-1" style={{ fontSize: "0.625rem" }}>
                              ({suggestions[record.id].confidence} confidence)
                            </span>
                          </p>
                          <p className="text-portal-soft mb-1" style={{ fontSize: "0.625rem" }}>
                            Organization {suggestions[record.id].organization}/5 ({suggestions[record.id].orgLevel})
                            {" · "}
                            Completeness {suggestions[record.id].completeness}/5 ({suggestions[record.id].completenessLevel})
                          </p>
                          <ul className="mb-0 ps-3">
                            {suggestions[record.id].reasons.map((reason, i) => (
                              <li key={i} className="text-portal-soft" style={{ fontSize: "0.625rem", lineHeight: 1.5 }}>
                                {reason}
                              </li>
                            ))}
                          </ul>
                        </div>
                      ) : (
                        <span className="text-portal-faint" style={{ fontSize: "0.75rem" }}>—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="d-flex gap-1 mb-1">
                        {presetScores.map((value) => {
                          const active = record.score === value;
                          return (
                            <button
                              key={value}
                              type="button"
                              onClick={() => saveScore(record, value)}
                              disabled={savingId === record.id}
                              title={`Score ${value}`}
                              className="rounded-pill fw-bold border-0"
                              style={{
                                fontSize: "0.625rem",
                                padding: "0.2rem 0.45rem",
                                background: active ? "var(--portal-primary)" : "var(--portal-muted)",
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
                          max={100}
                          step={0.5}
                          value={draft}
                          onChange={(e) =>
                            setScoreDrafts((prev) => ({ ...prev, [record.id]: e.target.value }))
                          }
                          onKeyDown={(e) => {
                            if (e.key === "Enter") saveScore(record);
                          }}
                          placeholder="—"
                          aria-label={`Score for ${record.student_name}`}
                          className="portal-input text-center"
                          style={{ width: "4.5rem", padding: "0.3rem 0.5rem", fontSize: "0.8125rem" }}
                        />
                        <button
                          type="button"
                          onClick={() => saveScore(record)}
                          disabled={savingId === record.id || !dirty}
                          title="Save score"
                          className="btn btn-portal btn-sm d-grid"
                          style={{ placeItems: "center", width: "2rem", height: "2rem", padding: 0 }}
                        >
                          {savingId === record.id ? <Loader2 size={13} className="spin" /> : <Check size={13} />}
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

      {saveError && (
        <div className="px-4 pb-4">
          <p className="portal-alert-error mb-0">{saveError}</p>
        </div>
      )}
    </section>
  );
}
