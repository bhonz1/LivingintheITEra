import type { Metadata } from "next";
import { ChaptersWorkspace } from "@/components/student/chapters-workspace";

export const metadata: Metadata = {
  title: "Chapters",
};

export default function StudentChaptersPage() {
  return (
    <main className="container px-3 px-lg-4 py-5" style={{ maxWidth: "1240px" }}>
      <div className="mb-4">
        <p className="section-label mb-2">Course outline</p>
        <h1 className="fs-4 fw-bold text-portal mb-1">Chapters</h1>
        <p className="text-portal-soft small mb-0">
          Each week is composed of 3 hours of lecture. Follow the chapter sequence at your own pace.
        </p>
      </div>
      <ChaptersWorkspace />
    </main>
  );
}
