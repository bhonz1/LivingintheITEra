import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { StudentHeader } from "@/components/layout/student-header";
import { studentSessionCookieName, verifyStudentSessionValue } from "@/lib/student-session";

export default async function StudentDashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();

  let student = null;
  try {
    student = verifyStudentSessionValue(cookieStore.get(studentSessionCookieName)?.value);
  } catch {
    student = null;
  }

  if (!student) {
    redirect("/login/student");
  }

  return (
    <div className="portal-muted" style={{ minHeight: "100vh" }}>
      <StudentHeader name={student.name} studentNumber={student.studentNumber} />
      <div style={{ paddingTop: "74px" }}>{children}</div>
    </div>
  );
}
