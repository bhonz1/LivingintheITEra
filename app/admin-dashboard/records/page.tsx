import type { Metadata } from "next";
import { ActivityRecordsManager } from "@/components/admin/activity-records-manager";
import { RecordsManager } from "@/components/admin/records-manager";

export const metadata: Metadata = {
  title: "Records",
};

export default function AdminRecordsPage() {
  return (
    <main className="container px-3 px-lg-4 py-5">
      <h1 className="fs-4 fw-bold text-portal mb-1">Records</h1>
      <p className="text-portal-soft small mb-0">
        Student chapter progress, essay answers, activity submissions, and scores for the course.
      </p>
      <div className="mt-4 d-grid gap-4">
        <RecordsManager />
        <ActivityRecordsManager />
      </div>
    </main>
  );
}
