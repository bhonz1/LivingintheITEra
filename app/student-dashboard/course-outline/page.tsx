import type { Metadata } from "next";
import {
  Award,
  BookMarked,
  BookOpen,
  Calendar,
  Check,
  ChevronDown,
  ClipboardList,
  ExternalLink,
  FileText,
  Globe,
  GraduationCap,
  Layers,
  Lightbulb,
  MessageCircle,
  Monitor,
  Target,
} from "lucide-react";
import { weeklySchedule } from "@/lib/course-outline-data";

export const metadata: Metadata = {
  title: "Course Outline",
};

const metaChips = ["GE IT", "3.0 units", "Lecture: 3 hrs/wk", "2nd Semester", "No prerequisite"];

const courseOutcomes = [
  "Explain how hardware, software, data, and networks work together.",
  "Evaluate the credibility of online information and use digital tools.",
  "Analyze how emerging technologies affect individuals and communities, and design a workshop that addresses an identified need among non-IT students.",
  "Practice, rehearse, and administer the contests and seminar-workshops using participant outputs, scores, and feedback.",
];

const libraryReferences = [
  {
    label: "Bourgeois, D. (2019). Information systems for business and beyond.",
    href: "https://opentextbook.site/informationsystems2019/",
  },
  {
    label: "Caulfield, M. A. (2017). Web literacy for student fact-checkers.",
    href: "https://webliteracy.pressbooks.com/",
  },
  {
    label: "Grizzle, A., Wilson, C., & Gordon, D. (Eds.). (2021). Media and information literate citizens. UNESCO.",
    href: "https://unesdoc.unesco.org/ark:/48223/pf0000377068",
  },
  {
    label: "Miao, F., & Holmes, W. (2023). Guidance for generative AI in education and research. UNESCO.",
    href: "https://unesdoc.unesco.org/ark:/48223/pf0000386693",
  },
  {
    label: "Raisinghani, M. S. (2025). Foundations of information systems. OpenStax.",
    href: "https://openstax.org/details/books/foundations-information-systems",
  },
];

const teacherReferences = [
  "Gabayan, V. (2026). Living in the IT Era. Instructional material for the second semester. Nueva Vizcaya.",
];

const eResources = [
  {
    label: "Federal Trade Commission. (2022, September). How to recognize and avoid phishing scams.",
    href: "https://consumer.ftc.gov/articles/how-recognize-and-avoid-phishing-scams",
  },
  {
    label: "Miao, F., & Holmes, W. (2023). Guidance for generative AI in education and research. UNESCO.",
    href: "https://unesdoc.unesco.org/ark:/48223/pf0000386693",
  },
  {
    label: "Microsoft. (n.d.). How to edit a video in Clipchamp. Microsoft Support.",
    href: "https://support.microsoft.com/en-us/clipchamp",
  },
  {
    label: "National Press Photographers Association. (n.d.). Code of ethics.",
    href: "https://nppa.org",
  },
  {
    label: "OpenStax. (n.d.). Introduction to information systems. In Foundations of information systems.",
    href: "https://openstax.org/details/books/foundations-information-systems",
  },
  {
    label: "World Wide Web Consortium. (2026, February 3). Introduction to web accessibility. W3C WAI.",
    href: "https://www.w3.org/WAI/fundamentals/accessibility-intro/",
  },
];

const statColors = [
  { bg: "var(--portal-primary-soft)", color: "var(--portal-primary-dark)", border: "var(--portal-primary-soft-border)" },
  { bg: "#ecfdf5", color: "#059669", border: "#d1fae5" },
  { bg: "#eff6ff", color: "#2563eb", border: "#dbeafe" },
  { bg: "#fffbeb", color: "#d97706", border: "#fde68a" },
];

const tagStyles: Record<string, { bg: string; color: string; label: string }> = {
  core: { bg: "var(--portal-primary-soft)", color: "var(--portal-primary-dark)", label: "3 hrs lecture" },
  culminating: { bg: "var(--portal-primary)", color: "#fff", label: "Culminating" },
  exam: { bg: "#fffbeb", color: "#b45309", label: "Assessment" },
};

