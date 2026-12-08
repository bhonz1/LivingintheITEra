"use client";

import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Clock3,
  Lock,
  PlayCircle,
  RotateCcw,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { chapterIcons } from "@/lib/constants";
import { createClient, isSupabaseConfigured } from "@/utils/supabase/client";
import type { ChapterCatalogState, ChapterRow } from "@/types";

export function ChapterCatalog({ variant = "grid" }: { variant?: "grid" | "list" }) {
  const [state, setState] = useState<ChapterCatalogState>({ status: "loading" });

  const load = useCallback(async () => {
    setState({ status: "loading" });
    if (!isSupabaseConfigured) {
      setState({
        status: "error",
        message: "Supabase is not configured yet. Add your project keys to .env.local.",
      });
      return;
    }
    try {
      const supabase = createClient();
      const { data, error } = await supabase
        .from("chapters")
        .select("id, display_order, title, summary, duration, difficulty, icon")
        .eq("is_published", true)
        .order("display_order", { ascending: true });

      if (error) {
        setState({ status: "error", message: error.message });
        return;
      }
      const chapters = (data ?? []) as ChapterRow[];
      setState(chapters.length === 0 ? { status: "empty" } : { status: "ready", chapters });
    } catch (err) {
      setState({
        status: "error",
        message: err instanceof Error ? err.message : "Failed to load chapters.",
      });
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (state.status === "loading") {
    return (
      <div className="row g-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="col-md-6 col-lg-4">
            <div className="portal-card chapter-skeleton p-4">
              <div className="skeleton-block" style={{ width: "3rem", height: "3rem" }} />
              <div className="skeleton-block mt-4" style={{ width: "70%", height: "1rem" }} />
              <div className="skeleton-block mt-3" style={{ width: "100%", height: "0.625rem" }} />
              <div className="skeleton-block mt-2" style={{ width: "85%", height: "0.625rem" }} />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (state.status === "error") {
    return (
      <div className="portal-card mx-auto p-4 p-lg-5 text-center" style={{ maxWidth: "36rem" }}>
        <span className="icon-tile mx-auto" style={{ width: "3rem", height: "3rem" }}>
          <AlertCircle size={22} />
        </span>
        <h3 className="fs-6 fw-bold text-portal mt-3 mb-2">Chapters could not be loaded</h3>
        <p className="text-portal-soft small mb-3">
          {state.message} Ask your instructor to check the database setup, then try again.
        </p>
        <button type="button" onClick={() => void load()} className="btn btn-outline-portal btn-sm px-4">
          <RotateCcw size={14} /> Try again
        </button>
      </div>
    );
  }

  if (state.status === "empty") {
    return (
      <div className="portal-card mx-auto p-4 p-lg-5 text-center" style={{ maxWidth: "36rem" }}>
        <span className="icon-tile mx-auto" style={{ width: "3rem", height: "3rem" }}>
          <BookOpen size={22} />
        </span>
        <h3 className="fs-6 fw-bold text-portal mt-3 mb-2">No published chapters yet</h3>
        <p className="text-portal-soft small mb-0">
          Your instructor will publish chapters here as the course progresses. Check back soon.
        </p>
      </div>
    );
  }

  return (
    <div className="row g-4">
      {state.chapters.map((chapter) => {
        const Icon = chapterIcons[chapter.icon] ?? BookOpen;
        return (
          <div key={chapter.id} className={variant === "grid" ? "col-md-6 col-lg-4" : "col-12"}>
            <div className="portal-card portal-card-hover h-100 p-4 d-flex flex-column">
              <div className="d-flex align-items-start justify-content-between">
                <span className="icon-tile" style={{ width: "3rem", height: "3rem" }}>
                  <Icon size={22} />
                </span>
                <span className="chapter-num">{String(chapter.display_order).padStart(2, "0")}</span>
              </div>
              <h3 className="fs-5 fw-bold text-portal mt-4 mb-0">{chapter.title}</h3>
              <p className="text-portal-soft small mt-2 mb-0" style={{ lineHeight: 1.65 }}>
                {chapter.summary}
              </p>
              <div className="d-flex flex-wrap gap-2 mt-3">
                <span className="topic-chip d-inline-flex align-items-center gap-1">
                  <Clock3 size={11} className="text-accent" /> {chapter.duration}
                </span>
                <span className="topic-chip">{chapter.difficulty}</span>
              </div>
              <div className="mt-auto pt-4">
                <Link
                  href="/login/student"
                  className="d-inline-flex align-items-center gap-2 small fw-bold"
                  style={{ color: "var(--portal-primary-dark)" }}
                >
                  <Lock size={13} /> Sign in to start this chapter <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function CourseChapters() {
  return (
    <section id="chapters" className="portal-muted py-5" style={{ scrollMarginTop: "5rem", paddingTop: "5rem", paddingBottom: "6rem" }}>
      <div className="container px-3 px-lg-4">
        <div style={{ maxWidth: "42rem" }}>
          <h2 className="section-title display-6 mb-0">
            Six chapters through the IT era.
          </h2>
          <p className="text-portal-soft mt-4 mb-0" style={{ lineHeight: 1.8 }}>
            A guided path from the history of computing to the technologies shaping tomorrow.
            Sign in to unlock readings, activities, and progress tracking.
          </p>
        </div>

        <div className="mt-5">
          <ChapterCatalog />
        </div>

        <div className="d-flex justify-content-center mt-5">
          <Link href="/login/student" className="btn btn-portal btn-lg px-4">
            <PlayCircle size={16} /> Start learning <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
