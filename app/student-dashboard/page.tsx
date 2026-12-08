import type { Metadata } from "next";
import {
  BookOpenCheck,
  ClipboardList,
  FileText,
  GraduationCap,
  Mail,
  UserRound,
} from "lucide-react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import { studentSessionCookieName, verifyStudentSessionValue } from "@/lib/student-session";

export const metadata: Metadata = {
  title: "Student Dashboard",
};

interface StudentRow {
  full_name: string;
  student_number: string;
  course_section: string | null;
  email: string;
  is_active: boolean;
  created_at: string;
  last_login: string | null;
}

const formatDate = (value: string | null) =>
  value
    ? new Date(value).toLocaleDateString("en-PH", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : "—";

const formatDateTime = (value: string | null) =>
  value
    ? new Date(value).toLocaleString("en-PH", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "Never";

export default async function StudentDashboardPage() {
  const cookieStore = await cookies();

  let session = null;
  try {
    session = verifyStudentSessionValue(cookieStore.get(studentSessionCookieName)?.value);
  } catch {
    session = null;
  }

  if (!session) {
    redirect("/login/student");
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  let student: StudentRow | null = null;
  if (supabaseUrl && secretKey) {
    const supabase = createClient(supabaseUrl, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data } = await supabase
      .from("students")
      .select("full_name, student_number, course_section, email, is_active, created_at, last_login")
      .eq("id", session.id)
      .maybeSingle();
    student = (data as StudentRow | null) ?? null;
  }

  const name = student?.full_name ?? session.name;
  const studentNumber = student?.student_number ?? session.studentNumber;
  const courseSection = student?.course_section ?? session.courseSection;

  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const details = [
    { label: "Student ID", value: studentNumber || "—" },
    { label: "Course & Section", value: courseSection || "—" },
    { label: "Email", value: student?.email ?? "—" },
    { label: "Member since", value: formatDate(student?.created_at ?? null) },
    { label: "Last login", value: formatDateTime(student?.last_login ?? null) },
  ];

  const quickLinks = [
    { href: "/student-dashboard/chapters", icon: BookOpenCheck, label: "Chapters", hint: "Readings & activities" },
    { href: "/student-dashboard/quizzes", icon: ClipboardList, label: "Quizzes", hint: "Check your knowledge" },
    { href: "/student-dashboard/records", icon: FileText, label: "Records", hint: "Essay & quiz results" },
    { href: "/student-dashboard/profile", icon: UserRound, label: "Profile", hint: "Edit account details" },
  ];

  return (
    <main className="container px-3 px-lg-4 py-5" style={{ maxWidth: "860px" }}>
      <div className="portal-card p-4 p-lg-5 mb-4">
        <div className="d-flex flex-column flex-sm-row align-items-sm-center gap-4">
          <span
            className="d-grid rounded-circle fw-bold flex-shrink-0 mx-auto mx-sm-0"
            style={{
              width: "5rem",
              height: "5rem",
              placeItems: "center",
              background: "var(--portal-primary)",
              color: "#fff",
              fontSize: "1.5rem",
              letterSpacing: "0.02em",
            }}
          >
            {initials || <GraduationCap size={26} />}
          </span>
          <div className="text-center text-sm-start flex-grow-1">
            <p className="section-label mb-1">Student profile</p>
            <h1 className="fs-3 fw-bold text-portal mb-1">{name}</h1>
            <p className="text-portal-soft small mb-2">
              {courseSection || "No section assigned"}
            </p>
            <span
              className="d-inline-block rounded-pill px-3 py-1 fw-bold"
              style={{
                fontSize: "0.6875rem",
                background: student?.is_active === false
                  ? "rgba(220,38,38,.1)"
                  : "rgba(34,197,94,.12)",
                color: student?.is_active === false ? "#dc2626" : "#16a34a",
                border: `1px solid ${student?.is_active === false ? "rgba(220,38,38,.25)" : "rgba(34,197,94,.3)"}`,
              }}
            >
              {student?.is_active === false ? "Account inactive" : "Account active"}
            </span>
          </div>
        </div>

        <hr className="portal-border my-4" />

        <div className="row g-3">
          {details.map((detail) => (
            <div key={detail.label} className="col-12 col-sm-6">
              <div className="portal-muted rounded-3 p-3 h-100">
                <p
                  className="text-portal-faint mb-1"
                  style={{ fontSize: "0.6875rem", textTransform: "uppercase", letterSpacing: "0.08em" }}
                >
                  {detail.label}
                </p>
                <p className="fw-semibold text-portal small mb-0" style={{ wordBreak: "break-word" }}>
                  {detail.label === "Email" ? (
                    <span className="d-inline-flex align-items-center gap-1">
                      <Mail size={12} className="text-portal-faint" />
                      {detail.value}
                    </span>
                  ) : (
                    detail.value
                  )}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="row g-3">
        {quickLinks.map((link) => {
          const Icon = link.icon;
          return (
            <div key={link.href} className="col-6 col-md-3">
              <Link
                href={link.href}
                className="portal-card portal-card-hover d-flex flex-column align-items-center text-center p-4 h-100 text-decoration-none"
              >
                <span className="icon-tile" style={{ width: "2.75rem", height: "2.75rem" }}>
                  <Icon size={20} />
                </span>
                <p className="fw-bold text-portal mb-0 mt-3" style={{ fontSize: "0.875rem" }}>
                  {link.label}
                </p>
                <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
                  {link.hint}
                </p>
              </Link>
            </div>
          );
        })}
      </div>
    </main>
  );
}
