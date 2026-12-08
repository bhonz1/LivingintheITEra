"use client";

import {
  BookOpenCheck,
  Check,
  Loader2,
  Plus,
  Search,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

interface ChapterRow {
  chapter_id: number;
  title: string;
  essay_enable: boolean;
  is_enable: boolean;
  updated_at: string | null;
}

const formatDate = (value: string | null) =>
  value
    ? new Date(value).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" })
    : "—";

function FlagToggle({
  on,
  label,
  busy,
  onClick,
}: {
  on: boolean;
  label: string;
  busy: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      title={on ? `Click to turn ${label} off` : `Click to turn ${label} on`}
      aria-pressed={on}
      className="rounded-pill px-2 fw-bold border-0"
      style={{
        fontSize: "0.625rem",
        paddingTop: "0.2rem",
        paddingBottom: "0.2rem",
        background: on ? "var(--portal-primary-soft)" : "var(--portal-muted)",
        color: on ? "var(--portal-primary-dark)" : "var(--portal-text-faint)",
        border: `1px solid ${on ? "var(--portal-primary-soft-border)" : "var(--portal-border)"}`,
        textTransform: "uppercase",
        letterSpacing: "0.06em",
      }}
    >
      {on ? "On" : "Off"}
    </button>
  );
}

export function ChapterSettingsManager() {
  const [chapters, setChapters] = useState<ChapterRow[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [addForm, setAddForm] = useState({ chapterId: "", title: "", essayEnable: false, isEnable: true });

  const load = async () => {
    setLoadState("loading");
    try {
      const response = await fetch("/api/chapter-settings", { cache: "no-store" });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to load chapters.");
      setChapters(result.chapters ?? []);
      setLoadState("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load chapters.");
      setLoadState("error");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return chapters;
    return chapters.filter(
      (c) => c.title.toLowerCase().includes(q) || String(c.chapter_id).includes(q),
    );
  }, [chapters, query]);

  const patch = async (chapterId: number, body: Record<string, unknown>) => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/chapter-settings/${chapterId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(result.error ?? "Update failed.");
        return false;
      }
      return true;
    } catch {
      setError("Update failed. Try again later.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const toggleFlag = async (chapter: ChapterRow, flag: "essay_enable" | "is_enable") => {
    const key = flag === "essay_enable" ? "essayEnable" : "isEnable";
    if (await patch(chapter.chapter_id, { [key]: !chapter[flag] })) {
      await load();
    }
  };

  const createChapter = async () => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/chapter-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chapterId: Number(addForm.chapterId),
          title: addForm.title.trim(),
          essayEnable: addForm.essayEnable,
          isEnable: addForm.isEnable,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(result.error ?? "Create failed.");
        return;
      }
      setAdding(false);
      setAddForm({ chapterId: "", title: "", essayEnable: false, isEnable: true });
      await load();
    } catch {
      setError("Create failed. Try again later.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="portal-card mt-4 p-4 p-lg-5">
      <div className="d-flex align-items-center justify-content-between gap-3 pb-3 border-bottom portal-border">
        <div className="d-flex align-items-center gap-3">
          <span className="icon-tile" style={{ width: "2.75rem", height: "2.75rem" }}>
            <BookOpenCheck size={20} />
          </span>
          <div>
            <h2 className="fs-6 fw-bold text-portal mb-0">Chapter settings</h2>
            <p className="text-portal-faint small mb-0">
              {loadState === "ready" ? `${chapters.length} chapters` : "Manage course chapters."}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => { setAdding(true); setError(null); }}
          className="btn btn-portal btn-sm px-3"
        >
          <Plus size={14} /> Add chapter
        </button>
      </div>

      {adding && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: "rgba(2,6,23,.55)", backdropFilter: "blur(4px)", zIndex: 1050 }}
          onClick={() => setAdding(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-chapter-title"
        >
          <div
            className="portal-card p-4 p-lg-5"
            style={{ maxWidth: "30rem", width: "100%" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between pb-3 border-bottom portal-border">
              <div className="d-flex align-items-center gap-3">
                <span className="icon-tile" style={{ width: "2.5rem", height: "2.5rem" }}>
                  <Plus size={18} />
                </span>
                <div>
                  <h2 id="add-chapter-title" className="fs-6 fw-bold text-portal mb-0">Add chapter</h2>
                  <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
                    Chapter # must be unique.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAdding(false)}
                className="theme-toggle portal-focus"
                aria-label="Close"
              >
                <X size={16} style={{ position: "static" }} />
              </button>
            </div>

            {error && <div className="portal-alert-error mt-3" role="alert">{error}</div>}

            <div className="row g-3 mt-1">
              <div className="col-sm-4">
                <label className="portal-label" htmlFor="add-chapter-id">Chapter #</label>
                <input
                  id="add-chapter-id"
                  type="number"
                  min={1}
                  className="portal-input"
                  placeholder="16"
                  value={addForm.chapterId}
                  onChange={(e) => setAddForm({ ...addForm, chapterId: e.target.value })}
                />
              </div>
              <div className="col-sm-8">
                <label className="portal-label" htmlFor="add-chapter-name">Title</label>
                <input
                  id="add-chapter-name"
                  className="portal-input"
                  placeholder="Chapter title"
                  value={addForm.title}
                  onChange={(e) => setAddForm({ ...addForm, title: e.target.value })}
                />
              </div>
              <div className="col-12 d-flex flex-wrap gap-4">
                <div className="form-check form-switch mb-0">
                  <input
                    id="add-essay"
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    checked={addForm.essayEnable}
                    onChange={(e) => setAddForm({ ...addForm, essayEnable: e.target.checked })}
                  />
                  <label htmlFor="add-essay" className="form-check-label text-portal-soft small">
                    Essay question enabled
                  </label>
                </div>
                <div className="form-check form-switch mb-0">
                  <input
                    id="add-enable"
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    checked={addForm.isEnable}
                    onChange={(e) => setAddForm({ ...addForm, isEnable: e.target.checked })}
                  />
                  <label htmlFor="add-enable" className="form-check-label text-portal-soft small">
                    Chapter enabled
                  </label>
                </div>
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button type="button" onClick={() => setAdding(false)} className="btn btn-outline-portal px-4">
                Cancel
              </button>
              <button type="button" onClick={createChapter} disabled={busy} className="btn btn-portal px-4">
                {busy ? <Loader2 size={14} className="spin" /> : <Check size={14} />} Save chapter
              </button>
            </div>
          </div>
        </div>
      )}

      {error && !adding && <div className="portal-alert-error mt-3" role="alert">{error}</div>}

      {loadState === "loading" && (
        <div className="d-flex align-items-center justify-content-center gap-2 py-5 text-portal-faint small">
          <Loader2 size={15} className="spin" /> Loading chapters...
        </div>
      )}

      {loadState === "error" && (
        <p className="text-portal-soft small text-center py-5 mb-0">
          Could not load chapter settings. Check the SUPABASE_CHAPTER_SETTINGS_SETUP.sql script.
        </p>
      )}

      {loadState === "ready" && (
        <>
          <div className="row g-2 mt-2">
            <div className="col-md-6">
              <div className="position-relative">
                <Search
                  size={15}
                  className="text-portal-faint position-absolute top-50 translate-middle-y"
                  style={{ left: "0.875rem", pointerEvents: "none" }}
                />
                <input
                  type="search"
                  className="portal-input w-100"
                  style={{ paddingLeft: "2.5rem" }}
                  placeholder="Search chapter # or title..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search chapters"
                />
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <p className="text-portal-soft small text-center py-5 mb-0">
              {chapters.length === 0 ? "No chapters configured yet." : "No chapters match your search."}
            </p>
          ) : (
            <div className="table-responsive mt-3">
              <table className="table align-middle mb-0">
                <thead>
                  <tr>
                    {["#", "Title", "Essay Question", "Enabled", "Updated"].map((head) => (
                      <th
                        key={head}
                        className="text-portal-faint fw-semibold border-0 pb-2"
                        style={{ fontSize: "0.6875rem", textTransform: "uppercase", letterSpacing: "0.08em" }}
                      >
                        {head}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((chapter) => (
                    <tr key={chapter.chapter_id} className="border-top portal-border">
                      <td className="fw-bold text-accent" style={{ fontSize: "0.8125rem" }}>
                        {chapter.chapter_id}
                      </td>
                      <td style={{ minWidth: "16rem" }}>
                        <span className="text-portal fw-semibold" style={{ fontSize: "0.8125rem" }}>
                          {chapter.title}
                        </span>
                      </td>
                      <td>
                        <FlagToggle
                          on={chapter.essay_enable}
                          label="essay question"
                          busy={busy}
                          onClick={() => toggleFlag(chapter, "essay_enable")}
                        />
                      </td>
                      <td>
                        <FlagToggle
                          on={chapter.is_enable}
                          label="enabled"
                          busy={busy}
                          onClick={() => toggleFlag(chapter, "is_enable")}
                        />
                      </td>
                      <td className="text-portal-faint" style={{ fontSize: "0.75rem" }}>
                        {formatDate(chapter.updated_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
}
