import type { Metadata } from "next";
import {
  ArrowUpRight,
  BookOpenCheck,
  CalendarCheck2,
  CalendarDays,
  ClipboardList,
  Clock,
  FileText,
  GraduationCap,
  Hash,
  Inbox,
  Mail,
  ScrollText,
  Sparkles,
  Users,
} from "lucide-react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";
import { studentSessionCookieName, verifyStudentSessionValue } from "@/lib/student-session";
import { InquiryModal } from "@/components/student/inquiry-modal";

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

interface InquiryRow {
  id: number;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

interface AttendanceRow {
  id: number;
  attendance_date: string;
  attendance_time: string;
  status: string;
  remarks: string | null;
}

const attendanceStyles: Record<string, { background: string; color: string; border: string }> = {
  present: { background: "#ecfdf5", color: "#047857", border: "#a7f3d0" },
  late: { background: "#fffbeb", color: "#b45309", border: "#fde68a" },
  absent: { background: "#fef2f2", color: "#b91c1c", border: "#fecaca" },
  excused: { background: "#eff6ff", color: "#1d4ed8", border: "#bfdbfe" },
};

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

const formatTime = (value: string | null) =>
  value
    ? new Date(`2000-01-01T${value}`).toLocaleTimeString("en-PH", {
        hour: "numeric",
        minute: "2-digit",
      })
    : "—";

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
  let inquiries: InquiryRow[] = [];
  let attendance: AttendanceRow[] = [];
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

    if (student?.email) {
      const { data: inquiryRows } = await supabase
        .from("inquiries")
        .select("id, subject, message, is_read, created_at")
        .ilike("email", student.email)
        .order("created_at", { ascending: false })
        .limit(20);
      inquiries = (inquiryRows as InquiryRow[] | null) ?? [];
    }

