import type { Metadata } from "next";
import { Puzzle } from "lucide-react";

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
      <div className="portal-card mt-4 p-5 text-center">
        <span className="icon-tile mx-auto" style={{ width: "3rem", height: "3rem" }}>
          <Puzzle size={22} />
        </span>
        <p className="text-portal-soft small mt-3 mb-0">
          Your activities will appear here once your instructor publishes them.
        </p>
      </div>
    </main>
  );
}
