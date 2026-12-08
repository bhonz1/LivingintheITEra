"use client";

import {
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  MailWarning,
  MonitorSmartphone,
  Newspaper,
  Play,
  RotateCcw,
  ShieldQuestion,
} from "lucide-react";
import { useState, type ReactNode } from "react";

type CheckStatus = "idle" | "checking" | "success" | "partial" | "wrong";

interface ActivityOption {
  id: string;
  label: string;
  detail?: string;
}

interface Activity {
  id: string;
  level: string;
  title: string;
  description: string;
  task: string;
  selection: "single" | "multi";
  options: ActivityOption[];
  correctIds: string[];
  scenario: ReactNode;
  feedback: { success: string; partial: string; wrong: string };
}

const activities: Activity[] = [
  {
    id: "phishing",
    level: "Foundation",
    title: "Spot the phishing clues",
    description: "Identify every red flag in a suspicious email.",
    task: "Select ALL the details that make this message suspicious.",
    selection: "multi",
    correctIds: ["domain", "urgency", "password", "link"],
    options: [
      { id: "domain", label: "Sender uses “it-era-alerts.com”, not the school domain" },
      { id: "greeting", label: "The email includes the student's name" },
      { id: "urgency", label: "It threatens account suspension within 24 hours" },
      { id: "password", label: "It asks you to reply with your password" },
      { id: "link", label: "The verify button points to an unrecognized link" },
      { id: "signature", label: "It is signed “IT Support Team”" },
    ],
    scenario: (
      <div className="scenario-card-dark p-3">
        <div className="d-flex align-items-center gap-2 pb-2 mb-2 border-bottom playground-divide">
          <MailWarning size={15} className="text-warning" />
          <div>
            <p className="fw-bold mb-0" style={{ fontSize: "0.75rem" }}>
              IT Era Alerts &lt;support@it-era-alerts.com&gt;
            </p>
            <p className="mb-0" style={{ fontSize: "0.625rem", color: "#64748b" }}>
              To: mika.santos@school.edu.ph
            </p>
          </div>
        </div>
        <p className="fw-bold mb-1" style={{ fontSize: "0.8125rem" }}>
          URGENT: Verify your account now
        </p>
        <p className="mb-0" style={{ fontSize: "0.75rem", lineHeight: 1.7, color: "#94a3b8" }}>
          Hi Mika, your portal account will be suspended within 24 hours. Reply with your
          username and password, or click “Verify Now” to keep your access. — IT Support Team
        </p>
      </div>
    ),
    feedback: {
      success:
        "All four red flags found. Look-alike domains, urgency tactics, password requests, and suspicious links are classic phishing signals. Report and delete — never reply.",
      partial:
        "You found some red flags, but not all of them. Four details in this message are suspicious — a real name or a generic signature does not make an email safe.",
      wrong:
        "None of the selected details are red flags. Look again at the sender's domain, the deadline pressure, what the email asks for, and where the button leads.",
    },
  },
  {
    id: "privacy",
    level: "Foundation",
    title: "Choose privacy settings",
    description: "Decide which permissions a new app really needs.",
    task: "Select ONLY the permissions this app genuinely needs to work.",
    selection: "multi",
    correctIds: ["photos"],
    options: [
      { id: "photos", label: "Photo library access", detail: "Needed to let you pick a picture to edit" },
      { id: "contacts", label: "Contacts access", detail: "Wants to read your entire address book" },
      { id: "location", label: "Precise location", detail: "Requests GPS tracking at all times" },
      { id: "mic", label: "Microphone access", detail: "Asks to listen even when not recording" },
      { id: "tracking", label: "Ad tracking across other apps", detail: "Shares your activity with advertisers" },
    ],
    scenario: (
      <div className="scenario-card-dark p-3">
        <div className="d-flex align-items-center gap-2 pb-2 mb-2 border-bottom playground-divide">
          <MonitorSmartphone size={15} style={{ color: "#fb923c" }} />
          <p className="fw-bold mb-0" style={{ fontSize: "0.75rem" }}>
            New app: “PhotoPop Editor”
          </p>
        </div>
        <p className="mb-0" style={{ fontSize: "0.75rem", lineHeight: 1.7, color: "#94a3b8" }}>
          A free photo-editing app you just installed to add filters to your pictures. During
          setup it asks for the permissions below. Which does it actually need to edit your
          photos?
        </p>
      </div>
    ),
    feedback: {
      success:
        "Correct — only photo library access is needed. Contacts, location, microphone, and ad tracking have nothing to do with editing pictures. Granting less protects your data.",
      partial:
        "Close, but you granted more than the app needs. A photo editor only requires access to your photo library — everything else is extra data collection.",
      wrong:
        "That leaves out what the app needs or grants too much. The only permission a photo editor truly requires is access to your photo library.",
    },
  },
  {
    id: "source",
    level: "Intermediate",
    title: "Evaluate this source",
    description: "Judge whether a viral claim is trustworthy.",
    task: "Choose the best verdict for this online source.",
    selection: "single",
    correctIds: ["verify"],
    options: [
      { id: "reliable", label: "Reliable — thousands of shares prove it is true" },
      { id: "verify", label: "Verify first — check credible sources before trusting it" },
      { id: "unreliable", label: "Unreliable — all social media posts are fake" },
      { id: "ignore", label: "Ignore it — only books count as real sources" },
    ],
    scenario: (
      <div className="scenario-card-dark p-3">
        <div className="d-flex align-items-center gap-2 pb-2 mb-2 border-bottom playground-divide">
          <Newspaper size={15} style={{ color: "#fb923c" }} />
          <p className="fw-bold mb-0" style={{ fontSize: "0.75rem" }}>
            Viral post · 42K shares
          </p>
        </div>
        <p className="mb-2" style={{ fontSize: "0.75rem", lineHeight: 1.7, color: "#94a3b8" }}>
          “BREAKING: A new study proves that using AI tools makes students fail their exams.
          Share before it gets deleted!” — posted by @TechTruthsDaily, an account with no
          listed sources or authors.
        </p>
        <p className="mb-0" style={{ fontSize: "0.6875rem", color: "#64748b" }}>
          The post links to a blog, not the study it mentions.
        </p>
      </div>
    ),
    feedback: {
      success:
        "Right call. High share counts prove nothing, the account lists no sources, and the claim is not linked to the actual study. Verify with credible outlets before believing or sharing it.",
      partial: "",
      wrong:
        "Popularity is not proof, but dismissing everything is wrong too. The best move is to verify the claim against credible, primary sources — the post itself never links to the study it cites.",
    },
  },
];

