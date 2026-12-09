"use client";

import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  CheckSquare2,
  ChevronDown,
  Clock3,
  FileText,
  GraduationCap,
  Layers,
  ListChecks,
  Loader2,
  MessageCircle,
  PenLine,
  Square,
  Target,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { getChapterContent, type ChapterContent, type LessonBlock } from "@/lib/chapters";

interface ChapterSetting {
  chapter_id: number;
  title: string;
  essay_enable: boolean;
  is_enable: boolean;
}

interface ChapterView extends ChapterContent {
  essayEnable: boolean;
}

function PromptBlock({ text, storageKey }: { text: string; storageKey: string }) {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState(() => {
    if (typeof window === "undefined") return "";
    try {
      return sessionStorage.getItem(storageKey) ?? "";
    } catch {
      return "";
    }
  });

  const updateNotes = (value: string) => {
    setNotes(value);
    try {
      sessionStorage.setItem(storageKey, value);
    } catch {
      /* storage unavailable — notes stay in memory */
    }
  };

  return (
    <div
      className="rounded-3 border p-3"
      style={{
        background: "var(--portal-primary-soft)",
        borderColor: "var(--portal-primary-soft-border)",
      }}
    >
      <span
        className="d-inline-flex align-items-center gap-1 fw-bold"
        style={{
          fontSize: "0.625rem",
          textTransform: "uppercase",
          letterSpacing: "0.1em",
          color: "var(--portal-primary-dark)",
        }}
      >
        <MessageCircle size={11} /> Discuss
      </span>
      <p className="text-portal-soft small mb-0 mt-1" style={{ lineHeight: 1.7, fontStyle: "italic" }}>
        {text}
      </p>
      <div className="d-flex align-items-center gap-2 mt-2">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="d-inline-flex align-items-center gap-1 rounded-pill px-2 fw-bold border-0"
          style={{
            fontSize: "0.625rem",
            paddingTop: "0.25rem",
            paddingBottom: "0.25rem",
            background: open ? "var(--portal-primary)" : "var(--portal-surface)",
            color: open ? "#fff" : "var(--portal-primary-dark)",
            border: "1px solid var(--portal-primary-soft-border)",
            transition: "all 160ms ease",
          }}
        >
          <PenLine size={10} />
          {open ? "Hide notes" : "Jot your thoughts"}
        </button>
        {!open && notes.trim() && (
          <span className="text-portal-faint" style={{ fontSize: "0.625rem" }}>
            Notes saved for this session
          </span>
        )}
      </div>
      {open && (
        <textarea
          value={notes}
          onChange={(e) => updateNotes(e.target.value)}
          rows={3}
          className="portal-input mt-2"
          style={{ fontSize: "0.8125rem", resize: "vertical", background: "var(--portal-surface)" }}
          placeholder="Write your response or talking points here — bring them to the class discussion."
        />
      )}
    </div>
  );
}

