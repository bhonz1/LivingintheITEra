"use client";

import {
  ArrowRight,
  BarChart3,
  BookOpenCheck,
  CheckCircle2,
  ClipboardList,

  ListChecks,
  Lock,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { heroHighlights } from "@/lib/constants";

type PanelView = "chapters" | "practice" | "progress";

const panelViews: { id: PanelView; label: string; icon: typeof BookOpenCheck }[] = [
  { id: "chapters", label: "Chapters", icon: BookOpenCheck },
  { id: "practice", label: "Practice", icon: ClipboardList },
  { id: "progress", label: "Progress", icon: BarChart3 },
];

const chapterRows = [
  { order: "01", title: "The Evolution of IT", state: "done" },
  { order: "02", title: "Computer Systems", state: "current" },
  { order: "03", title: "The Internet and Networks", state: "locked" },
  { order: "04", title: "Cybersecurity and Privacy", state: "locked" },
];

const progressRows = [
  { label: "Digital safety", value: 82 },
  { label: "Tech fundamentals", value: 68 },
  { label: "Online research", value: 54 },
];

export function Hero() {
  const [view, setView] = useState<PanelView>("chapters");

  return (
    <section className="hero-section">
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-glow" aria-hidden="true" />

      <div className="container position-relative px-3 px-lg-4">
        <div className="row align-items-center g-5 py-5 pb-lg-5">
          {/* Left — copy */}
          <div className="col-lg-7 col-xl-6 py-lg-4">
            <span className="course-badge">
              <Sparkles size={14} />
              IT Era · Core course portal
            </span>

            <h1 className="hero-title display-5 mt-4 mb-0">
              Living in the <span className="gradient-text">IT Era</span> Learning Portal
            </h1>

            <p className="text-portal-soft mt-4 mb-0" style={{ maxWidth: "32rem", lineHeight: 1.8 }}>
              Living in the IT Era explores how information technology touches daily life,
              education, work, and society — and builds the digital skills you need to thrive
              in a connected world.
            </p>

            <div className="d-flex flex-column flex-sm-row align-items-sm-center gap-3 mt-4">
              <Link href="/login/student" className="hero-btn hero-btn-primary">
                Explore the Course
                <span className="hero-btn-icon">
                  <ArrowRight size={15} />
                </span>
              </Link>
            </div>

            <div className="hero-signal-card d-flex mt-5" style={{ maxWidth: "26rem" }}>
              {heroHighlights.map((signal) => {
                const Icon = signal.icon;
                return (
                  <div key={signal.label} className="flex-fill px-3 py-3">
                    <Icon size={16} className="text-accent" />
                    <p className="fs-5 fw-bold text-portal mb-0 mt-2">{signal.value}</p>
                    <p
                      className="text-portal-faint fw-semibold text-uppercase mb-0 mt-1"
                      style={{ fontSize: "0.625rem", letterSpacing: "0.08em" }}
                    >
                      {signal.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right — student hub panel */}
          <div className="col-lg-5 col-xl-6">
            <div className="mx-auto" style={{ maxWidth: "30rem" }}>
              <div className="browser-panel">
                {/* Browser bar */}
                <div className="browser-dots d-flex align-items-center justify-content-between px-4 py-3 border-bottom portal-border">
                  <div>
                    <span style={{ background: "#fca5a5" }} />
                    <span style={{ background: "#fcd34d" }} />
                    <span style={{ background: "#fb923c", marginRight: 0 }} />
                  </div>
                  <span
                    className="portal-muted rounded-pill px-3 py-1 fw-semibold text-portal-soft d-inline-flex align-items-center gap-2"
                    style={{ fontSize: "0.625rem" }}
                  >
                    <span
                      className="rounded-circle"
                      style={{ width: "0.375rem", height: "0.375rem", background: "var(--portal-primary)", boxShadow: "0 0 0 3px rgba(249,115,22,.12)" }}
                    />
                    it-era / student hub
                  </span>
                </div>

                <div className="d-flex" style={{ minHeight: "22rem" }}>
                  {/* View rail */}
                  <div className="portal-muted border-end portal-border px-2 py-4" style={{ width: "5.5rem" }}>
                    <p
                      className="d-none d-sm-block px-2 text-portal-faint fw-bold text-uppercase mb-3"
                      style={{ fontSize: "0.5rem", letterSpacing: "0.18em" }}
                    >
                      Workspace
                    </p>
                    <div className="d-grid gap-2" role="tablist" aria-label="Student hub views">
                      {panelViews.map((item) => {
                        const Icon = item.icon;
                        const active = view === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            onClick={() => setView(item.id)}
                            className="browser-tab portal-focus d-flex flex-column align-items-center gap-1 py-2"
                            style={active ? { background: "var(--portal-primary)", color: "#fff", boxShadow: "0 8px 18px rgba(234,88,12,.25)" } : undefined}
                          >
                            <Icon size={16} />
                            <span style={{ fontSize: "0.5625rem" }}>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Panel body */}
                  <div className="flex-fill min-w-0 p-4">
                    <p
                      className="fw-bold text-uppercase mb-1"
                      style={{ fontSize: "0.5625rem", letterSpacing: "0.18em", color: "var(--portal-primary-dark)" }}
                    >
                      Student preview
                    </p>
                    <h3 className="fw-bold text-portal mb-3" style={{ fontSize: "0.9375rem" }}>
                      {view === "chapters" && "This week's chapters"}
                      {view === "practice" && "Today's activity"}
                      {view === "progress" && "Your skill growth"}
                    </h3>

                    {view === "chapters" && (
                      <div role="tabpanel" className="d-grid gap-2">
                        {chapterRows.map((row) => (
                          <div key={row.order} className="portal-card d-flex align-items-center gap-3 px-3 py-2">
                            <span
                              className="icon-tile flex-shrink-0"
                              style={{ width: "1.75rem", height: "1.75rem", fontSize: "0.625rem", fontWeight: 800 }}
                            >
                              {row.order}
                            </span>
                            <span className="flex-fill fw-semibold text-portal text-truncate" style={{ fontSize: "0.75rem" }}>
                              {row.title}
                            </span>
                            {row.state === "done" && <CheckCircle2 size={14} className="text-accent flex-shrink-0" />}
                            {row.state === "current" && (
                              <span
                                className="rounded-pill px-2 py-1 fw-bold flex-shrink-0"
                                style={{ fontSize: "0.5625rem", background: "var(--portal-primary-soft)", color: "var(--portal-primary-dark)" }}
                              >
                                Current
                              </span>
                            )}
                            {row.state === "locked" && <Lock size={13} className="text-portal-faint flex-shrink-0" />}
                          </div>
                        ))}
                      </div>
                    )}

                    {view === "practice" && (
                      <div role="tabpanel">
                        <div className="portal-card p-3">
                          <div className="d-flex align-items-center gap-2 mb-2">
                            <ListChecks size={15} className="text-accent" />
                            <p className="fw-bold text-portal mb-0" style={{ fontSize: "0.75rem" }}>
                              Spot the phishing clues
                            </p>
                          </div>
                          <p className="text-portal-soft mb-3" style={{ fontSize: "0.75rem", lineHeight: 1.6 }}>
                            “Your account will be suspended within 24 hours. Reply with your
                            password to verify...”
                          </p>
                          <div className="d-flex gap-2">
                            <span className="topic-chip">Look-alike domain</span>
                            <span className="topic-chip">Urgency tactic</span>
                            <span className="topic-chip">+2 more</span>
                          </div>
                        </div>
                        <p className="text-portal-faint mt-3 mb-0" style={{ fontSize: "0.6875rem" }}>
                          Try the full version in the practice playground below.
                        </p>
                      </div>
                    )}

                    {view === "progress" && (
                      <div role="tabpanel" className="d-grid gap-3">
                        {progressRows.map((row) => (
                          <div key={row.label}>
                            <div className="d-flex justify-content-between" style={{ fontSize: "0.75rem" }}>
                              <span className="fw-semibold text-portal-soft">{row.label}</span>
                              <span className="fw-bold" style={{ color: "var(--portal-primary-dark)" }}>
                                {row.value}%
                              </span>
                            </div>
                            <div className="progress mt-1" style={{ height: "0.5rem" }}>
                              <div className="progress-bar bg-accent" style={{ width: `${row.value}%` }} />
                            </div>
                          </div>
                        ))}
                        <p className="text-portal-faint mb-0 mt-1" style={{ fontSize: "0.6875rem" }}>
                          Progress tracking unlocks when you sign in.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer stats */}
                <div className="row g-0 border-top portal-border portal-muted text-center">
                  {[
                    ["6", "chapters"],
                    ["3", "activities"],
                    ["100%", "digital skills"],
                  ].map(([value, label]) => (
                    <div key={label} className="col-4 py-3 border-end portal-border">
                      <p className="fw-bold text-portal mb-0" style={{ fontSize: "0.8125rem" }}>
                        {value}
                      </p>
                      <p
                        className="text-portal-faint fw-semibold text-uppercase mb-0"
                        style={{ fontSize: "0.5625rem", letterSpacing: "0.08em" }}
                      >
                        {label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
