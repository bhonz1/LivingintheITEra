import type { Metadata } from "next";
import { ArrowUpRight, Briefcase, GraduationCap } from "lucide-react";
import Link from "next/link";
import { AccountsShell } from "@/components/admin/accounts-shell";

export const metadata: Metadata = {
  title: "Accounts",
};

const sections = [
  {
    href: "/admin-dashboard/students",
    icon: GraduationCap,
    title: "Students",
    description:
      "Registered student accounts — enrollment details, course & section assignment, activity status, and last login.",
    items: ["Student registration", "Section assignment", "Account status"],
  },
  {
    href: "/admin-dashboard/teachers",
    icon: Briefcase,
    title: "Teachers",
    description:
      "Instructor and admin accounts that can sign in to the admin dashboard and manage portal content.",
    items: ["Admin sign-in credentials", "Access control", "Account management"],
  },
];

export default function AdminAccountsPage() {
  return (
    <main className="container px-3 px-lg-4 py-5" style={{ maxWidth: "1240px" }}>
      <div className="mb-4">
        <h1 className="fs-4 fw-bold text-portal mb-1">Accounts</h1>
        <p className="text-portal-soft small mb-0">
          Manage the people who sign in to the portal.
        </p>
      </div>

      <AccountsShell>
        <div className="d-grid gap-4">
          <div className="portal-card p-4">
            <h2 className="fw-bold text-portal mb-1" style={{ fontSize: "0.9375rem" }}>
              Overview
            </h2>
            <p className="text-portal-soft small mb-0" style={{ lineHeight: 1.7 }}>
              Accounts covers everyone with portal access. Students sign in to the
              student dashboard for chapters, quizzes, and their records. Teachers
              sign in here to manage content, attendance, and student accounts.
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
      </AccountsShell>
    </main>
  );
}