export function PracticePlayground() {
  const [activeId, setActiveId] = useState(activities[0].id);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [status, setStatus] = useState<CheckStatus>("idle");
  const active = activities.find((a) => a.id === activeId) ?? activities[0];

  const chooseActivity = (id: string) => {
    setActiveId(id);
    setSelected(new Set());
    setStatus("idle");
  };

  const toggleOption = (optionId: string) => {
    if (status === "checking") return;
    setStatus("idle");
    setSelected((prev) => {
      const next = new Set(prev);
      if (active.selection === "single") {
        return new Set([optionId]);
      }
      if (next.has(optionId)) next.delete(optionId);
      else next.add(optionId);
      return next;
    });
  };

  const checkAnswer = () => {
    setStatus("checking");
    window.setTimeout(() => {
      const correctPicked = active.correctIds.filter((id) => selected.has(id)).length;
      const wrongPicked = [...selected].filter((id) => !active.correctIds.includes(id)).length;

      if (correctPicked === active.correctIds.length && wrongPicked === 0) {
        setStatus("success");
      } else if (correctPicked > 0 && active.selection === "multi") {
        setStatus("partial");
      } else {
        setStatus("wrong");
      }
    }, 450);
  };

  const tryAgain = () => {
    setSelected(new Set());
    setStatus("idle");
  };

  const feedbackText =
    status === "success"
      ? active.feedback.success
      : status === "partial"
        ? active.feedback.partial
        : status === "wrong"
          ? active.feedback.wrong
          : null;

  return (
    <section id="playground" className="playground-section py-5" style={{ scrollMarginTop: "5rem", paddingTop: "5rem", paddingBottom: "6rem" }}>
      <div className="playground-glow" aria-hidden="true" />

      <div className="container position-relative px-3 px-lg-4">
        <div style={{ maxWidth: "42rem" }}>
          <h2 className="section-title display-6 mb-0" style={{ color: "#f8fafc" }}>
            Practice thinking like a digital citizen.
          </h2>
          <p className="mt-4 mb-0" style={{ lineHeight: 1.8, color: "#94a3b8" }}>
            Pick an activity, study the scenario, and make your call. These exercises run
            entirely in your browser — no account needed.
          </p>
        </div>

        <div className="playground-shell row g-0 mt-5">
          {/* Challenge selector */}
          <aside className="col-lg-3 p-3 border-bottom border-lg-0 border-lg-end playground-divide">
            <div className="d-flex align-items-center gap-2 px-2 py-2">
              <ShieldQuestion size={16} style={{ color: "#fb923c" }} />
              <p className="text-uppercase fw-bold mb-0" style={{ fontSize: "0.6875rem", letterSpacing: "0.14em", color: "#94a3b8" }}>
                Activities
              </p>
            </div>
            <div className="row g-2 mt-1 row-cols-1 row-cols-sm-3 row-cols-lg-1">
              {activities.map((activity, index) => (
                <div key={activity.id} className="col">
                  <button
                    type="button"
                    onClick={() => chooseActivity(activity.id)}
                    aria-pressed={active.id === activity.id}
                    className={`challenge-btn portal-focus ${active.id === activity.id ? "active" : ""}`}
                  >
                    <span className="challenge-num">{index + 1}</span>
                    <span className="min-w-0">
                      <span className="d-block text-uppercase fw-bold" style={{ fontSize: "0.625rem", letterSpacing: "0.08em", opacity: 0.65 }}>
                        {activity.level}
                      </span>
                      <span className="d-block fw-bold mt-1" style={{ fontSize: "0.8125rem" }}>
                        {activity.title}
                      </span>
                    </span>
                    <ChevronRight size={16} className="ms-auto mt-1 flex-shrink-0 opacity-50" />
                  </button>
                </div>
              ))}
            </div>
          </aside>

          {/* Working area */}
          <div className="col-lg-5 border-bottom border-lg-0 border-lg-end playground-divide">
            <div className="d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 px-4 py-3 border-bottom playground-divide">
              <div>
                <p className="fw-bold mb-1" style={{ fontSize: "0.875rem" }}>{active.title}</p>
                <p className="mb-0" style={{ fontSize: "0.75rem", color: "#94a3b8" }}>{active.description}</p>
              </div>
              <div className="d-flex gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={tryAgain}
                  className="btn btn-sm fw-bold d-inline-flex align-items-center gap-1"
                  style={{ border: "1px solid rgba(255,255,255,.1)", color: "#cbd5e1", borderRadius: ".5rem" }}
                >
                  <RotateCcw size={13} /> Try Again
                </button>
                <button
                  type="button"
                  onClick={checkAnswer}
                  disabled={selected.size === 0 || status === "checking"}
                  className="btn btn-sm fw-bold d-inline-flex align-items-center gap-1 text-white"
                  style={{ background: "#f97316", borderRadius: ".5rem" }}
                >
                  <Play size={12} fill="currentColor" />
                  {status === "checking" ? "Checking..." : "Check Answer"}
                </button>
              </div>
            </div>

            <div className="p-4">
              {active.scenario}
              <p className="fw-bold mt-4 mb-3" style={{ fontSize: "0.8125rem" }}>{active.task}</p>
              <div className="d-grid gap-2">
                {active.options.map((option) => {
                  const isSelected = selected.has(option.id);
                  const isCorrect = active.correctIds.includes(option.id);
                  const showResult = status === "success" || status === "partial" || status === "wrong";
                  const cls = showResult
                    ? isCorrect
                      ? "correct"
                      : isSelected
                        ? "wrong"
                        : ""
                    : isSelected
                      ? "selected"
                      : "";
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => toggleOption(option.id)}
                      aria-pressed={isSelected}
                      className={`option-btn portal-focus ${cls}`}
                    >
                      <span className="option-check">{isSelected && "✓"}</span>
                      <span>
                        <span className="d-block">{option.label}</span>
                        {option.detail && (
                          <span className="d-block mt-1" style={{ fontSize: "0.6875rem", opacity: 0.6 }}>
                            {option.detail}
                          </span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Results panel */}
          <div className="col-lg-4" style={{ background: "rgba(0,0,0,.2)" }}>
            <div className="d-flex align-items-center justify-content-between px-4 border-bottom playground-divide" style={{ height: "2.5rem" }}>
              <span className="d-flex align-items-center gap-2 fw-bold" style={{ fontSize: "0.75rem", color: "#94a3b8" }}>
                <ClipboardCheck size={14} /> Feedback
              </span>
              {(status === "success" || status === "partial" || status === "wrong") && (
                <span
                  className="d-flex align-items-center gap-1 fw-bold"
                  style={{ fontSize: "0.75rem", color: status === "success" ? "#fb923c" : status === "partial" ? "#fbbf24" : "#f87171" }}
                >
                  <CheckCircle2 size={13} />
                  {status === "success" ? "Correct" : status === "partial" ? "Almost there" : "Try again"}
                </span>
              )}
            </div>
            <div className="p-4">
              {status === "idle" && (
                <div className="feedback-panel feedback-idle text-center py-5">
                  <ShieldQuestion size={22} className="mb-2" />
                  <p className="fw-bold mb-1" style={{ color: "#94a3b8", fontSize: "0.875rem" }}>
                    Make your selection
                  </p>
                  <p className="mb-0" style={{ fontSize: "0.75rem" }}>
                    Choose your answer, then press Check Answer to see feedback.
                  </p>
                </div>
              )}
              {status === "checking" && (
                <div className="d-flex align-items-center justify-content-center gap-2 py-5">
                  <span className="rounded-pill" style={{ width: 8, height: 8, background: "#fb923c", animation: "shimmer 1s infinite" }} />
                  <span className="fw-bold" style={{ fontSize: "0.8125rem", color: "#fb923c" }}>
                    Reviewing your answer...
                  </span>
                </div>
              )}
              {feedbackText && (
                <div
                  className={`feedback-panel ${
                    status === "success" ? "feedback-success" : status === "partial" ? "feedback-partial" : "feedback-error"
                  }`}
                  role="status"
                >
                  <p className="fw-bold mb-2">
                    {status === "success"
                      ? "Well done — that's the right call."
                      : status === "partial"
                        ? "Partially correct — review the details."
                        : "Not quite — look at the scenario again."}
                  </p>
                  <p className="mb-0">{feedbackText}</p>
                </div>
              )}
              {(status === "success" || status === "partial" || status === "wrong") && (
                <button
                  type="button"
                  onClick={tryAgain}
                  className="btn btn-sm fw-bold d-inline-flex align-items-center gap-1 mt-3"
                  style={{ border: "1px solid rgba(255,255,255,.15)", color: "#cbd5e1", borderRadius: ".5rem" }}
                >
                  <RotateCcw size={13} /> Try this activity again
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