export function LessonBlockView({ block, storageKey }: { block: LessonBlock; storageKey?: string }) {
  if (block.type === "heading") {
    return (
      <p
        className="fw-bold text-portal mb-0"
        style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.08em" }}
      >
        {block.text}
      </p>
    );
  }
  if (block.type === "prompt") {
    return <PromptBlock text={block.text} storageKey={storageKey ?? "note"} />;
  }
  if (block.type === "image") {
    return (
      <figure className="m-0">
        <img
          src={block.src}
          alt={block.alt}
          className="w-100 rounded-3 border"
          style={{ borderColor: "var(--portal-border)", display: "block" }}
          loading="lazy"
        />
        {block.caption && (
          <figcaption className="text-portal-faint text-center mt-2" style={{ fontSize: "0.6875rem", lineHeight: 1.5 }}>
            {block.caption}
          </figcaption>
        )}
      </figure>
    );
  }
  if (block.type === "table") {
    return (
      <div className="table-responsive">
        <table className="table table-sm align-middle mb-0">
          <thead>
            <tr>
              {block.head.map((head) => (
                <th
                  key={head}
                  className="text-portal-faint fw-semibold"
                  style={{ fontSize: "0.6875rem", textTransform: "uppercase", letterSpacing: "0.06em" }}
                >
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {block.rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="border-top portal-border">
                {row.map((cell, cellIndex) => {
                  const noteMatch = cellIndex === 0 ? cell.match(/^(.*?)\s*(\([^()]*\))$/) : null;
                  return (
                    <td
                      key={cellIndex}
                      className={cellIndex === 0 ? "fw-semibold text-portal" : "text-portal-soft"}
                      style={{ fontSize: "0.75rem", lineHeight: 1.6 }}
                    >
                      {noteMatch ? (
                        <>
                          {noteMatch[1]}{" "}
                          <em className="fw-normal fst-italic text-portal-faint">{noteMatch[2]}</em>
                        </>
                      ) : (
                        cell
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (block.type === "list") {
    const Tag = block.ordered ? "ol" : "ul";
    return (
      <Tag className="mb-0 ps-3">
        {block.items.map((item, i) => (
          <li key={i} className="text-portal-soft small" style={{ lineHeight: 1.7 }}>
            {item}
          </li>
        ))}
      </Tag>
    );
  }
  return (
    <p className="text-portal-soft small mb-0" style={{ lineHeight: 1.8 }}>
      {block.lead && <strong className="text-portal">{block.lead} — </strong>}
      {block.text}
    </p>
  );
}

interface ProgressRow {
  chapter_id: number;
  completed_lessons: string[] | null;
  completed_at: string | null;
  essay_answer?: string | null;
}

const surveyOptions = [
  { value: 1, label: "Not Engaging", emoji: "😞" },
  { value: 2, label: "Slightly Engaging", emoji: "😕" },
  { value: 3, label: "Moderately Engaging", emoji: "😐" },
  { value: 4, label: "Engaging", emoji: "🙂" },
  { value: 5, label: "Very Engaging", emoji: "🤩" },
];

export function ChaptersWorkspace() {
  const [chapters, setChapters] = useState<ChapterView[]>([]);
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null);
  const [completed, setCompleted] = useState<number[]>([]);
  const [essayAnswered, setEssayAnswered] = useState<number[]>([]);
  const [lessonProgress, setLessonProgress] = useState<Record<number, string[]>>({});
  const [modalChapter, setModalChapter] = useState<ChapterView | null>(null);
  const [confirmModalChapter, setConfirmModalChapter] = useState<ChapterView | null>(null);
  const [surveyResponse, setSurveyResponse] = useState(0);
  const [essay, setEssay] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [lessonSaveError, setLessonSaveError] = useState("");
  const [openLessons, setOpenLessons] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const [chaptersRes, progressRes] = await Promise.all([
          fetch("/api/student-chapters", { cache: "no-store" }),
          fetch("/api/progress", { cache: "no-store" }),
        ]);

        const chaptersData = await chaptersRes.json().catch(() => ({}));
        if (!chaptersRes.ok) throw new Error(chaptersData.error ?? "Failed to load chapters.");

        const enabled: ChapterView[] = (chaptersData.chapters ?? [])
          .filter((row: ChapterSetting) => row.is_enable)
          .map((row: ChapterSetting) => {
            const content = getChapterContent(row.chapter_id);
            return {
              id: row.chapter_id,
              title: row.title,
              week: content?.week ?? "",
              category: content?.category ?? "core",
              summary: content?.summary ?? "",
              duration: content?.duration ?? "3 hours of lecture",
              topics: content?.topics ?? [],
              lessons: content?.lessons ?? [],
              lessonDetails: content?.lessonDetails ?? [],
              objectives: content?.objectives ?? [],
              iloIntro: content?.iloIntro ?? "",
              essentialQuestion: content?.essentialQuestion,
              essayQuestion: content?.essayQuestion,
              essayInstruction: content?.essayInstruction,
              essayEnable: row.essay_enable,
            };
          });
        setChapters(enabled);
        setSelectedChapter(enabled[0]?.id ?? null);

        if (progressRes.ok) {
          const progressData = await progressRes.json().catch(() => ({}));
          const rows: ProgressRow[] = progressData.progress ?? [];
          setCompleted(rows.filter((r) => r.completed_at).map((r) => r.chapter_id));
          setEssayAnswered(rows.filter((r) => r.essay_answer).map((r) => r.chapter_id));
          setLessonProgress(
            Object.fromEntries(rows.map((r) => [r.chapter_id, r.completed_lessons ?? []])),
          );
        }
      } catch (err) {
        setLoadError(err instanceof Error ? err.message : "Failed to load chapters.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const selectedChapterData = chapters.find((c) => c.id === selectedChapter);
  const requiredLessonKeys = selectedChapterData?.lessons ?? [];
  const checkedLessonKeys = lessonProgress[selectedChapterData?.id ?? -1] ?? [];
  const allLessonsComplete =
    requiredLessonKeys.length > 0 &&
    requiredLessonKeys.every((key) => checkedLessonKeys.includes(key));

  const getChapterProgress = (chapter: ChapterView) => {
    const checked = lessonProgress[chapter.id] ?? [];
    if (completed.includes(chapter.id)) return 100;
    if (chapter.lessons.length === 0) return 0;
    return Math.round((checked.length / chapter.lessons.length) * 100);
  };

  const totalLessons = useMemo(
    () => chapters.reduce((sum, c) => sum + c.lessons.length, 0),
    [chapters],
  );
  const completedLessons = useMemo(
    () => chapters.reduce((sum, c) => sum + (lessonProgress[c.id]?.length ?? 0), 0),
    [chapters, lessonProgress],
  );
  const completedChapters = useMemo(
    () => chapters.filter((c) => completed.includes(c.id)).length,
    [chapters, completed],
  );
  const overallProgress = useMemo(() => {
    if (chapters.length === 0) return 0;
    return Math.round(chapters.reduce((sum, c) => sum + getChapterProgress(c), 0) / chapters.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapters, completed, lessonProgress]);

  const chapterIndex = chapters.findIndex((c) => c.id === selectedChapterData?.id);
  const prevChapter = chapters[chapterIndex - 1];
  const nextChapter = chapters[chapterIndex + 1];

  const toggleLesson = async (chapterId: number, lessonKey: string) => {
    const current = lessonProgress[chapterId] ?? [];
    const next = current.includes(lessonKey)
      ? current.filter((item) => item !== lessonKey)
      : [...current, lessonKey];
    setLessonProgress((prev) => ({ ...prev, [chapterId]: next }));
    setLessonSaveError("");
    try {
      const response = await fetch("/api/progress", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapterId, completedLessons: next }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error ?? "Unable to save lesson progress");
      if (!data.progress?.completed_at) {
        setCompleted((prev) => prev.filter((id) => id !== chapterId));
      }
    } catch (error) {
      setLessonSaveError(
        `${error instanceof Error ? error.message : "Unable to save"}. Your checkbox selection remains unchanged on this page.`,
      );
    }
  };

  const completeChapter = async (chapter: ChapterView) => {
    setSaving(true);
    setSaveError("");
    try {
      const response = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapterId: chapter.id }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error ?? "Unable to complete chapter");
      setCompleted((current) => [...new Set([...current, chapter.id])]);
      setConfirmModalChapter(null);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Unable to complete chapter");
    } finally {
      setSaving(false);
    }
  };

  const submitCompletion = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!modalChapter) return;
    setSaving(true);
    setSaveError("");
    try {
      const response = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chapterId: modalChapter.id, surveyResponse, essay }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error ?? "Unable to save your response");
      setCompleted((current) => [...new Set([...current, modalChapter.id])]);
      setEssayAnswered((current) => [...new Set([...current, modalChapter.id])]);
      setModalChapter(null);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Unable to save your response");
    } finally {
      setSaving(false);
    }
  };

  const toggleComplete = async (chapter: ChapterView) => {
    if (!completed.includes(chapter.id)) {
      setSaveError("");
      if (chapter.essayEnable) {
        setModalChapter(chapter);
        setSurveyResponse(0);
        setEssay("");
      } else {
        setConfirmModalChapter(chapter);
      }
      return;
    }
    if (essayAnswered.includes(chapter.id)) return;
    const response = await fetch(`/api/progress?chapterId=${chapter.id}`, { method: "DELETE" });
    if (response.ok) setCompleted((current) => current.filter((id) => id !== chapter.id));
  };

  return (
    <>
      {/* Progress rail */}
      <div className="portal-card mb-4 p-4 p-lg-4">
        <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-3">
            <span
              className="icon-tile flex-shrink-0"
              style={{ width: "3.25rem", height: "3.25rem", background: "#eff6ff", color: "#2563eb", border: "1px solid #dbeafe" }}
            >
              <Target size={24} />
            </span>
            <div>
              <p className="text-portal-faint fw-bold mb-0" style={{ fontSize: "0.625rem", textTransform: "uppercase", letterSpacing: "0.14em" }}>
                Course completion
              </p>
              <p className="fs-5 fw-bold text-portal mb-0">
                {completedChapters === chapters.length && chapters.length > 0 ? "Course complete" : "Keep going"}
              </p>
              <p className="text-portal-faint mb-0" style={{ fontSize: "0.75rem" }}>
                {completedChapters} of {chapters.length} chapters · {completedLessons} of {totalLessons} lessons
              </p>
            </div>
          </div>
          <div className="flex-grow-1" style={{ maxWidth: "24rem" }}>
            <div className="d-flex justify-content-between text-portal-faint fw-bold mb-2" style={{ fontSize: "0.625rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>
              <span>Overall progress</span>
              <span>{overallProgress}%</span>
            </div>
            <div className="rounded-pill overflow-hidden" style={{ height: "0.875rem", background: "var(--portal-muted)", border: "1px solid var(--portal-border)" }}>
              <div
                className="h-100 rounded-pill"
                style={{
                  width: `${overallProgress}%`,
                  background: "linear-gradient(90deg, #ea580c, #f97316)",
                  transition: "width 700ms ease",
                }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="row g-4 align-items-start">
        {/* Chapter roadmap */}
        <div className="col-lg-4">
          <div className="sticky-sidebar">
            {loading ? (
              <div className="portal-card d-grid p-5" style={{ placeItems: "center", minHeight: "18rem" }}>
                <Loader2 size={26} className="spin text-accent" />
              </div>
            ) : loadError || chapters.length === 0 ? (
              <div className="portal-card p-5 text-center">
                <p className="fw-bold text-portal mb-1">No chapters available</p>
                <p className="text-portal-soft small mb-0">
                  {loadError || "Chapters are currently disabled by the administrator."}
                </p>
              </div>
            ) : (
              <div className="portal-card position-relative p-4">
                <div
                  className="position-absolute"
                  style={{ left: "2.15rem", top: "4rem", bottom: "2rem", width: "2px", background: "var(--portal-muted)" }}
                />
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h3 className="fw-bold text-portal mb-0" style={{ fontSize: "0.875rem" }}>Your learning path</h3>
                  <span className="rounded-pill px-2 fw-bold text-portal-faint" style={{ fontSize: "0.625rem", background: "var(--portal-muted)", paddingTop: "0.2rem", paddingBottom: "0.2rem" }}>
                    {chapters.length} chapters
                  </span>
                </div>
                <div className="d-grid gap-3">
                  {chapters.map((chapter, i) => {
                    const isSelected = selectedChapter === chapter.id;
                    const chapterProgress = getChapterProgress(chapter);
                    const isCompleted = completed.includes(chapter.id);
                    const isInProgress = !isCompleted && chapterProgress > 0;
                    const isPending = !isCompleted && chapterProgress === 0;

                    return (
                      <button
                        type="button"
                        key={chapter.id}
                        onClick={() => setSelectedChapter(chapter.id)}
                        className="portal-focus d-flex w-100 align-items-start gap-3 rounded-3 border-0 p-2 text-start position-relative"
                        style={{
                          zIndex: 1,
                          background: isSelected ? "var(--portal-primary-soft)" : "transparent",
                          transition: "background 160ms ease",
                        }}
                      >
                        <span className="position-relative d-flex flex-column align-items-center">
                          <span
                            className="d-grid flex-shrink-0 rounded-circle fw-bold"
                            style={{
                              placeItems: "center",
                              width: "2.75rem",
                              height: "2.75rem",
                              fontSize: "0.6875rem",
                              boxShadow: "var(--portal-shadow-sm)",
                              background: isCompleted
                                ? "#10b981"
                                : isSelected
                                  ? "var(--portal-primary)"
                                  : "var(--portal-surface)",
                              color: isCompleted || isSelected ? "#fff" : "var(--portal-text-faint)",
                              border: isCompleted || isSelected ? "none" : "2px solid var(--portal-border)",
                            }}
                          >
                            {isCompleted ? <Check size={16} /> : i + 1}
                          </span>
                          {!isCompleted && chapterProgress > 0 && (
                            <span
                              className="position-absolute rounded-pill px-1 fw-bold text-white"
                              style={{ bottom: "-0.375rem", fontSize: "0.5625rem", background: "var(--portal-primary)", paddingTop: "0.1rem", paddingBottom: "0.1rem" }}
                            >
                              {chapterProgress}%
                            </span>
                          )}
                        </span>
                        <span className="flex-grow-1 pt-1" style={{ minWidth: 0 }}>
                          <span className="d-flex flex-wrap align-items-center gap-2">
                            <span className="text-portal-faint fw-bold" style={{ fontSize: "0.625rem", textTransform: "uppercase", letterSpacing: "0.14em" }}>
                              Chapter {String(chapter.id).padStart(2, "0")}
                            </span>
                            {isCompleted && (
                              <span
                                className="d-inline-flex align-items-center gap-1 rounded-pill px-2 fw-bold"
                                style={{ fontSize: "0.5625rem", background: "#d1fae5", color: "#047857", paddingTop: "0.1rem", paddingBottom: "0.1rem", textTransform: "uppercase" }}
                              >
                                <CheckCircle2 size={9} /> Done
                              </span>
                            )}
                          </span>
                          <span
                            className="d-block mt-1 fw-bold"
                            style={{ fontSize: "0.8125rem", lineHeight: 1.3, color: isSelected ? "var(--portal-primary-dark)" : "var(--portal-text)" }}
                          >
                            {chapter.title}
                          </span>
                          <span className="d-block text-portal-faint mt-1" style={{ fontSize: "0.6875rem", lineHeight: 1.4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                            {chapter.summary}
                          </span>
                          <span className="d-flex align-items-center gap-3 mt-2 text-portal-faint fw-bold" style={{ fontSize: "0.625rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                            <span className="d-inline-flex align-items-center gap-1"><Clock3 size={10} /> {chapter.week}</span>
                            <span className="d-inline-flex align-items-center gap-1"><ListChecks size={10} /> {chapter.lessons.length}</span>
                          </span>
                          {(isInProgress || isPending) && (
                            <span className="d-block mt-2 rounded-pill overflow-hidden" style={{ height: "0.375rem", background: "var(--portal-muted)" }}>
                              <span
                                className="d-block h-100 rounded-pill"
                                style={{ width: `${chapterProgress}%`, background: "var(--portal-primary)", transition: "width 500ms ease" }}
                              />
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Chapter workspace */}
        <div className="col-lg-8">
          <div className="portal-card overflow-hidden" style={{ minHeight: "32rem" }}>
            {loading ? (
              <div className="d-grid p-5" style={{ placeItems: "center", minHeight: "32rem" }}>
                <Loader2 size={26} className="spin text-accent" />
              </div>
            ) : selectedChapterData ? (
              <div className="d-flex flex-column">
                {/* Header */}
                <div className="portal-muted border-bottom portal-border p-4">
                  <div className="d-flex align-items-start gap-3">
                    <span
                      className="icon-tile flex-shrink-0 text-white"
                      style={{ width: "3.5rem", height: "3.5rem", background: "var(--portal-primary)" }}
                    >
                      <BookOpen size={24} />
                    </span>
                    <div className="flex-grow-1" style={{ minWidth: 0 }}>
                      <span className="text-portal-faint fw-bold" style={{ fontSize: "0.625rem", textTransform: "uppercase", letterSpacing: "0.16em" }}>
                        Chapter {String(selectedChapterData.id).padStart(2, "0")}
                        {selectedChapterData.week ? ` · ${selectedChapterData.week}` : ""}
                      </span>
                      <h2 className="fw-bold text-portal mt-1 mb-1" style={{ fontSize: "1.375rem", letterSpacing: "-0.02em" }}>
                        {selectedChapterData.title}
                      </h2>
                      <p className="text-portal-soft small mb-0" style={{ lineHeight: 1.6, maxWidth: "36rem" }}>
                        {selectedChapterData.summary}
                      </p>
                      {selectedChapterData.essentialQuestion && (
                        <div
                          className="rounded-3 border px-3 py-2 mt-3 d-inline-block"
                          style={{
                            background: "var(--portal-primary-soft)",
                            borderColor: "var(--portal-primary-soft-border)",
                            maxWidth: "36rem",
                          }}
                        >
                          <p className="mb-0" style={{ fontSize: "0.8125rem", lineHeight: 1.6 }}>
                            <span
                              className="fw-bold text-uppercase me-1"
                              style={{ fontSize: "0.625rem", letterSpacing: "0.1em", color: "var(--portal-primary-dark)" }}
                            >
                              Essential question
                            </span>
                            <span className="text-portal-soft fst-italic">{selectedChapterData.essentialQuestion}</span>
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="d-flex flex-wrap gap-2 mt-3">
                    {[
                      { icon: Clock3, label: selectedChapterData.duration },
                      { icon: GraduationCap, label: "3 hours of lecture / week" },
                      { icon: Layers, label: `${selectedChapterData.lessons.length} lessons` },
                      { icon: CheckSquare2, label: `${checkedLessonKeys.length}/${requiredLessonKeys.length} checked` },
                    ].map(({ icon: Icon, label }) => (
                      <span
                        key={label}
                        className="d-inline-flex align-items-center gap-1 rounded-pill border px-3 fw-bold text-portal-soft"
                        style={{ fontSize: "0.625rem", paddingTop: "0.3rem", paddingBottom: "0.3rem", background: "var(--portal-surface)", borderColor: "var(--portal-border)", textTransform: "uppercase", letterSpacing: "0.06em" }}
                      >
                        <Icon size={11} /> {label}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="d-grid gap-4 flex-grow-1 p-4">
                  {/* Objectives */}
                  {selectedChapterData.objectives.length > 0 && (
                    <div className="portal-card p-4">
                      <div className="d-flex align-items-center gap-2 mb-3">
                        <span className="icon-tile" style={{ width: "2rem", height: "2rem", background: "#ecfdf5", color: "#059669", border: "1px solid #d1fae5" }}>
                          <Target size={14} />
                        </span>
                        <h3 className="fw-bold text-portal mb-0" style={{ fontSize: "0.875rem" }}>Learning objectives</h3>
                      </div>
                      <p className="text-portal-faint mb-3" style={{ fontSize: "0.6875rem" }}>
                        {selectedChapterData.iloIntro}
                      </p>
                      <ul className="row g-2 mb-0" style={{ listStyle: "none", paddingLeft: "0.75rem", paddingRight: "0.75rem" }}>
                        {selectedChapterData.objectives.map((objective, i) => (
                          <li key={i} className="col-md-6">
                            <div className="portal-muted rounded-3 d-flex align-items-start gap-2 p-3 h-100">
                              <span
                                className="d-grid flex-shrink-0 rounded-circle fw-bold mt-1"
                                style={{ placeItems: "center", width: "1.25rem", height: "1.25rem", fontSize: "0.5625rem", background: "#d1fae5", color: "#047857" }}
                              >
                                {i + 1}
                              </span>
                              <span className="text-portal-soft" style={{ fontSize: "0.75rem", lineHeight: 1.6 }}>
                                {objective}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Topics */}
                  {selectedChapterData.topics.length > 0 && (
                    <div className="portal-card p-4">
                      <div className="d-flex align-items-center gap-2 mb-3">
                        <span className="icon-tile" style={{ width: "2rem", height: "2rem", background: "#eff6ff", color: "#2563eb", border: "1px solid #dbeafe" }}>
                          <BookOpen size={14} />
                        </span>
                        <h3 className="fw-bold text-portal mb-0" style={{ fontSize: "0.875rem" }}>Key topics</h3>
                      </div>
                      <div className="d-flex flex-wrap gap-2">
                        {selectedChapterData.topics.map((topic) => (
                          <span
                            key={topic}
                            className="rounded-pill border px-3 fw-semibold text-portal-soft"
                            style={{ fontSize: "0.6875rem", paddingTop: "0.3rem", paddingBottom: "0.3rem", background: "var(--portal-surface)", borderColor: "var(--portal-border)", boxShadow: "var(--portal-shadow-sm)" }}
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Lessons */}
                  <div className="portal-card p-4">
                    <div className="d-flex align-items-center gap-2 mb-3">
                      <span className="icon-tile" style={{ width: "2rem", height: "2rem", background: "var(--portal-primary-soft)", color: "var(--portal-primary-dark)", border: "1px solid var(--portal-primary-soft-border)" }}>
                        <ListChecks size={14} />
                      </span>
                      <h3 className="fw-bold text-portal mb-0" style={{ fontSize: "0.875rem" }}>Lesson proper</h3>
                      <div className="ms-auto d-flex align-items-center gap-2">
                        <div className="rounded-pill overflow-hidden" style={{ width: "6rem", height: "0.5rem", background: "var(--portal-muted)" }}>
                          <div
                            className="h-100 rounded-pill"
                            style={{
                              width: `${requiredLessonKeys.length ? (checkedLessonKeys.length / requiredLessonKeys.length) * 100 : 0}%`,
                              background: "var(--portal-primary)",
                              transition: "width 700ms ease",
                            }}
                          />
                        </div>
                        <span className="text-portal-soft fw-bold" style={{ fontSize: "0.75rem" }}>
                          {checkedLessonKeys.length}/{requiredLessonKeys.length}
                        </span>
                      </div>
                    </div>

                    {requiredLessonKeys.length === 0 ? (
                      <p className="text-portal-faint small mb-0">No lessons listed for this chapter yet.</p>
                    ) : (
                      <ol className="d-grid gap-2 mb-0" style={{ listStyle: "none", paddingLeft: 0 }}>
                        {requiredLessonKeys.map((lessonKey, index) => {
                          const lessonChecked = checkedLessonKeys.includes(lessonKey);
                          const detail = selectedChapterData.lessonDetails.find(
                            (lesson) => lesson.title === lessonKey,
                          );
                          const isOpen = !!openLessons[lessonKey];
                          return (
                            <li
                              key={lessonKey}
                              className="rounded-3 border overflow-hidden"
                              style={{
                                borderColor: lessonChecked ? "#a7f3d0" : "var(--portal-border)",
                                background: lessonChecked ? "rgba(16,185,129,.06)" : "var(--portal-surface)",
                                transition: "all 160ms ease",
                              }}
                            >
                              <div className="d-flex align-items-center gap-3 px-3 py-2">
                                <button
                                  type="button"
                                  onClick={() => toggleLesson(selectedChapterData.id, lessonKey)}
                                  className="portal-focus border-0 rounded-2 p-1 flex-shrink-0"
                                  style={{ background: "transparent" }}
                                  aria-pressed={lessonChecked}
                                  aria-label={lessonChecked ? "Mark lesson incomplete" : "Mark lesson complete"}
                                >
                                  {lessonChecked ? (
                                    <CheckSquare2 size={20} style={{ color: "#10b981" }} />
                                  ) : (
                                    <Square size={20} className="text-portal-faint" />
                                  )}
                                </button>
                                <span
                                  className="d-grid flex-shrink-0 rounded-circle fw-bold text-white"
                                  style={{
                                    placeItems: "center",
                                    width: "1.75rem",
                                    height: "1.75rem",
                                    fontSize: "0.625rem",
                                    background: lessonChecked ? "#a7f3d0" : "var(--portal-primary)",
                                    color: lessonChecked ? "#047857" : "#fff",
                                  }}
                                >
                                  {index + 1}
                                </span>
                                <span
                                  className="fw-semibold flex-grow-1"
                                  style={{
                                    fontSize: "0.8125rem",
                                    lineHeight: 1.4,
                                    color: lessonChecked ? "var(--portal-text-faint)" : "var(--portal-text)",
                                    textDecoration: "none",
                                  }}
                                >
                                  {lessonKey}
                                </span>
                                {detail && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setOpenLessons((prev) => ({ ...prev, [lessonKey]: !prev[lessonKey] }))
                                    }
                                    aria-expanded={isOpen}
                                    className="d-inline-flex align-items-center gap-1 rounded-pill border-0 px-2 fw-bold flex-shrink-0"
                                    style={{
                                      fontSize: "0.625rem",
                                      paddingTop: "0.25rem",
                                      paddingBottom: "0.25rem",
                                      background: isOpen ? "var(--portal-primary)" : "var(--portal-muted)",
                                      color: isOpen ? "#fff" : "var(--portal-text-faint)",
                                      transition: "all 160ms ease",
                                    }}
                                  >
                                    {isOpen ? "Hide" : "Read"}
                                    <ChevronDown size={11} style={{ transform: isOpen ? "rotate(180deg)" : "none", transition: "transform 160ms ease" }} />
                                  </button>
                                )}
                              </div>
                              {detail && isOpen && (
                                <div className="d-grid gap-3 border-top portal-border px-3 pb-3 pt-3">
                                  {detail.blocks.map((block, blockIndex) => (
                                    <LessonBlockView
                                      key={blockIndex}
                                      block={block}
                                      storageKey={`note-ch${selectedChapterData.id}-${index}-${blockIndex}`}
                                    />
                                  ))}
                                </div>
                              )}
                            </li>
                          );
                        })}
                      </ol>
                    )}
                  </div>

                  {saveError && !modalChapter && !confirmModalChapter && (
                    <div className="portal-alert-error d-flex align-items-start gap-2" role="alert">
                      <AlertTriangle size={15} className="flex-shrink-0 mt-1" />
                      <span>{saveError}</span>
                    </div>
                  )}
                  {lessonSaveError && (
                    <div className="portal-alert-error d-flex align-items-start gap-2" role="alert" style={{ background: "rgba(217,119,6,.08)", borderColor: "#fde68a", color: "#92400e" }}>
                      <AlertTriangle size={15} className="flex-shrink-0 mt-1" />
                      <span>{lessonSaveError}</span>
                    </div>
                  )}

                  {/* Completion CTA */}
                  <div
                    className="portal-card p-2 position-sticky"
                    style={{ bottom: "1rem", zIndex: 10, backdropFilter: "blur(8px)", boxShadow: "var(--portal-shadow-sm)" }}
                  >
                    {(() => {
                      const isCompleted = completed.includes(selectedChapterData.id);
                      const hasEssay = essayAnswered.includes(selectedChapterData.id);
                      return (
                        <button
                          type="button"
                          disabled={saving || (isCompleted && hasEssay) || (!isCompleted && !allLessonsComplete)}
                          onClick={() => toggleComplete(selectedChapterData)}
                          className="w-100 border-0 rounded-3 fw-bold d-flex align-items-center justify-content-center gap-2 py-3"
                          style={{
                            fontSize: "0.8125rem",
                            background: isCompleted
                              ? "#d1fae5"
                              : allLessonsComplete
                                ? "var(--portal-primary)"
                                : "var(--portal-muted)",
                            color: isCompleted
                              ? "#047857"
                              : allLessonsComplete
                                ? "#fff"
                                : "var(--portal-text-faint)",
                            cursor: isCompleted && hasEssay
                              ? "default"
                              : isCompleted || allLessonsComplete
                                ? "pointer"
                                : "not-allowed",
                            transition: "all 160ms ease",
                          }}
                        >
                          <CheckCircle2 size={16} />
                          {isCompleted
                            ? hasEssay
                              ? "Chapter completed"
                              : "Chapter completed — undo"
                            : allLessonsComplete
                              ? "Mark chapter as complete"
                              : `Check all ${requiredLessonKeys.length} lessons to continue`}
                        </button>
                      );
                    })()}
                  </div>

                  {/* Chapter navigation */}
                  <div className="d-flex align-items-center justify-content-between border-top portal-border pt-3">
                    <button
                      type="button"
                      disabled={!prevChapter}
                      onClick={() => prevChapter && setSelectedChapter(prevChapter.id)}
                      className="btn btn-outline-portal btn-sm rounded-pill px-3"
                    >
                      <ChevronDown size={14} style={{ transform: "rotate(90deg)" }} /> Previous
                    </button>
                    <button
                      type="button"
                      disabled={!nextChapter}
                      onClick={() => nextChapter && setSelectedChapter(nextChapter.id)}
                      className="btn btn-outline-portal btn-sm rounded-pill px-3"
                    >
                      Next <ChevronDown size={14} style={{ transform: "rotate(-90deg)" }} />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="d-grid p-5 text-center" style={{ placeItems: "center", minHeight: "32rem" }}>
                <div>
                  <span className="icon-tile mx-auto" style={{ width: "3.5rem", height: "3.5rem", background: "#eff6ff", color: "#2563eb", border: "1px solid #dbeafe" }}>
                    <FileText size={26} />
                  </span>
                  <h2 className="fw-bold text-portal mt-3 fs-5">Select a chapter</h2>
                  <p className="text-portal-soft small mb-0">Choose a chapter from the list to view its content.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Essay modal */}
      {modalChapter && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: "rgba(2,6,23,.55)", backdropFilter: "blur(4px)", zIndex: 1050, overflowY: "auto" }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="completion-title"
        >
          <div className="portal-card p-0 overflow-hidden" style={{ maxWidth: "38rem", width: "100%" }}>
            <div className="d-flex align-items-start justify-content-between p-4 border-bottom portal-border">
              <div>
                <p className="text-portal-faint fw-bold mb-1" style={{ fontSize: "0.625rem", textTransform: "uppercase", letterSpacing: "0.16em" }}>
                  Chapter {String(modalChapter.id).padStart(2, "0")}
                </p>
                <h2 id="completion-title" className="fw-bold text-portal mb-1" style={{ fontSize: "1.25rem" }}>
                  Complete {modalChapter.title}
                </h2>
                <p className="text-portal-soft small mb-0">Share a quick response before marking this chapter complete.</p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() => setModalChapter(null)}
                className="theme-toggle portal-focus flex-shrink-0"
                aria-label="Close"
              >
                <X size={16} style={{ position: "static" }} />
              </button>
            </div>
            <form onSubmit={submitCompletion} className="p-4" style={{ maxHeight: "70vh", overflowY: "auto" }}>
              <fieldset>
                <legend className="fw-bold text-portal" style={{ fontSize: "0.8125rem", lineHeight: 1.5 }}>
                  How engaging do you find the current learning process and activities in this course? <span style={{ color: "#dc2626" }}>*</span>
                </legend>
                <div className="row g-2 mt-2">
                  {surveyOptions.map((option) => (
                    <div key={option.value} className="col">
                      <label
                        className="d-block text-center rounded-3 border px-1 py-3"
                        style={{
                          cursor: "pointer",
                          borderColor: surveyResponse === option.value ? "var(--portal-primary)" : "var(--portal-border)",
                          background: surveyResponse === option.value ? "var(--portal-primary-soft)" : "var(--portal-surface)",
                          color: surveyResponse === option.value ? "var(--portal-primary-dark)" : "var(--portal-text-soft)",
                          boxShadow: surveyResponse === option.value ? "0 0 0 2px var(--portal-primary-soft-border)" : "none",
                          transition: "all 160ms ease",
                        }}
                        title={`${option.value} – ${option.label}`}
                      >
                        <input
                          type="radio"
                          name="surveyResponse"
                          value={option.value}
                          checked={surveyResponse === option.value}
                          onChange={() => setSurveyResponse(option.value)}
                          className="visually-hidden"
                          required
                          aria-label={`${option.value} – ${option.label}`}
                        />
                        <span className="d-block" style={{ fontSize: "1.375rem", lineHeight: 1.2 }} aria-hidden="true">
                          {option.emoji}
                        </span>
                        <span className="d-block fw-bold" style={{ fontSize: "0.875rem" }}>{option.value}</span>
                        <span className="d-none d-sm-block fw-semibold mt-1" style={{ fontSize: "0.5625rem", lineHeight: 1.3 }}>
                          {option.label}
                        </span>
                      </label>
                    </div>
                  ))}
                </div>
                <div className="d-flex justify-content-between text-portal-faint mt-2" style={{ fontSize: "0.625rem" }}>
                  <span>1 – Not Engaging</span>
                  <span>5 – Very Engaging</span>
                </div>
              </fieldset>

              <label className="d-block fw-bold text-portal mt-4" style={{ fontSize: "0.8125rem" }}>
                Answer the essay question for this chapter. <span style={{ color: "#dc2626" }}>*</span>
              </label>
              {modalChapter.essayQuestion && (
                <div
                  className="rounded-3 border p-3 mt-2"
                  style={{
                    background: "var(--portal-primary-soft)",
                    borderColor: "var(--portal-primary-soft-border)",
                  }}
                >
                  <p className="text-portal-soft small mb-0" style={{ lineHeight: 1.7 }}>
                    {modalChapter.essayQuestion}
                  </p>
                </div>
              )}
              <label className="d-block mt-2">
                <textarea
                  required
                  maxLength={5000}
                  rows={5}
                  value={essay}
                  onChange={(e) => setEssay(e.target.value)}
                  className="portal-input mt-2 fw-normal"
                  style={{ resize: "vertical", fontSize: "0.8125rem" }}
                  placeholder={
                    modalChapter.essayInstruction ??
                    "What did you learn? What challenged you? What would you like to explore further?"
                  }
                />
              </label>
              <div className="d-flex justify-content-between mt-1" style={{ fontSize: "0.6875rem" }}>
                <span className="text-portal-faint">Your answer will be saved with your chapter progress.</span>
                <span className="text-portal-faint">{essay.length}/5000</span>
              </div>

              {saveError && (
                <div className="portal-alert-error mt-3" role="alert">{saveError}</div>
              )}

              <div className="d-flex flex-column-reverse flex-sm-row justify-content-sm-end gap-2 mt-4">
                <button type="button" disabled={saving} onClick={() => setModalChapter(null)} className="btn btn-outline-portal px-4">
                  Cancel
                </button>
                <button type="submit" disabled={saving || !surveyResponse || !essay.trim()} className="btn btn-portal px-4">
                  {saving ? <Loader2 size={15} className="spin" /> : <CheckCircle2 size={15} />}
                  {saving ? "Saving response…" : "Submit and complete chapter"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm modal (essay disabled) */}
      {confirmModalChapter && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: "rgba(2,6,23,.55)", backdropFilter: "blur(4px)", zIndex: 1050 }}
          onClick={() => setConfirmModalChapter(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-title"
        >
          <div
            className="portal-card p-0 overflow-hidden"
            style={{ maxWidth: "26rem", width: "100%" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-bottom portal-border">
              <p className="text-portal-faint fw-bold mb-1" style={{ fontSize: "0.625rem", textTransform: "uppercase", letterSpacing: "0.16em" }}>
                Chapter {String(confirmModalChapter.id).padStart(2, "0")}
              </p>
              <h2 id="confirm-title" className="fw-bold text-portal mb-1" style={{ fontSize: "1.25rem" }}>
                Mark as complete?
              </h2>
              <p className="text-portal-soft small mb-0">
                Confirm that you have finished all lessons for this chapter.
              </p>
            </div>
            <div className="p-4">
              {saveError && (
                <div className="portal-alert-error mb-3" role="alert">{saveError}</div>
              )}
              <div className="d-flex flex-column-reverse flex-sm-row justify-content-sm-end gap-2">
                <button type="button" disabled={saving} onClick={() => setConfirmModalChapter(null)} className="btn btn-outline-portal px-4">
                  Cancel
                </button>
                <button type="button" disabled={saving} onClick={() => completeChapter(confirmModalChapter)} className="btn btn-portal px-4">
                  {saving ? <Loader2 size={15} className="spin" /> : <CheckCircle2 size={15} />}
                  {saving ? "Saving…" : "OK, complete chapter"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
