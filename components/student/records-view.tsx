"use client";

import {
  ClipboardList,
  FileText,
  Loader2,
  Puzzle,
  ScrollText,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface ProgressRecord {
  id: number;
  chapter_id: number;
  completed_lessons: string[];
  survey_response: number | null;
  essay_answer: string | null;
  score: number | null;
  completed_at: string | null;
  chapter_title: string;
}

interface StudentActivity {
  id: number;
  chapter_id: number;
  chapter_title: string;
  activity_code: string;
  title: string;
  total_score: number | null;
  my_score: number | null;
  my_recorded_at: string | null;
}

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

const thStyle: React.CSSProperties = {
  fontSize: "0.6875rem",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
};

export function RecordsView() {
  const [records, setRecords] = useState<ProgressRecord[]>([]);
  const [activities, setActivities] = useState<StudentActivity[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoadState("loading");
    try {
      const response = await fetch("/api/student-records", { cache: "no-store" });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to load records.");
      setRecords(result.records ?? []);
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
        const response = await fetch("/api/student-activities", { cache: "no-store" });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) return;
        setActivities(result.activities ?? []);
      } catch {
        /* activity results unavailable */
      }
    })();
  }, []);

  const essayResults = useMemo(
    () => records.filter((r) => r.essay_answer || r.score !== null),
    [records],
  );

  const activityResults = useMemo(
    () => activities.filter((a) => a.my_recorded_at !== null || a.my_score !== null),
    [activities],
  );

  return (
    <div className="d-grid gap-4">
      {/* Essay Results */}
      <section className="portal-card p-0 overflow-hidden">
        <div className="d-flex align-items-center gap-3 p-4 border-bottom portal-border">
          <span className="icon-tile" style={{ width: "2.5rem", height: "2.5rem" }}>
            <FileText size={18} />
          </span>
          <div>
            <h2 className="fs-6 fw-bold text-portal mb-0">Essay Results</h2>
            <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
              Your chapter essay answers and the scores given by your instructor.
            </p>
          </div>
        </div>

        {loadState === "loading" && (
          <div className="p-5 text-center">
            <Loader2 size={20} className="spin text-portal-faint" />
            <p className="text-portal-faint small mt-2 mb-0">Loading your records…</p>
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

        {loadState === "ready" && essayResults.length === 0 && (
          <div className="p-5 text-center">
            <p className="text-portal-soft small mb-0">
              No essay results yet. Complete a chapter with an essay question to see it here.
            </p>
          </div>
        )}

        {loadState === "ready" && essayResults.length > 0 && (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  {["Chapter", "Your Answer", "Score", "Submitted"].map((head) => (
                    <th key={head} className="text-portal-faint fw-semibold px-4 py-3" style={thStyle}>
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {essayResults.map((record) => {
                  return (
                    <tr key={record.id} className="border-top portal-border">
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
                            className="text-portal-soft small mb-0"
                            style={{ lineHeight: 1.7, whiteSpace: "pre-wrap" }}
                          >
                            {record.essay_answer}
                          </p>
                        ) : (
                          <span className="text-portal-faint" style={{ fontSize: "0.75rem" }}>
                            No essay
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {record.score !== null ? (
                          <span className="fw-bold text-portal" style={{ fontSize: "0.875rem" }}>
                            {record.score}
                          </span>
                        ) : (
                          <span
                            className="d-inline-block rounded-pill px-2 fw-bold"
                            style={{
                              fontSize: "0.625rem",
                              background: "var(--portal-muted)",
                              color: "var(--portal-text-faint)",
                              border: "1px solid var(--portal-border)",
                            }}
                          >
                            Pending
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-portal-soft" style={{ fontSize: "0.8125rem" }}>
                        {formatDateTime(record.completed_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Activity Results */}
      <section className="portal-card p-0 overflow-hidden">
        <div className="d-flex align-items-center gap-3 p-4 border-bottom portal-border">
          <span className="icon-tile" style={{ width: "2.5rem", height: "2.5rem" }}>
            <Puzzle size={18} />
          </span>
          <div>
            <h2 className="fs-6 fw-bold text-portal mb-0">Activity Results</h2>
            <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
              Scores from chapter activities you have submitted.
            </p>
          </div>
        </div>

        {activityResults.length === 0 ? (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  {["Chapter", "Activity", "Score", "Submitted"].map((head) => (
                    <th key={head} className="text-portal-faint fw-semibold px-4 py-3" style={thStyle}>
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan={4} className="px-4 py-5 text-center">
                    <span className="icon-tile mx-auto" style={{ width: "2.5rem", height: "2.5rem" }}>
                      <Puzzle size={18} />
                    </span>
                    <p className="text-portal-soft small mt-3 mb-0">
                      No activity results yet. Submit an activity to see it here.
                    </p>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr>
                  {["Chapter", "Activity", "Score", "Submitted"].map((head) => (
                    <th key={head} className="text-portal-faint fw-semibold px-4 py-3" style={thStyle}>
                      {head}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {activityResults.map((activity) => (
                  <tr key={activity.id} className="border-top portal-border">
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
                        Ch {String(activity.chapter_id).padStart(2, "0")}
                      </span>
                      <p className="text-portal-soft mb-0 mt-1" style={{ fontSize: "0.75rem" }}>
                        {activity.chapter_title}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="fw-semibold text-portal small mb-0">{activity.title}</p>
                      <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
                        {activity.activity_code}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      {activity.my_score !== null ? (
                        <span className="fw-bold text-portal" style={{ fontSize: "0.875rem" }}>
                          {activity.my_score}
                          {activity.total_score != null ? ` / ${activity.total_score}` : ""}
                        </span>
                      ) : (
                        <span
                          className="d-inline-block rounded-pill px-2 fw-bold"
                          style={{
                            fontSize: "0.625rem",
                            background: "var(--portal-muted)",
                            color: "var(--portal-text-faint)",
                            border: "1px solid var(--portal-border)",
                          }}
                        >
                          Pending
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-portal-soft" style={{ fontSize: "0.8125rem" }}>
                      {formatDateTime(activity.my_recorded_at)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Quiz Results */}
      <section className="portal-card p-0 overflow-hidden">
        <div className="d-flex align-items-center gap-3 p-4 border-bottom portal-border">
          <span className="icon-tile" style={{ width: "2.5rem", height: "2.5rem" }}>
            <ClipboardList size={18} />
          </span>
          <div>
            <h2 className="fs-6 fw-bold text-portal mb-0">Quiz Results</h2>
            <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
              Scores from chapter quizzes you have taken.
            </p>
          </div>
        </div>
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                {["Chapter", "Quiz", "Score", "Date Taken"].map((head) => (
                  <th key={head} className="text-portal-faint fw-semibold px-4 py-3" style={thStyle}>
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={4} className="px-4 py-5 text-center">
                  <span className="icon-tile mx-auto" style={{ width: "2.5rem", height: "2.5rem" }}>
                    <ScrollText size={18} />
                  </span>
                  <p className="text-portal-soft small mt-3 mb-0">
                    No quiz results yet. Quizzes you take will appear here.
                  </p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
