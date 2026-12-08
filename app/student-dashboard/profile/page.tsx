import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import { CalendarDays, Clock3, GraduationCap } from "lucide-react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { StudentProfileForm } from "@/components/student/profile-form";
import { studentSessionCookieName, verifyStudentSessionValue } from "@/lib/student-session";

export const metadata: Metadata = {
  title: "Edit Profile",
};

const formatDate = (value: string | null) =>
  value
    ? new Date(value).toLocaleDateString("en-PH", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "Never";

export default async function StudentProfilePage() {
  const cookieStore = await cookies();
  const student = verifyStudentSessionValue(cookieStore.get(studentSessionCookieName)?.value);

  if (!student) {
    redirect("/login/student");
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  let email = "";
  let courseSection = student.courseSection;
  let isActive = true;
  let lastLogin: string | null = null;
  let createdAt: string | null = null;

  if (supabaseUrl && secretKey) {
    const supabase = createClient(supabaseUrl, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data } = await supabase
      .from("students")
      .select("email, course_section, is_active, last_login, created_at")
      .eq("id", student.id)
      .maybeSingle();
    email = data?.email ?? "";
    courseSection = data?.course_section ?? courseSection;
    isActive = data?.is_active ?? true;
    lastLogin = data?.last_login ?? null;
    createdAt = data?.created_at ?? null;
  }

  const initials = student.name
    .split(/[\s._-]+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <main className="container px-3 px-lg-4 py-5">
      <div className="mb-4">
        <h1 className="fs-4 fw-bold text-portal mb-1">Profile settings</h1>
        <p className="text-portal-soft small mb-0">
          Manage your student account details and security.
        </p>
      </div>

      <div className="row g-4">
        {/* Profile summary */}
        <div className="col-lg-4">
          <div className="portal-card overflow-hidden h-100">
            <div
              className="p-4 text-center"
              style={{ background: "linear-gradient(150deg, #c2410c, #ea580c 55%, #f97316)" }}
            >
              <span
                className="d-inline-grid rounded-circle text-white fw-bold"
                style={{
                  placeItems: "center",
                  width: "4.5rem",
                  height: "4.5rem",
                  fontSize: "1.5rem",
                  background: "rgba(255,255,255,.18)",
                  border: "2px solid rgba(255,255,255,.35)",
                }}
              >
                {initials}
              </span>
              <p className="text-white fw-bold fs-6 mt-3 mb-1">{student.name}</p>
              <span
                className="rounded-pill px-3 py-1 fw-bold d-inline-flex align-items-center gap-1"
                style={{ fontSize: "0.6875rem", background: "rgba(255,255,255,.18)", color: "#fff" }}
              >
                <GraduationCap size={12} /> Student
              </span>
            </div>
            <div className="p-4">
              <div className="d-flex align-items-center gap-3 py-2">
                <Clock3 size={15} className="text-portal-faint flex-shrink-0" />
                <div>
                  <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>Last sign-in</p>
                  <p className="text-portal fw-semibold mb-0" style={{ fontSize: "0.8125rem" }}>
                    {formatDate(lastLogin)}
                  </p>
                </div>
              </div>
              <div className="d-flex align-items-center gap-3 py-2 border-top portal-border">
                <CalendarDays size={15} className="text-portal-faint flex-shrink-0" />
                <div>
                  <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>Member since</p>
                  <p className="text-portal fw-semibold mb-0" style={{ fontSize: "0.8125rem" }}>
                    {formatDate(createdAt)}
                  </p>
                </div>
              </div>
              <div className="d-flex align-items-center gap-3 py-2 border-top portal-border">
                <span
                  className="rounded-circle flex-shrink-0"
                  style={{
                    width: "0.625rem",
                    height: "0.625rem",
                    marginLeft: "0.25rem",
                    background: isActive ? "#16a34a" : "#dc2626",
                  }}
                />
                <div>
                  <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>Status</p>
                  <p className="text-portal fw-semibold mb-0" style={{ fontSize: "0.8125rem" }}>
                    {isActive ? "Active" : "Inactive"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Edit form */}
        <div className="col-lg-8">
          <div className="portal-card p-4 p-lg-5 h-100">
            <StudentProfileForm
              initialFullName={student.name}
              initialStudentNumber={student.studentNumber}
              initialCourseSection={courseSection}
              initialEmail={email}
            />
          </div>
        </div>
      </div>
    </main>
  );
}