    const { data: attendanceRows } = await supabase
      .from("attendance")
      .select("id, attendance_date, attendance_time, status, remarks")
      .eq("student_id", session.id)
      .order("attendance_date", { ascending: false })
      .order("attendance_time", { ascending: false });
    attendance = (attendanceRows as AttendanceRow[] | null) ?? [];
  }

  const name = student?.full_name ?? session.name;
  const studentNumber = student?.student_number ?? session.studentNumber;
  const courseSection = student?.course_section ?? session.courseSection;
  const firstName = name.split(" ").filter(Boolean)[0] ?? "there";

  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  const today = new Date().toLocaleDateString("en-PH", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const details = [
    { icon: Hash, label: "Student ID", value: studentNumber || "—" },
    { icon: Users, label: "Course & Section", value: courseSection || "—" },
    { icon: Mail, label: "Email", value: student?.email ?? "—" },
    { icon: CalendarDays, label: "Member since", value: formatDate(student?.created_at ?? null) },
    { icon: Clock, label: "Last login", value: formatDateTime(student?.last_login ?? null) },
  ];

  const attendanceTotals: Record<string, number> = { present: 0, late: 0, absent: 0, excused: 0 };
  for (const record of attendance) {
    if (record.status in attendanceTotals) {
      attendanceTotals[record.status] += 1;
    }
  }
  const attendanceRate = attendance.length
    ? Math.round(((attendanceTotals.present + attendanceTotals.late) / attendance.length) * 100)
    : null;
  const attendanceStats = ["present", "late", "absent", "excused"].map((status) => ({
    status,
    count: attendanceTotals[status],
    ...attendanceStyles[status],
  }));

  const quickLinks = [
    { href: "/student-dashboard/course-outline", icon: ScrollText, label: "Course Outline", hint: "Syllabus & schedule" },
    { href: "/student-dashboard/chapters", icon: BookOpenCheck, label: "Chapters", hint: "Readings & activities" },
    { href: "/student-dashboard/quizzes", icon: ClipboardList, label: "Quizzes", hint: "Check your knowledge" },
    { href: "/student-dashboard/activities", icon: Sparkles, label: "Activities", hint: "Hands-on tasks" },
    { href: "/student-dashboard/records", icon: FileText, label: "Records", hint: "Essay & quiz results" },
  ];

  return (
    <main className="container px-3 px-lg-4 py-5" style={{ maxWidth: "1100px" }}>
      {/* Welcome banner */}
      <div className="portal-card position-relative overflow-hidden p-4 p-lg-5 mb-4">
        <div
          aria-hidden="true"
          className="position-absolute rounded-circle"
          style={{
            top: "-9rem",
            right: "-7rem",
            width: "22rem",
            height: "22rem",
            background: "radial-gradient(circle, rgba(249,115,22,.16), transparent 65%)",
            pointerEvents: "none",
          }}
        />
        <div
          aria-hidden="true"
          className="position-absolute rounded-circle"
          style={{
            bottom: "-10rem",
            left: "30%",
            width: "18rem",
            height: "18rem",
            background: "radial-gradient(circle, rgba(245,158,11,.1), transparent 65%)",
            pointerEvents: "none",
          }}
        />
        <div className="position-relative d-flex flex-column flex-md-row align-items-md-center gap-4">
          <span
            className="d-grid rounded-4 fw-bold flex-shrink-0 mx-auto mx-md-0"
            style={{
              width: "5rem",
              height: "5rem",
              placeItems: "center",
              background: "linear-gradient(135deg, #f97316, #c2410c)",
              color: "#fff",
              fontSize: "1.5rem",
              letterSpacing: "0.02em",
              boxShadow: "0 12px 28px rgba(234, 88, 12, 0.28)",
            }}
          >
            {initials || <GraduationCap size={28} />}
          </span>
          <div className="text-center text-md-start flex-grow-1">
            <p className="section-label mb-2 justify-content-center justify-content-md-start">
              Student portal
            </p>
            <h1 className="section-title fs-2 mb-1">Welcome back, {firstName}</h1>
            <p className="text-portal-soft small mb-0">
              {today}
              {courseSection ? ` · ${courseSection}` : ""}
            </p>
          </div>
          <span
            className="d-inline-flex align-items-center gap-2 rounded-pill px-3 py-1 fw-bold flex-shrink-0 mx-auto mx-md-0"
            style={{
              fontSize: "0.6875rem",
              background:
                student?.is_active === false ? "rgba(220,38,38,.1)" : "rgba(34,197,94,.12)",
              color: student?.is_active === false ? "#dc2626" : "#16a34a",
              border: `1px solid ${
                student?.is_active === false ? "rgba(220,38,38,.25)" : "rgba(34,197,94,.3)"
              }`,
            }}
          >
            <span
              className="rounded-circle"
              style={{
                width: "0.375rem",
                height: "0.375rem",
                background: student?.is_active === false ? "#dc2626" : "#16a34a",
              }}
            />
            {student?.is_active === false ? "Account inactive" : "Account active"}
          </span>
        </div>
      </div>

      {/* Quick access + account details */}
      <div className="row g-4 mb-4">
        <div className="col-lg-8">
          <p className="section-label mb-3">Quick access</p>
          <div className="row g-3">
            {quickLinks.map((link) => {
              const Icon = link.icon;
              return (
                <div key={link.href} className="col-12 col-sm-6">
                  <Link
                    href={link.href}
                    className="portal-card portal-card-hover d-flex align-items-center gap-3 p-3 h-100"
                  >
                    <span
                      className="icon-tile flex-shrink-0"
                      style={{ width: "2.75rem", height: "2.75rem" }}
                    >
                      <Icon size={18} />
                    </span>
                    <div className="flex-grow-1 min-w-0">
                      <p className="fw-bold text-portal mb-0" style={{ fontSize: "0.875rem" }}>
                        {link.label}
                      </p>
                      <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
                        {link.hint}
                      </p>
                    </div>
                    <ArrowUpRight size={15} className="text-portal-faint flex-shrink-0" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="portal-card p-4 h-100">
            <h2 className="fw-bold text-portal mb-3" style={{ fontSize: "0.875rem" }}>
              Account details
            </h2>
            <div className="d-grid gap-3">
              {details.map((detail) => {
                const Icon = detail.icon;
                return (
                  <div key={detail.label} className="d-flex align-items-center gap-3">
                    <span
                      className="icon-tile flex-shrink-0"
                      style={{ width: "2.25rem", height: "2.25rem" }}
                    >
                      <Icon size={14} />
                    </span>
                    <div className="flex-grow-1" style={{ minWidth: 0 }}>
                      <p
                        className="text-portal-faint mb-0"
                        style={{
                          fontSize: "0.625rem",
                          textTransform: "uppercase",
                          letterSpacing: "0.08em",
                        }}
                      >
                        {detail.label}
                      </p>
                      <p
                        className="fw-semibold text-portal small mb-0 text-truncate"
                        title={detail.value}
                      >
                        {detail.value}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            <hr className="portal-border my-4" />
            <Link
              href="/student-dashboard/profile"
              className="d-inline-flex align-items-center gap-1 fw-semibold text-accent text-decoration-none"
              style={{ fontSize: "0.8125rem" }}
            >
              Manage profile
              <ArrowUpRight size={13} />
            </Link>
          </div>
        </div>
      </div>

      {/* Inquiries */}
      <div className="portal-card p-4 p-lg-5 mb-4">
        <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
          <span className="icon-tile" style={{ width: "2.25rem", height: "2.25rem" }}>
            <Inbox size={15} />
          </span>
          <div className="flex-grow-1">
            <h2 className="fw-bold text-portal mb-0" style={{ fontSize: "0.9375rem" }}>
              Your inquiries
            </h2>
            <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
              Messages you&apos;ve sent through the contact form
            </p>
          </div>
          {inquiries.length > 0 && (
            <span
              className="rounded-pill px-2 py-1 fw-bold"
              style={{
                fontSize: "0.6875rem",
                background: "var(--portal-primary-soft)",
                color: "var(--portal-primary-dark)",
                border: "1px solid var(--portal-primary-soft-border)",
              }}
            >
              {inquiries.length}
            </span>
          )}
          <InquiryModal name={name} email={student?.email ?? ""} />
        </div>

        {inquiries.length === 0 ? (
          <div
            className="d-flex flex-column align-items-center text-center rounded-3 py-5"
            style={{ border: "1px dashed var(--portal-border)" }}
          >
            <span className="icon-tile mb-3" style={{ width: "2.75rem", height: "2.75rem" }}>
              <Inbox size={20} />
            </span>
            <p className="fw-semibold text-portal small mb-1">No inquiries yet</p>
            <p className="text-portal-faint mb-0" style={{ fontSize: "0.75rem" }}>
              Messages you send through the contact form will appear here.
            </p>
          </div>
        ) : (
          <div className="d-grid gap-2">
            {inquiries.map((inquiry) => (
              <div key={inquiry.id} className="portal-muted rounded-3 p-3">
                <div className="d-flex align-items-start justify-content-between gap-3">
                  <p className="fw-semibold text-portal small mb-0">{inquiry.subject}</p>
                  <span
                    className="d-inline-block rounded-pill px-2 fw-bold flex-shrink-0"
                    style={{
                      fontSize: "0.625rem",
                      background: inquiry.is_read
                        ? "rgba(34,197,94,.12)"
                        : "var(--portal-primary-soft)",
                      color: inquiry.is_read ? "#16a34a" : "var(--portal-primary-dark)",
                      border: `1px solid ${
                        inquiry.is_read ? "rgba(34,197,94,.3)" : "var(--portal-primary-soft-border)"
                      }`,
                    }}
                  >
                    {inquiry.is_read ? "Seen by admin" : "Sent"}
                  </span>
                </div>
                <p
                  className="text-portal-soft small mb-1 mt-1"
                  style={{
                    lineHeight: 1.6,
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {inquiry.message}
                </p>
                <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
                  {formatDateTime(inquiry.created_at)}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
      {/* Attendance summary */}
      <div className="portal-card p-4 p-lg-5 mb-4">
        <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
          <span className="icon-tile" style={{ width: "2.25rem", height: "2.25rem" }}>
            <CalendarCheck2 size={15} />
          </span>
          <div className="flex-grow-1">
            <h2 className="fw-bold text-portal mb-0" style={{ fontSize: "0.9375rem" }}>
              My attendance
            </h2>
            <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
              {attendance.length} session{attendance.length === 1 ? "" : "s"} recorded
            </p>
          </div>
          {attendanceRate !== null && (
            <span
              className="rounded-pill px-3 py-1 fw-bold"
              style={{
                fontSize: "0.75rem",
                background: "var(--portal-primary-soft)",
                color: "var(--portal-primary-dark)",
                border: "1px solid var(--portal-primary-soft-border)",
              }}
            >
              {attendanceRate}% attendance rate
            </span>
          )}
        </div>

        {attendance.length === 0 ? (
          <div
            className="d-flex flex-column align-items-center text-center rounded-3 py-5"
            style={{ border: "1px dashed var(--portal-border)" }}
          >
            <span className="icon-tile mb-3" style={{ width: "2.75rem", height: "2.75rem" }}>
              <CalendarCheck2 size={20} />
            </span>
            <p className="fw-semibold text-portal small mb-1">No attendance yet</p>
            <p className="text-portal-faint mb-0" style={{ fontSize: "0.75rem" }}>
              Your attendance records will appear here once logged by your instructor.
            </p>
          </div>
        ) : (
          <>
            <div className="row g-2 mb-4">
              {attendanceStats.map((stat) => (
                <div key={stat.status} className="col-6 col-md">
                  <div
                    className="rounded-3 p-3 text-center h-100"
                    style={{ background: stat.background, border: `1px solid ${stat.border}` }}
                  >
                    <p className="fw-bold mb-0" style={{ fontSize: "1.375rem", color: stat.color }}>
                      {stat.count}
                    </p>
                    <p
                      className="mb-0 fw-semibold text-capitalize"
                      style={{ fontSize: "0.625rem", letterSpacing: "0.08em", color: stat.color }}
                    >
                      {stat.status}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ maxHeight: "18rem", overflowY: "auto" }}>
              <div className="d-grid">
                {attendance.map((record) => (
                  <div
                    key={record.id}
                    className="d-flex align-items-center gap-3 py-2"
                    style={{ borderBottom: "1px solid var(--portal-border)" }}
                  >
                    <div className="flex-grow-1" style={{ minWidth: 0 }}>
                      <p className="fw-semibold text-portal small mb-0">
                        {formatDate(record.attendance_date)}
                      </p>
                      <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
                        {formatTime(record.attendance_time)}
                        {record.remarks && record.remarks !== "Not Applicable"
                          ? ` · ${record.remarks}`
                          : ""}
                      </p>
                    </div>
                    <span
                      className="rounded-pill px-2 py-1 fw-semibold text-capitalize flex-shrink-0"
                      style={{
                        fontSize: "0.625rem",
                        background: attendanceStyles[record.status]?.background ?? "var(--portal-muted)",
                        color: attendanceStyles[record.status]?.color ?? "var(--portal-text-soft)",
                        border: `1px solid ${attendanceStyles[record.status]?.border ?? "var(--portal-border)"}`,
                      }}
                    >
                      {record.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
