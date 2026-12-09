import type { Metadata } from "next";
import { ArrowUpRight, ClipboardList, PenLine } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Activities",
};

const sections = [
  {
    href: "/admin-dashboard/activities/quizzes",
    icon: ClipboardList,
    title: "Quizzes",
    description:
      "Chapter quizzes and knowledge checks. Build question sets, assign them to sections, and review student scores and answers.",
    items: ["Chapter knowledge checks", "Question banks", "Score review"],
  },
  {
    href: "/admin-dashboard/activities/seatwork",
    icon: PenLine,
    title: "Activities",
    description:
      "Seatwork, exercises, and performance tasks from each chapter's lesson proper — like the group setups and file-management tasks.",
    items: ["Seatwork & exercises", "Performance tasks", "Submissions & grading"],
  },
];

export default function AdminActivitiesPage() {
  return (
    <div className="d-grid gap-4">
      <div className="portal-card p-4">
        <h2 className="fw-bold text-portal mb-1" style={{ fontSize: "0.9375rem" }}>
          Overview
        </h2>
        <p className="text-portal-soft small mb-0" style={{ lineHeight: 1.7 }}>
          Everything students work on outside the readings lives here. Quizzes check
          understanding chapter by chapter, while Activities cover the hands-on
          performance tasks described in the lesson proper.
        </p>
      </div>

      <div className="row g-3">
        {sections.map((section) => {
          const Icon = section.icon;
          return (
            <div key={section.href} className="col-md-6">
              <Link
                href={section.href}
                className="portal-card portal-card-hover d-flex flex-column gap-3 p-4 h-100"
              >
                <div className="d-flex align-items-center gap-3">
                  <span className="icon-tile" style={{ width: "2.75rem", height: "2.75rem" }}>
                    <Icon size={18} />
                  </span>
                  <div className="flex-grow-1">
                    <h3 className="fw-bold text-portal mb-0" style={{ fontSize: "0.9375rem" }}>
                      {section.title}
                    </h3>
                  </div>
                  <ArrowUpRight size={15} className="text-portal-faint flex-shrink-0" />
                </div>
                <p className="text-portal-soft small mb-0" style={{ lineHeight: 1.6 }}>
                  {section.description}
                </p>
                <ul className="d-grid gap-1 mb-0" style={{ listStyle: "none", paddingLeft: 0 }}>
                  {section.items.map((item) => (
                    <li
                      key={item}
                      className="d-flex align-items-center gap-2 text-portal-faint"
                      style={{ fontSize: "0.6875rem" }}
                    >
                      <span
                        className="rounded-circle flex-shrink-0"
                        style={{ width: "0.3rem", height: "0.3rem", background: "var(--portal-primary)" }}
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