const weekNumber = (week: string) => week.replace("Week ", "");

export default function StudentCourseOutlinePage() {
  const weeks = 18;
  const learningWeeks = weeklySchedule.filter((e) => e.category !== "exam").length;
  const totalTopics = weeklySchedule.reduce((sum, e) => sum + e.topics.length, 0);

  const stats = [
    { label: "Weeks", value: weeks, icon: Calendar },
    { label: "Learning weeks", value: learningWeeks, icon: BookOpen },
    { label: "Lesson topics", value: totalTopics, icon: Layers },
    { label: "Lecture per week", value: "3 hrs", icon: GraduationCap },
  ];

  return (
    <main className="container px-3 px-lg-4 py-5" style={{ maxWidth: "1100px" }}>
      {/* Header */}
      <div className="mb-4">
        <p className="section-label mb-2">Course roadmap</p>
        <h1 className="fs-4 fw-bold text-portal mb-1">Course outline</h1>
        <p className="text-portal-soft small mb-3" style={{ maxWidth: "40rem" }}>
          Each week is composed of 3 hours of lecture. A clean map of the journey, outcomes,
          assessments, and resources.
        </p>
        <div className="d-flex flex-wrap gap-2">
          {metaChips.map((chip) => (
            <span
              key={chip}
              className="rounded-pill border fw-semibold text-portal-soft"
              style={{
                fontSize: "0.6875rem",
                padding: "0.2rem 0.75rem",
                background: "var(--portal-surface)",
                borderColor: "var(--portal-border)",
              }}
            >
              {chip}
            </span>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="row g-3 mb-4">
        {stats.map((stat, i) => (
          <div key={stat.label} className="col-6 col-lg-3">
            <div className="portal-card p-4 text-center h-100">
              <span
                className="icon-tile mx-auto"
                style={{
                  width: "2.5rem",
                  height: "2.5rem",
                  background: statColors[i].bg,
                  color: statColors[i].color,
                  border: `1px solid ${statColors[i].border}`,
                }}
              >
                <stat.icon size={18} />
              </span>
              <p className="fs-3 fw-bold text-portal mt-3 mb-0">{stat.value}</p>
              <p
                className="text-portal-faint fw-semibold mb-0"
                style={{ fontSize: "0.625rem", textTransform: "uppercase", letterSpacing: "0.12em" }}
              >
                {stat.label}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Top cards */}
      <div className="row g-3 mb-4">
        <div className="col-lg-4">
          <div className="portal-card p-4 h-100">
            <div className="d-flex align-items-center gap-2">
              <span className="icon-tile" style={{ width: "2.25rem", height: "2.25rem", background: "var(--portal-primary)", color: "#fff" }}>
                <BookOpen size={16} />
              </span>
              <h2 className="fw-bold text-portal mb-0" style={{ fontSize: "0.875rem" }}>Description</h2>
            </div>
            <p className="text-portal-soft small mt-3 mb-0" style={{ lineHeight: 1.8 }}>
              Examines how information technology works and how it shapes everyday life —
              from computer systems and data management to cybersecurity, digital citizenship,
              and emerging technologies.
            </p>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="portal-card p-4 h-100">
            <div className="d-flex align-items-center gap-2">
              <span className="icon-tile" style={{ width: "2.25rem", height: "2.25rem", background: "#ecfdf5", color: "#059669", border: "1px solid #d1fae5" }}>
                <Target size={16} />
              </span>
              <h2 className="fw-bold text-portal mb-0" style={{ fontSize: "0.875rem" }}>Outcomes</h2>
            </div>
            <ul className="mt-3 mb-0 d-grid gap-2" style={{ listStyle: "none", paddingLeft: 0 }}>
              {courseOutcomes.map((outcome, i) => (
                <li key={i} className="d-flex align-items-start gap-2 text-portal-soft" style={{ fontSize: "0.75rem", lineHeight: 1.6 }}>
                  <Check size={13} className="flex-shrink-0 mt-1" style={{ color: "#10b981" }} />
                  <span><strong>CO{i + 1}:</strong> {outcome}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="portal-card p-4 h-100">
            <div className="d-flex align-items-center gap-2">
              <span className="icon-tile" style={{ width: "2.25rem", height: "2.25rem", background: "#eff6ff", color: "#2563eb", border: "1px solid #dbeafe" }}>
                <ClipboardList size={16} />
              </span>
              <h2 className="fw-bold text-portal mb-0" style={{ fontSize: "0.875rem" }}>Requirement</h2>
            </div>
            <p className="text-portal-soft small mt-3 mb-2" style={{ lineHeight: 1.8 }}>
              Face-to-face class activities, quizzes, case analyses, and performance tasks —
              plus the Week 9 Midterm, the Week 18 Final Examination, and the Week 17
              culminating activity.
            </p>
            <p className="text-portal-faint fw-semibold mb-0" style={{ fontSize: "0.625rem", textTransform: "uppercase", letterSpacing: "0.1em" }}>
              Deliverable: GE-IT Digital Skills Challenge
            </p>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {/* Weekly timeline */}
        <div className="col-lg-7">
          <h2 className="fw-bold text-portal" style={{ fontSize: "1.125rem" }}>Weekly learning path</h2>
          <p className="text-portal-soft small">
            From IT foundations to the culminating Digital Skills Challenge.
          </p>

          <div className="position-relative timeline-rail mt-4">
            <div className="d-grid gap-3">
              {weeklySchedule.map((entry, index) => {
                const isExam = entry.category === "exam";
                const isCulminating = entry.category === "culminating";
                const tag = tagStyles[entry.category];
                return (
                  <div key={`${entry.week}-${index}`} className="d-flex align-items-start gap-3">
                    <span
                      className="rounded-circle d-grid fw-bold flex-shrink-0 position-relative"
                      style={{
                        placeItems: "center",
                        width: "2.5rem",
                        height: "2.5rem",
                        fontSize: weekNumber(entry.week).length > 2 ? "0.5625rem" : "0.6875rem",
                        zIndex: 1,
                        background: isExam ? "#fef3c7" : isCulminating ? "var(--portal-primary)" : "var(--portal-surface)",
                        color: isExam ? "#b45309" : isCulminating ? "#fff" : "var(--portal-primary-dark)",
                        border: isExam
                          ? "1px solid #fde68a"
                          : isCulminating
                            ? "1px solid var(--portal-primary)"
                            : "1px solid var(--portal-primary-soft-border)",
                        boxShadow: "var(--portal-shadow-sm)",
                      }}
                    >
                      {isCulminating ? `W${weekNumber(entry.week)}` : weekNumber(entry.week)}
                    </span>
                    <div
                      className="portal-card flex-grow-1 p-3"
                      style={{ minWidth: 0, borderStyle: isExam ? "dashed" : "solid" }}
                    >
                      <div className="d-flex flex-wrap align-items-center gap-2">
                        <h3 className="fw-bold text-portal mb-0" style={{ fontSize: "0.875rem" }}>
                          {entry.subject}
                        </h3>
                        <span
                          className="rounded-pill fw-bold"
                          style={{
                            fontSize: "0.5625rem",
                            padding: "0.15rem 0.5rem",
                            background: tag.bg,
                            color: tag.color,
                            textTransform: "uppercase",
                            letterSpacing: "0.08em",
                          }}
                        >
                          {tag.label}
                        </span>
                      </div>
                      <p className="text-portal-faint mt-1 mb-0" style={{ fontSize: "0.6875rem" }}>
                        {isExam
                          ? "Scheduled assessment week"
                          : `${entry.topics.length} learning items · 3 hours of lecture`}
                      </p>
                      {entry.topics.length > 0 && (
                        <ul className="row g-1 mt-2 mb-0" style={{ listStyle: "none", paddingLeft: "0.75rem", paddingRight: "0.75rem" }}>
                          {entry.topics.map((topic) => (
                            <li key={topic} className="col-sm-6 d-flex align-items-start gap-2 text-portal-soft" style={{ fontSize: "0.75rem", lineHeight: 1.6 }}>
                              <span
                                className="rounded-circle flex-shrink-0 mt-1"
                                style={{ width: "0.375rem", height: "0.375rem", background: "#fbbf24" }}
                              />
                              {topic}
                            </li>
                          ))}
                        </ul>
                      )}
                      {entry.outcomes.length > 0 && (
                        <details className="outcome-details mt-3 pt-2 border-top portal-border">
                          <summary className="d-flex align-items-center gap-1 text-portal-faint fw-semibold" style={{ fontSize: "0.6875rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                            Learning outcomes ({entry.outcomes.length})
                            <ChevronDown size={12} className="outcome-chevron" />
                          </summary>
                          <p className="text-portal-faint mt-2 mb-1" style={{ fontSize: "0.6875rem" }}>
                            {entry.iloIntro}
                          </p>
                          <ul className="mb-0 d-grid gap-1" style={{ listStyle: "none", paddingLeft: 0 }}>
                            {entry.outcomes.map((outcome, outcomeIndex) => (
                              <li key={outcomeIndex} className="d-flex gap-2 text-portal-soft" style={{ fontSize: "0.75rem", lineHeight: 1.6 }}>
                                <span className="text-accent fw-semibold flex-shrink-0">
                                  {String.fromCharCode(97 + outcomeIndex)}.
                                </span>
                                {outcome}
                              </li>
                            ))}
                          </ul>
                        </details>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="col-lg-5">
          <aside className="sticky-sidebar d-grid gap-3">
            {/* Assessment method */}
            <div className="portal-card p-4">
              <div className="d-flex align-items-center gap-2">
                <span className="icon-tile" style={{ width: "2rem", height: "2rem", background: "#eff6ff", color: "#2563eb", border: "1px solid #dbeafe" }}>
                  <Target size={14} />
                </span>
                <h2 className="fw-bold text-portal mb-0" style={{ fontSize: "0.8125rem" }}>Assessment method</h2>
              </div>
              <div className="d-grid gap-3 mt-3">
                {[
                  { term: "Midterm — 40%", examLabel: "Midterm exam" },
                  { term: "Final — 60%", examLabel: "Final exam" },
                ].map((period) => (
                  <div key={period.term} className="portal-muted rounded-3 p-3">
                    <p className="text-accent fw-bold mb-2" style={{ fontSize: "0.625rem", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                      {period.term}
                    </p>
                    {[
                      { label: period.examLabel, pct: 40, bar: "var(--portal-primary)" },
                      { label: "Class standing", pct: 60, bar: "#fbbf24" },
                    ].map((row) => (
                      <div key={row.label} className="mb-2">
                        <div className="d-flex justify-content-between text-portal-soft fw-semibold" style={{ fontSize: "0.6875rem" }}>
                          <span>{row.label}</span>
                          <span className="text-portal">{row.pct}%</span>
                        </div>
                        <div className="rounded-pill overflow-hidden mt-1" style={{ height: "0.375rem", background: "var(--portal-border)" }}>
                          <div className="h-100 rounded-pill" style={{ width: `${row.pct}%`, background: row.bar }} />
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* References */}
            <div className="portal-card p-4">
              <div className="d-flex align-items-center gap-2">
                <span className="icon-tile" style={{ width: "2rem", height: "2rem" }}>
                  <FileText size={14} />
                </span>
                <h2 className="fw-bold text-portal mb-0" style={{ fontSize: "0.8125rem" }}>Key references</h2>
              </div>
              <div className="mt-3">
                <p className="text-portal-faint fw-bold mb-2" style={{ fontSize: "0.625rem", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                  Library references
                </p>
                <ul className="mb-0 d-grid gap-2" style={{ listStyle: "none", paddingLeft: 0 }}>
                  {libraryReferences.map((ref, i) => (
                    <li key={i} className="d-flex gap-2 text-portal-soft" style={{ fontSize: "0.6875rem", lineHeight: 1.6 }}>
                      <span className="rounded-circle flex-shrink-0 mt-1" style={{ width: "0.375rem", height: "0.375rem", background: "var(--portal-border)" }} />
                      {ref.href ? (
                        <a href={ref.href} target="_blank" rel="noreferrer" className="text-portal-soft" style={{ fontStyle: "italic", textDecoration: "none" }}>
                          {ref.label}
                        </a>
                      ) : (
                        <span style={{ fontStyle: "italic" }}>{ref.label}</span>
                      )}
                    </li>
                  ))}
                </ul>
                <p className="text-portal-faint fw-bold mt-3 mb-2" style={{ fontSize: "0.625rem", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                  Teacher&rsquo;s references
                </p>
                <ul className="mb-0 d-grid gap-2" style={{ listStyle: "none", paddingLeft: 0 }}>
                  {teacherReferences.map((ref, i) => (
                    <li key={i} className="d-flex gap-2 text-portal-soft" style={{ fontSize: "0.6875rem", lineHeight: 1.6 }}>
                      <span className="rounded-circle flex-shrink-0 mt-1" style={{ width: "0.375rem", height: "0.375rem", background: "var(--portal-border)" }} />
                      <span style={{ fontStyle: "italic" }}>{ref}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* E-Resources */}
            <div className="portal-card p-4">
              <div className="d-flex align-items-center gap-2">
                <span className="icon-tile" style={{ width: "2rem", height: "2rem", background: "#eff6ff", color: "#2563eb", border: "1px solid #dbeafe" }}>
                  <Globe size={14} />
                </span>
                <h2 className="fw-bold text-portal mb-0" style={{ fontSize: "0.8125rem" }}>E-Resources</h2>
              </div>
              <ul className="mt-3 mb-0 d-grid gap-2" style={{ listStyle: "none", paddingLeft: 0 }}>
                {eResources.map((item, i) => (
                  <li key={i} className="d-flex gap-2 text-portal-soft" style={{ fontSize: "0.6875rem", lineHeight: 1.6 }}>
                    {item.href ? (
                      <>
                        <ExternalLink size={10} className="flex-shrink-0 mt-1 text-accent" />
                        <a href={item.href} target="_blank" rel="noreferrer" className="text-portal-soft" style={{ textDecoration: "none" }}>
                          {item.label}
                        </a>
                      </>
                    ) : (
                      <>
                        <span className="rounded-circle flex-shrink-0 mt-1" style={{ width: "0.375rem", height: "0.375rem", background: "var(--portal-border)" }} />
                        <span>{item.label}</span>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* What to bring */}
            <div className="portal-card p-4">
              <div className="d-flex align-items-center gap-2">
                <span className="icon-tile" style={{ width: "2rem", height: "2rem", background: "#fffbeb", color: "#d97706", border: "1px solid #fde68a" }}>
                  <Lightbulb size={14} />
                </span>
                <h2 className="fw-bold text-portal mb-0" style={{ fontSize: "0.8125rem" }}>What to bring</h2>
              </div>
              <div className="d-grid gap-2 mt-3">
                {[
                  { icon: MessageCircle, text: "Curiosity and questions" },
                  { icon: Monitor, text: "A laptop or device for culminating practice" },
                  { icon: Check, text: "Willingness to give feedback" },
                ].map(({ icon: Icon, text }) => (
                  <p key={text} className="d-flex align-items-center gap-2 text-portal-soft mb-0" style={{ fontSize: "0.75rem" }}>
                    <span className="icon-tile flex-shrink-0" style={{ width: "1.75rem", height: "1.75rem", background: "#ecfdf5", color: "#10b981", border: "1px solid #d1fae5" }}>
                      <Icon size={12} />
                    </span>
                    {text}
                  </p>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
