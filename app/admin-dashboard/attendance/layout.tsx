import { AttendanceShell } from "@/components/admin/attendance-shell";

export default function AttendanceLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="container px-3 px-lg-4 py-5" style={{ maxWidth: "1240px" }}>
      <div className="mb-4">
        <h1 className="fs-4 fw-bold text-portal mb-1">Attendance</h1>
        <p className="text-portal-soft small mb-0">
          Record and review student attendance.
        </p>
      </div>

      <AttendanceShell>{children}</AttendanceShell>
    </main>
  );
}
