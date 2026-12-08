import type { Metadata } from "next";
import { ClipboardList } from "lucide-react";

export const metadata: Metadata = {
  title: "Quizzes",
};

export default function StudentQuizzesPage() {
  return (
    <main className="container px-3 px-lg-4 py-5">
      <h1 className="fs-4 fw-bold text-portal mb-1">Quizzes</h1>
      <p className="text-portal-soft small mb-0">
        Take chapter quizzes and review your attempts.
      </p>
      <div className="portal-card mt-4 p-5 text-center">
        <span className="icon-tile mx-auto" style={{ width: "3rem", height: "3rem" }}>
          <ClipboardList size={22} />
        </span>
        <p className="text-portal-soft small mt-3 mb-0">
          Your quizzes will appear here once your instructor publishes them.
        </p>
      </div>
    </main>
  );
}
