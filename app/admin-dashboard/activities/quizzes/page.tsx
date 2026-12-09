import type { Metadata } from "next";
import { ClipboardList } from "lucide-react";

export const metadata: Metadata = {
  title: "Quizzes",
};

export default function AdminQuizzesPage() {
  return (
    <div className="portal-card p-5 text-center">
      <span className="icon-tile mx-auto" style={{ width: "3rem", height: "3rem" }}>
        <ClipboardList size={22} />
      </span>
      <p className="text-portal-soft small mt-3 mb-0">
        Quiz authoring and review tools will appear here.
      </p>
    </div>
  );
}
