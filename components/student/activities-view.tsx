"use client";

import { ArrowRight, ClipboardList, Loader2, Lock, Puzzle } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

interface Activity {
  id: number;
  chapter_id: number;
  chapter_title: string;
  activity_code: string;
  title: string;
  instruction: string | null;
  total_score: number | null;
  gform_link: string | null;
  is_enable: boolean;
  my_score: number | null;
  my_recorded_at: string | null;
}

const statusStyle = {
  scored: {
    background: "#ecfdf5",
    color: "#047857",
    border: "1px solid #a7f3d0",
  },
  pending: {
    background: "#fffbeb",
    color: "#b45309",
    border: "1px solid #fde68a",
  },
  none: {
    background: "var(--portal-muted)",
    color: "var(--portal-text-faint)",
    border: "1px solid var(--portal-border)",
  },
} as const;

export function ActivitiesView() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [chapterFilter, setChapterFilter] = useState<number | "all">("all");

  const load = async () => {
    setLoadState("loading");
    try {
      const response = await fetch("/api/student-activities", { cache: "no-store" });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to load activities.");
      setActivities(result.activities ?? []);
      setLoadState("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load activities.");
      setLoadState("error");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const chapterOptions = useMemo(() => {
    const map = new Map<number, string>();
    for (const activity of activities) {
      map.set(activity.chapter_id, activity.chapter_title);
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [activities]);

  const filtered = useMemo(
    () =>
      chapterFilter === "all"
        ? activities
        : activities.filter((a) => a.chapter_id === chapterFilter),
    [activities, chapterFilter],
  );

  const doneCount = useMemo(
    () => activities.filter((a) => a.my_recorded_at !== null || a.my_score !== null).length,
    [activities],
  );

  return (
    <div>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <p className="text-portal-faint mb-0" style={{ fontSize: "0.8125rem" }}>
          {activities.length} activit{activities.length === 1 ? "y" : "ies"} · {doneCount}{" "}
          submitted or scored
        </p>
        {chapterOptions.length > 1 && (
          <select
            value={chapterFilter}
            onChange={(e) =>
              setChapterFilter(e.target.value === "all" ? "all" : Number(e.target.value))
            }
            className="portal-input portal-select"
            style={{ maxWidth: "15rem", fontSize: "0.8125rem" }}
            aria-label="Filter by chapter"
          >
            <option value="all">All chapters</option>
            {chapterOptions.map(([id, title]) => (
              <option key={id} value={id}>
                Chapter {id} — {title}
              </option>
            ))}
          </select>
        )}
      </div>

      {loadState === "loading" && (
        <div className="portal-card p-5 mt-4 text-center">
          <Loader2 size={20} className="spin text-portal-faint" />
          <p className="text-portal-faint small mt-2 mb-0">Loading activities…</p>
        </div>
      )}

      {loadState === "error" && (
        <div className="portal-card p-5 mt-4 text-center">
          <p className="portal-alert-error d-inline-block mb-3">{error}</p>
          <div>
            <button type="button" onClick={load} className="btn btn-outline-portal btn-sm">
              Try again
            </button>
          </div>
        </div>
      )}

      {loadState === "ready" && filtered.length === 0 && (
        <div className="portal-card p-5 mt-4 text-center">
          <span className="icon-tile mx-auto" style={{ width: "3rem", height: "3rem" }}>
            <ClipboardList size={22} />
          </span>
          <p className="text-portal-soft small mt-3 mb-0">
            {activities.length === 0
              ? "Your activities will appear here once your instructor publishes them."
              : "No activities in this chapter yet."}
          </p>
        </div>
      )}

      {loadState === "ready" && filtered.length > 0 && (
        <div className="row g-3 mt-1">
          {filtered.map((activity) => {
            const locked = !activity.is_enable;
            const scored = activity.my_score !== null;
            const submitted = activity.my_recorded_at !== null;
            const status = locked
              ? { label: "Locked", style: statusStyle.none }
              : scored
                ? { label: `${activity.my_score}${activity.total_score != null ? `/${activity.total_score}` : ""} pts`, style: statusStyle.scored }
                : submitted
                  ? { label: "Pending score", style: statusStyle.pending }
                  : { label: "Not submitted", style: statusStyle.none };
            const inner = (
              <>
                <div className="d-flex align-items-start gap-3">
                  <span
                    className="icon-tile flex-shrink-0"
                    style={{ width: "2.75rem", height: "2.75rem" }}
                  >
                    {locked ? <Lock size={18} /> : <Puzzle size={18} />}
                  </span>
                  <div className="flex-grow-1 min-w-0">
                    <p
                      className="text-portal-faint mb-1"
                      style={{
                        fontSize: "0.625rem",
                        textTransform: "uppercase",
                        letterSpacing: "0.08em",
                      }}
                    >
                      Chapter {activity.chapter_id} · {activity.activity_code}
                    </p>
                    <p
                      className="fw-bold text-portal mb-0"
                      style={{ fontSize: "0.9375rem", lineHeight: 1.4 }}
                    >
                      {activity.title}
                    </p>
                  </div>
                </div>

                {activity.instruction && (
                  <p
                    className="text-portal-soft mt-3 mb-0"
                    style={{
                      fontSize: "0.8125rem",
                      lineHeight: 1.6,
                      display: "-webkit-box",
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: "vertical",
                      overflow: "hidden",
                    }}
                  >
                    {activity.instruction}
                  </p>
                )}

                <div className="d-flex align-items-center justify-content-between gap-2 mt-auto pt-3 mt-3 border-top portal-border">
                  <div className="d-flex align-items-center gap-2 min-w-0">
                    <span className="fw-bold text-portal" style={{ fontSize: "0.8125rem" }}>
                      {activity.total_score != null ? `${activity.total_score} pts` : "—"}
                    </span>
                    <span
                      className="d-inline-block rounded-pill px-2 fw-bold text-truncate"
                      style={{ fontSize: "0.625rem", ...status.style }}
                    >
                      {status.label}
                    </span>
                  </div>
                  {locked ? (
                    <span
                      className="d-inline-flex align-items-center fw-bold flex-shrink-0 text-portal-faint"
                      style={{ fontSize: "0.75rem" }}
                    >
                      <Lock size={13} className="me-1" /> Locked
                    </span>
                  ) : (
                    <span
                      className="d-inline-flex align-items-center fw-bold flex-shrink-0"
                      style={{ fontSize: "0.75rem", color: "var(--portal-primary)" }}
                    >
                      View <ArrowRight size={13} className="ms-1" />
                    </span>
                  )}
                </div>
              </>
            );
            return (
              <div key={activity.id} className="col-md-6 col-xl-4">
                {locked ? (
                  <div
                    className="portal-card h-100 p-4 d-flex flex-column"
                    style={{ opacity: 0.65 }}
                  >
                    {inner}
                  </div>
                ) : (
                  <Link
                    href={`/student-dashboard/activities/${encodeURIComponent(activity.activity_code)}`}
                    className="portal-card portal-card-hover h-100 p-4 d-flex flex-column text-decoration-none"
                  >
                    {inner}
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
