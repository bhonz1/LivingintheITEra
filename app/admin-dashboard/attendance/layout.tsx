import { AttendanceNav } from "@/components/admin/attendance-nav";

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

      <div className="row g-4 align-items-start">
        <div className="col-lg-3">
          <aside className="sticky-sidebar portal-card p-3">
            <AttendanceNav />
          </aside>
        </div>
        <div className="col-lg-9">{children}</div>
      </div>
    </main>
  );
}
