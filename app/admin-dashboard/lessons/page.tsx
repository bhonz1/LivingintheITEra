import type { Metadata } from "next";
import { LessonsPreview } from "@/components/admin/lessons-preview";

export const metadata: Metadata = {
  title: "Lessons",
};

export default function AdminLessonsPage() {
  return (
    <main className="container px-3 px-lg-4 py-5" style={{ maxWidth: "1240px" }}>
      <div className="mb-4">
        <p className="section-label mb-2">Course outline</p>
        <h1 className="fs-4 fw-bold text-portal mb-1">Lessons</h1>
        <p className="text-portal-soft small mb-0">
          Preview the chapters as they appear in the student dashboard.
        </p>
      </div>
      <LessonsPreview />
    </main>
  );
}
