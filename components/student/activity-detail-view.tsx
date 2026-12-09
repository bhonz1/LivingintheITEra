"use client";

import { ArrowLeft, ClipboardList, ExternalLink, Loader2, Puzzle, Send } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

interface Activity {
  id: number;
  chapter_id: number;
  chapter_title: string;
  activity_code: string;
  title: string;
  instruction: string | null;
  total_score: number | null;
  gform_link: string | null;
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

export function ActivityDetailView({ code }: { code: string }) {
  const [activity, setActivity] = useState<Activity | null>(null);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const load = async () => {
    setLoadState("loading");
    try {
      const response = await fetch(
        `/api/student-activities?code=${encodeURIComponent(code)}`,
        { cache: "no-store" },
      );
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to load activity.");
      setActivity(result.activity ?? null);
      setLoadState("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load activity.");
      setLoadState("error");
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code]);

  const submit = async () => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const response = await fetch("/api/student-activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activityCode: code }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to submit activity.");
      setActivity((prev) =>
        prev ? { ...prev, my_recorded_at: result.submittedAt ?? new Date().toISOString() } : prev,
      );
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to submit activity.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Link
        href="/student-dashboard/activities"
        className="btn btn-outline-portal btn-sm px-3"
      >
        <ArrowLeft size={13} className="me-1" /> All activities
      </Link>

      {loadState === "loading" && (
        <div className="portal-card p-5 mt-4 text-center">
          <Loader2 size={20} className="spin text-portal-faint" />
          <p className="text-portal-faint small mt-2 mb-0">Loading activity…</p>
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

      {loadState === "ready" && activity && (
        <div className="portal-card position-relative overflow-hidden mt-4">
          <div
            aria-hidden="true"
            className="position-absolute rounded-circle"
            style={{
              top: "-9rem",
              right: "-7rem",
              width: "22rem",
              height: "22rem",
              background: "radial-gradient(circle, rgba(249,115,22,.16), transparent 65%)",
              pointerEvents: "none",
            }}
          />
          <div
            aria-hidden="true"
            className="position-absolute rounded-circle"
            style={{
              bottom: "-10rem",
              left: "30%",
              width: "18rem",
              height: "18rem",
              background: "radial-gradient(circle, rgba(245,158,11,.1), transparent 65%)",
              pointerEvents: "none",
            }}
          />

          <div className="position-relative p-4 p-lg-5 border-bottom portal-border">
            <div className="d-flex align-items-start gap-4">
              <span
                className="d-grid rounded-4 flex-shrink-0"
                style={{
                  width: "4rem",
                  height: "4rem",
                  placeItems: "center",
                  background: "linear-gradient(135deg, #f97316, #c2410c)",
                  color: "#fff",
                  boxShadow: "0 12px 28px rgba(234, 88, 12, 0.28)",
                }}
              >
                <Puzzle size={24} />
              </span>
              <div className="flex-grow-1 min-w-0">
                <p className="section-label mb-2">
                  Chapter {activity.chapter_id} · {activity.chapter_title}
                </p>
                <h1 className="section-title fs-3 mb-1">{activity.title}</h1>
                <p className="text-portal-faint mb-0" style={{ fontSize: "0.75rem" }}>
                  {activity.activity_code}
                </p>
              </div>
              {activity.total_score != null && (
                <span
                  className="d-inline-block rounded-pill px-3 py-1 fw-bold flex-shrink-0"
                  style={{
                    fontSize: "0.75rem",
                    background: "var(--portal-primary-soft)",
                    color: "var(--portal-primary-dark)",
                    border: "1px solid var(--portal-primary-soft-border)",
                  }}
                >
                  {activity.total_score} pts
                </span>
              )}
            </div>
          </div>

          <div className="position-relative p-4 p-lg-5">
            <div className="row g-4">
              <div className="col-lg-8">
                <h2
                  className="fw-bold text-portal mb-2"
                  style={{
                    fontSize: "0.8125rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                  }}
                >
                  Instructions
                </h2>
                {activity.instruction ? (
                  <p
                    className="text-portal-soft mb-0"
                    style={{ lineHeight: 1.8, whiteSpace: "pre-wrap" }}
                  >
                    {activity.instruction}
                  </p>
                ) : (
                  <p className="text-portal-faint mb-0 small">
                    No instructions provided for this activity.
                  </p>
                )}
              </div>

              <div className="col-lg-4">
                <div
                  className="rounded-4 border portal-border p-4 h-100"
                  style={{ background: "var(--portal-muted)" }}
                >
                  <p
                    className="text-portal-faint mb-3"
                    style={{
                      fontSize: "0.625rem",
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                    }}
                  >
                    Your submission
                  </p>

                  {activity.my_score !== null ? (
                    <div className="mb-3">
                      <p className="fw-bold text-portal mb-1" style={{ fontSize: "1.75rem", lineHeight: 1 }}>
                        {activity.my_score}
                        {activity.total_score != null && (
                          <span className="text-portal-faint fw-semibold" style={{ fontSize: "1rem" }}>
                            {" "}/ {activity.total_score}
                          </span>
                        )}
                      </p>
                      <span
                        className="d-inline-block rounded-pill px-2 fw-bold"
                        style={{
                          fontSize: "0.625rem",
                          background: "#ecfdf5",
                          color: "#047857",
                          border: "1px solid #a7f3d0",
                        }}
                      >
                        Scored · {formatDateTime(activity.my_recorded_at)}
                      </span>
                    </div>
                  ) : activity.my_recorded_at !== null ? (
                    <div className="mb-3">
                      <span
                        className="d-inline-block rounded-pill px-2 fw-bold"
                        style={{
                          fontSize: "0.625rem",
                          background: "#fffbeb",
                          color: "#b45309",
                          border: "1px solid #fde68a",
                        }}
                      >
                        Submitted — pending score
                      </span>
                      <p className="text-portal-faint mb-0 mt-2" style={{ fontSize: "0.75rem" }}>
                        {formatDateTime(activity.my_recorded_at)}
                      </p>
                    </div>
                  ) : (
                    <p className="text-portal-soft small mb-3">
                      Not submitted yet. Open the activity form, complete it, then mark it as
                      submitted.
                    </p>
                  )}

                  <div className="d-grid gap-2">
                    {activity.gform_link && (
                      <a
                        href={activity.gform_link}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-outline-portal btn-sm"
                      >
                        <ExternalLink size={13} className="me-1" /> Open activity form
                      </a>
                    )}
                    {activity.my_recorded_at === null && (
                      <button
                        type="button"
                        onClick={submit}
                        disabled={submitting || !activity.gform_link}
                        title={
                          activity.gform_link
                            ? undefined
                            : "Your instructor hasn't linked a form yet"
                        }
                        className="btn btn-portal btn-sm"
                      >
                        {submitting ? (
                          <Loader2 size={13} className="spin me-1" />
                        ) : (
                          <Send size={13} className="me-1" />
                        )}
                        Submit
                      </button>
                    )}
                    {activity.my_recorded_at === null && !activity.gform_link && (
                      <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
                        No form linked yet — check back once your instructor adds it.
                      </p>
                    )}
                  </div>

                  {submitError && (
                    <p className="portal-alert-error mt-3 mb-0" role="alert">
                      {submitError}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {loadState === "ready" && !activity && (
        <div className="portal-card p-5 mt-4 text-center">
          <span className="icon-tile mx-auto" style={{ width: "3rem", height: "3rem" }}>
            <ClipboardList size={22} />
          </span>
          <p className="text-portal-soft small mt-3 mb-0">Activity not found.</p>
        </div>
      )}
    </div>
  );
}
