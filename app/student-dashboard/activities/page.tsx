import type { Metadata } from "next";
import { ActivitiesView } from "@/components/student/activities-view";

export const metadata: Metadata = {
  title: "Activities",
};

export default function StudentActivitiesPage() {
  return (
    <main className="container px-3 px-lg-4 py-5">
      <h1 className="fs-4 fw-bold text-portal mb-1">Activities</h1>
      <p className="text-portal-soft small mb-0">
        Complete chapter activities and track your submissions.
      </p>
      <div className="mt-4">
        <ActivitiesView />
      </div>
    </main>
  );
}
