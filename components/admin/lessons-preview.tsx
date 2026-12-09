"use client";

import {
  BookOpen,
  CheckSquare2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  EyeOff,
  GraduationCap,
  Layers,
  ListChecks,
  Loader2,
  Target,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { getChapterContent, type ChapterContent } from "@/lib/chapters";
import { LessonBlockView } from "@/components/student/chapters-workspace";

interface ChapterSetting {
  chapter_id: number;
  title: string;
  essay_enable: boolean;
  is_enable: boolean;
}

interface ChapterView extends ChapterContent {
  isEnable: boolean;
  essayEnable: boolean;
}

export function LessonsPreview() {
  const [chapters, setChapters] = useState<ChapterView[]>([]);
  const [selectedChapter, setSelectedChapter] = useState<number | null>(null);
  const [listCollapsed, setListCollapsed] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const response = await fetch("/api/chapter-settings", { cache: "no-store" });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error ?? "Failed to load chapters.");

        const views: ChapterView[] = (data.chapters ?? [])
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
              isEnable: row.is_enable,
              essayEnable: row.essay_enable,
            };
          })
          .sort((a: ChapterView, b: ChapterView) => a.id - b.id);

        setChapters(views);
        setSelectedChapter(views.find((c) => c.isEnable)?.id ?? views[0]?.id ?? null);
      } catch (err) {
        setLoadError(err instanceof Error ? err.message : "Failed to load chapters.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const selectedChapterData = useMemo(
    () => chapters.find((c) => c.id === selectedChapter),
    [chapters, selectedChapter],
  );

  return (
    <div className="row g-4 align-items-start">
      {/* Chapter list */}
      <div className={`col-12 ${listCollapsed ? "col-lg-auto" : "col-lg-4"}`}>
        <div className="sticky-sidebar">
          {listCollapsed ? (
            <div className="portal-card d-flex flex-lg-column align-items-center gap-2 p-2">
              <button
                type="button"
                onClick={() => setListCollapsed(false)}
                aria-label="Show chapter list"
                className="theme-toggle portal-focus"
                style={{ width: "1.75rem", height: "1.75rem" }}
              >
                <ChevronRight size={14} style={{ position: "static" }} />
              </button>
              <span
                className="d-lg-none fw-bold text-portal-faint"
                style={{ fontSize: "0.625rem", textTransform: "uppercase", letterSpacing: "0.12em" }}
              >
                Student view
              </span>
              <span
                className="d-none d-lg-inline fw-bold text-portal-faint"
                style={{ writingMode: "vertical-rl", fontSize: "0.5625rem", letterSpacing: "0.12em", textTransform: "uppercase" }}
              >
                Student view
              </span>
            </div>
          ) : loading ? (
            <div className="portal-card d-grid p-5" style={{ placeItems: "center", minHeight: "18rem" }}>
              <Loader2 size={26} className="spin text-accent" />
            </div>
          ) : loadError || chapters.length === 0 ? (
            <div className="portal-card p-5 text-center">
              <p className="fw-bold text-portal mb-1">No chapters available</p>
              <p className="text-portal-soft small mb-0">
                {loadError || "No chapters configured yet. Manage them in Chapters."}
              </p>
            </div>
          ) : (
            <div className="portal-card p-4">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <h3 className="fw-bold text-portal mb-0" style={{ fontSize: "0.875rem" }}>
                  Student view
                </h3>
                <div className="d-flex align-items-center gap-2">
                  <span
                    className="rounded-pill px-2 fw-bold text-portal-faint"
                    style={{ fontSize: "0.625rem", background: "var(--portal-muted)", paddingTop: "0.2rem", paddingBottom: "0.2rem" }}
                  >
                    {chapters.length} chapters
                  </span>
                  <button
                    type="button"
                    onClick={() => setListCollapsed(true)}
                    aria-label="Collapse chapter list"
                    className="theme-toggle portal-focus"
                    style={{ width: "1.75rem", height: "1.75rem" }}
                  >
                    <ChevronLeft size={14} style={{ position: "static" }} />
                  </button>
                </div>
              </div>
              <div className="d-grid gap-2" style={{ animation: "menu-drop 180ms ease-out" }}>
                {chapters.map((chapter) => {
                  const isSelected = selectedChapter === chapter.id;
                  return (
                    <button
                      type="button"
                      key={chapter.id}
                      onClick={() => {
                        setSelectedChapter(chapter.id);
                        if (window.matchMedia("(max-width: 991.98px)").matches) {
                          setListCollapsed(true);
                        }
                      }}
                      className="portal-focus d-flex w-100 align-items-start gap-3 rounded-3 border-0 p-2 text-start"
                      style={{
                        background: isSelected ? "var(--portal-primary-soft)" : "transparent",
                        transition: "background 160ms ease",
                      }}
                    >
                      <span
                        className="d-grid flex-shrink-0 rounded-circle fw-bold"
                        style={{
                          placeItems: "center",
                          width: "2.5rem",
                          height: "2.5rem",
                          fontSize: "0.6875rem",
                          boxShadow: "var(--portal-shadow-sm)",
                          background: isSelected ? "var(--portal-primary)" : "var(--portal-surface)",
                          color: isSelected ? "#fff" : "var(--portal-text-soft)",
                          border: "1px solid var(--portal-border)",
                        }}
                      >
                        {String(chapter.id).padStart(2, "0")}
                      </span>
                      <span className="flex-grow-1" style={{ minWidth: 0 }}>
                        <span className="d-block fw-semibold text-portal" style={{ fontSize: "0.8125rem", lineHeight: 1.4 }}>
                          {chapter.title}
                        </span>
                        <span className="d-flex align-items-center gap-3 mt-1 text-portal-faint fw-bold" style={{ fontSize: "0.625rem", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                          <span className="d-inline-flex align-items-center gap-1"><Clock3 size={10} /> {chapter.week}</span>
                          <span className="d-inline-flex align-items-center gap-1"><ListChecks size={10} /> {chapter.lessons.length}</span>
                        </span>
                      </span>
                      {!chapter.isEnable && (
                        <span className="d-inline-flex align-items-center gap-1 flex-shrink-0 text-portal-faint" title="Hidden from students">
                          <EyeOff size={12} />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Chapter content */}
      <div className={`col-12 ${listCollapsed ? "col-lg" : "col-lg-8"}`}>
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
                      {!selectedChapterData.isEnable ? " · Hidden from students" : ""}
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
                  </div>

                  {selectedChapterData.lessons.length === 0 ? (
                    <p className="text-portal-faint small mb-0">No lessons listed for this chapter yet.</p>
                  ) : (
                    <ol className="d-grid gap-2 mb-0" style={{ listStyle: "none", paddingLeft: 0 }}>
                      {selectedChapterData.lessons.map((lessonKey, index) => {
                        const detail = selectedChapterData.lessonDetails.find(
                          (lesson) => lesson.title === lessonKey,
                        );
                        return (
                          <li
                            key={lessonKey}
                            className="rounded-3 border overflow-hidden"
                            style={{ borderColor: "var(--portal-border)", background: "var(--portal-surface)" }}
                          >
                            <div className="d-flex align-items-center gap-3 px-3 py-2">
                              <span
                                className="d-grid flex-shrink-0 rounded-circle fw-bold text-white"
                                style={{
                                  placeItems: "center",
                                  width: "1.75rem",
                                  height: "1.75rem",
                                  fontSize: "0.625rem",
                                  background: "var(--portal-primary)",
                                  color: "#fff",
                                }}
                              >
                                {index + 1}
                              </span>
                              <span
                                className="fw-semibold flex-grow-1 text-portal"
                                style={{ fontSize: "0.8125rem", lineHeight: 1.4 }}
                              >
                                {lessonKey}
                              </span>
                            </div>
                            {detail && (
                              <div className="d-grid gap-3 border-top portal-border px-3 pb-3 pt-3">
                                {detail.blocks.map((block, blockIndex) => (
                                  <LessonBlockView key={blockIndex} block={block} />
                                ))}
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  )}
                </div>

                {/* Essay */}
                {selectedChapterData.essayEnable && selectedChapterData.essayQuestion && (
                  <div className="portal-card p-4">
                    <div className="d-flex align-items-center gap-2 mb-3">
                      <span className="icon-tile" style={{ width: "2rem", height: "2rem", background: "#fffbeb", color: "#b45309", border: "1px solid #fde68a" }}>
                        <CheckSquare2 size={14} />
                      </span>
                      <h3 className="fw-bold text-portal mb-0" style={{ fontSize: "0.875rem" }}>Essay assessment</h3>
                    </div>
                    <p className="text-portal fw-semibold small mb-1" style={{ lineHeight: 1.7 }}>
                      {selectedChapterData.essayQuestion}
                    </p>
                    {selectedChapterData.essayInstruction && (
                      <p className="text-portal-faint small mb-0" style={{ lineHeight: 1.6 }}>
                        {selectedChapterData.essayInstruction}
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="d-grid p-5" style={{ placeItems: "center", minHeight: "32rem" }}>
              <p className="text-portal-soft small mb-0">Select a chapter to preview.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
