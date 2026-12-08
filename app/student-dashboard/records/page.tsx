import type { Metadata } from "next";
import { RecordsView } from "@/components/student/records-view";

export const metadata: Metadata = {
  title: "Records",
};

export default function StudentRecordsPage() {
  return (
    <main className="container px-3 px-lg-4 py-5">
      <h1 className="fs-4 fw-bold text-portal mb-1">Records</h1>
      <p className="text-portal-soft small mb-0">
        Review your essay scores and quiz results.
      </p>
      <div className="mt-4">
        <RecordsView />
      </div>
    </main>
  );
}
