"use client";

import {
  Check,
  ClipboardList,
  ExternalLink,
  Loader2,
  Lock,
  LockOpen,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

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
  created_at: string;
}

interface ChapterOption {
  chapter_id: number;
  title: string;
}

const emptyForm = {
  chapterId: "",
  activityCode: "",
  title: "",
  instruction: "",
  totalScore: "",
  gformLink: "",
};

type ActivityForm = typeof emptyForm;

export function ActivitiesManager() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [chapters, setChapters] = useState<ChapterOption[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [chapterFilter, setChapterFilter] = useState<number | "all">("all");
  const [editing, setEditing] = useState<Activity | null>(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState<ActivityForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoadState("loading");
    setError(null);
    try {
      const response = await fetch("/api/admin-activities", { cache: "no-store" });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to load activities.");
      setActivities(result.activities ?? []);
      setLoadState("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load activities.");
      setLoadState("error");
    }
  }, []);

  useEffect(() => {
    void load();
    (async () => {
      try {
        const response = await fetch("/api/chapter-settings", { cache: "no-store" });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) return;
        setChapters((data.chapters ?? []) as ChapterOption[]);
      } catch {
        /* chapter list unavailable — chapter picker falls back to chapters in activities */
      }
    })();
  }, [load]);

  useEffect(() => {
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setEditing(null);
        setAdding(false);
      }
    };
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, []);

  const chapterOptions = useMemo(() => {
    const map = new Map<number, string>(chapters.map((c) => [c.chapter_id, c.title]));
    for (const activity of activities) {
      map.set(activity.chapter_id, activity.chapter_title);
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [chapters, activities]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activities.filter((activity) => {
      if (chapterFilter !== "all" && activity.chapter_id !== chapterFilter) return false;
      if (!q) return true;
      return (
        activity.activity_code.toLowerCase().includes(q) ||
        activity.title.toLowerCase().includes(q) ||
        (activity.instruction ?? "").toLowerCase().includes(q)
      );
    });
  }, [activities, query, chapterFilter]);

  const openAdd = () => {
    setForm(emptyForm);
    setFormError(null);
    setEditing(null);
    setAdding(true);
  };

  const openEdit = (activity: Activity) => {
    setForm({
      chapterId: String(activity.chapter_id),
      activityCode: activity.activity_code,
      title: activity.title,
      instruction: activity.instruction ?? "",
      totalScore: activity.total_score?.toString() ?? "",
      gformLink: activity.gform_link ?? "",
    });
    setFormError(null);
    setAdding(false);
    setEditing(activity);
  };

  const saveForm = async () => {
    const payload = {
      chapterId: Number(form.chapterId),
      activityCode: form.activityCode.trim(),
      title: form.title.trim(),
      instruction: form.instruction.trim(),
      totalScore: Number(form.totalScore),
      gformLink: form.gformLink.trim(),
    };
    if (!form.chapterId || !payload.activityCode || !payload.title || form.totalScore === "") {
      setFormError("Chapter, activity code, title, and total score are required.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const response = await fetch("/api/admin-activities", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing ? { id: editing.id, ...payload } : payload),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to save activity.");
      setEditing(null);
      setAdding(false);
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save activity.");
    } finally {
      setSaving(false);
    }
  };

  const toggleVisible = async (activity: Activity) => {
    setBusyId(activity.id);
    setActionError(null);
    try {
      const response = await fetch("/api/admin-activities", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: activity.id, isEnable: !activity.is_enable }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to update activity.");
      setActivities((prev) =>
        prev.map((a) => (a.id === activity.id ? { ...a, is_enable: !a.is_enable } : a)),
      );
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to update activity.");
    } finally {
      setBusyId(null);
    }
  };

  const deleteActivity = async (activity: Activity) => {
    const ok = window.confirm(`Delete "${activity.title}" (${activity.activity_code})?`);
    if (!ok) return;
    setBusyId(activity.id);
    setActionError(null);
    try {
      const response = await fetch("/api/admin-activities", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: activity.id }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to delete activity.");
      setActivities((prev) => prev.filter((a) => a.id !== activity.id));
      setEditing((prev) => (prev?.id === activity.id ? null : prev));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to delete activity.");
    } finally {
      setBusyId(null);
    }
  };

  const formModal = (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ background: "rgba(2,6,23,.55)", backdropFilter: "blur(4px)", zIndex: 1050 }}
      onClick={() => {
        setEditing(null);
        setAdding(false);
      }}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="portal-card p-4"
        style={{ maxWidth: "34rem", width: "100%", maxHeight: "85vh", overflowY: "auto" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="d-flex align-items-center justify-content-between pb-3 border-bottom portal-border">
          <h2 className="fs-6 fw-bold text-portal mb-0">
            {editing ? "Edit activity" : "New activity"}
          </h2>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setAdding(false);
            }}
            className="theme-toggle portal-focus"
            aria-label="Close"
          >
            <X size={16} style={{ position: "static" }} />
          </button>
        </div>
        {formError && (
          <div className="portal-alert-error mt-3" role="alert">
            {formError}
          </div>
        )}
        <div className="d-grid gap-3 mt-3">
          <div>
            <label htmlFor="activity-chapter" className="portal-label">
              Chapter
            </label>
            <select
              id="activity-chapter"
              className="portal-input portal-select"
              value={form.chapterId}
              onChange={(e) => setForm((p) => ({ ...p, chapterId: e.target.value }))}
            >
              <option value="">Select a chapter…</option>
              {chapterOptions.map(([id, title]) => (
                <option key={id} value={id}>
                  Chapter {id} — {title}
                </option>
              ))}
            </select>
          </div>
          <div className="row g-3">
            <div className="col-sm-6">
              <label htmlFor="activity-code" className="portal-label">
                Activity code
              </label>
              <input
                id="activity-code"
                className="portal-input"
                placeholder="e.g. ACT-01"
                value={form.activityCode}
                onChange={(e) => setForm((p) => ({ ...p, activityCode: e.target.value }))}
              />
            </div>
            <div className="col-sm-6">
              <label htmlFor="activity-score" className="portal-label">
                Total score
              </label>
              <input
                id="activity-score"
                type="number"
                min={0}
                step="0.01"
                className="portal-input"
                placeholder="e.g. 20"
                value={form.totalScore}
                onChange={(e) => setForm((p) => ({ ...p, totalScore: e.target.value }))}
              />
            </div>
          </div>
          <div>
            <label htmlFor="activity-title" className="portal-label">
              Title
            </label>
            <input
              id="activity-title"
              className="portal-input"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="activity-instruction" className="portal-label">
              Instruction
            </label>
            <textarea
              id="activity-instruction"
              rows={4}
              className="portal-input"
              placeholder="What students need to do…"
              value={form.instruction}
              onChange={(e) => setForm((p) => ({ ...p, instruction: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="activity-gform" className="portal-label">
              Google Form link <span className="text-portal-faint">(optional)</span>
            </label>
            <input
              id="activity-gform"
              type="url"
              className="portal-input"
              placeholder="https://docs.google.com/forms/…"
              value={form.gformLink}
              onChange={(e) => setForm((p) => ({ ...p, gformLink: e.target.value }))}
            />
          </div>
        </div>
        <div className="d-flex justify-content-end gap-2 mt-4">
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setAdding(false);
            }}
            className="btn btn-outline-portal btn-sm px-3"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={saveForm}
            disabled={saving}
            className="btn btn-portal btn-sm px-3"
          >
            {saving ? (
              <Loader2 size={13} className="spin me-1" />
            ) : (
              <Check size={13} className="me-1" />
            )}
            {editing ? "Save changes" : "Create activity"}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="portal-card overflow-hidden">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 px-4 pt-4 pb-3">
        <div>
          <h2 className="fw-bold text-portal mb-1" style={{ fontSize: "0.9375rem" }}>
            Activities
          </h2>
          <p className="text-portal-faint mb-0" style={{ fontSize: "0.75rem" }}>
            {activities.length} activit{activities.length === 1 ? "y" : "ies"} across {chapterOptions.length} chapter{chapterOptions.length === 1 ? "" : "s"}
          </p>
        </div>
        <div className="d-flex flex-wrap align-items-stretch gap-2">
          <select
            value={chapterFilter}
            onChange={(e) =>
              setChapterFilter(e.target.value === "all" ? "all" : Number(e.target.value))
            }
            className="portal-input portal-select"
            style={{ flex: "1 1 11rem", maxWidth: "16rem", fontSize: "0.8125rem" }}
            aria-label="Filter by chapter"
          >
            <option value="all">All chapters</option>
            {chapterOptions.map(([id, title]) => (
              <option key={id} value={id}>
                Chapter {id} — {title}
              </option>
            ))}
          </select>
          <div className="position-relative" style={{ flex: "1 1 11rem", maxWidth: "16rem" }}>
            <Search
              size={14}
              className="position-absolute top-50 translate-middle-y text-portal-faint"
              style={{ left: "0.875rem" }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search activities…"
              className="portal-input w-100"
              style={{ paddingLeft: "2.25rem", fontSize: "0.8125rem" }}
            />
          </div>
          <button
            type="button"
            onClick={() => void load()}
            disabled={loadState === "loading"}
            className="btn btn-outline-portal btn-sm px-3 flex-shrink-0"
            aria-label="Refresh activities"
          >
            <RefreshCw size={13} className={loadState === "loading" ? "spin" : ""} /> Refresh
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="btn btn-portal btn-sm px-3 flex-shrink-0"
          >
            <Plus size={13} className="me-1" /> New activity
          </button>
        </div>
      </div>

      {actionError && (
        <div className="px-4 pb-3">
          <p className="portal-alert-error mb-0">{actionError}</p>
        </div>
      )}

      {loadState === "loading" && (
        <div className="p-5 text-center">
          <Loader2 size={20} className="spin text-portal-faint" />
          <p className="text-portal-faint small mt-2 mb-0">Loading activities…</p>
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
            <ClipboardList size={22} />
          </span>
          <p className="text-portal-soft small mt-3 mb-0">
            {activities.length === 0
              ? "No activities yet. Create one to get started."
              : "No activities match your filters."}
          </p>
        </div>
      )}

      {loadState === "ready" && filtered.length > 0 && (
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                {["Chapter", "Activity", "Instruction", "Score", "Form", ""].map((head) => (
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
              {filtered.map((activity) => (
                <tr key={activity.id} className="border-top portal-border">
                  <td className="px-4 py-3" style={{ whiteSpace: "nowrap" }}>
                    <span
                      className="d-inline-block rounded-pill px-2 fw-bold"
                      style={{
                        fontSize: "0.625rem",
                        background: "#fff7ed",
                        color: "#9a3412",
                        border: "1px solid #fed7aa",
                      }}
                    >
                      Ch {String(activity.chapter_id).padStart(2, "0")}
                    </span>
                  </td>
                  <td className="px-4 py-3" style={{ minWidth: "14rem" }}>
                    <p className="fw-semibold text-portal small mb-0">
                      {activity.title}
                      {!activity.is_enable && (
                        <span
                          className="d-inline-block rounded-pill px-2 ms-2 fw-bold"
                          style={{
                            fontSize: "0.625rem",
                            background: "var(--portal-muted)",
                            color: "var(--portal-text-faint)",
                            border: "1px solid var(--portal-border)",
                          }}
                        >
                          Hidden
                        </span>
                      )}
                    </p>
                    <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
                      {activity.activity_code}
                    </p>
                  </td>
                  <td className="px-4 py-3" style={{ minWidth: "16rem", maxWidth: "26rem" }}>
                    <p
                      className="text-portal-soft small mb-0"
                      style={{
                        lineHeight: 1.6,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                      }}
                    >
                      {activity.instruction ?? "—"}
                    </p>
                  </td>
                  <td className="px-4 py-3" style={{ whiteSpace: "nowrap" }}>
                    <span className="text-portal-soft small">{activity.total_score} pts</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="d-flex align-items-center gap-1">
                      {activity.gform_link ? (
                        <a
                          href={activity.gform_link}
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
                      <button
                        type="button"
                        onClick={() => toggleVisible(activity)}
                        disabled={busyId === activity.id}
                        className="btn btn-outline-portal btn-sm"
                        style={activity.is_enable ? undefined : { color: "#b45309" }}
                        title={
                          activity.is_enable
                            ? "Visible to students — click to hide"
                            : "Hidden from students — click to show"
                        }
                        aria-label={
                          activity.is_enable
                            ? `Hide ${activity.title} from students`
                            : `Show ${activity.title} to students`
                        }
                      >
                        {activity.is_enable ? <LockOpen size={13} /> : <Lock size={13} />}
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-end" style={{ whiteSpace: "nowrap" }}>
                    <div className="d-flex justify-content-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(activity)}
                        className="btn btn-outline-portal btn-sm"
                        aria-label={`Edit ${activity.title}`}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteActivity(activity)}
                        disabled={busyId === activity.id}
                        className="btn btn-outline-portal btn-sm"
                        style={{ color: "#dc2626" }}
                        aria-label={`Delete ${activity.title}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {(adding || editing) && formModal}
    </div>
  );
}
