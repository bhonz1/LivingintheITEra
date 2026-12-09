import { ActivitiesShell } from "@/components/admin/activities-shell";

export default function ActivitiesLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="container px-3 px-lg-4 py-5" style={{ maxWidth: "1240px" }}>
      <div className="mb-4">
        <h1 className="fs-4 fw-bold text-portal mb-1">Activities</h1>
        <p className="text-portal-soft small mb-0">
          Create and manage quizzes and class activities.
        </p>
      </div>

      <ActivitiesShell>{children}</ActivitiesShell>
    </main>
  );
}
