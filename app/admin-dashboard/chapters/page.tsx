import type { Metadata } from "next";
import { ChapterSettingsManager } from "@/components/admin/chapter-settings-manager";

export const metadata: Metadata = {
  title: "Chapters",
};

export default function AdminChaptersPage() {
  return (
    <main className="container px-3 px-lg-4 py-5">
      <h1 className="fs-4 fw-bold text-portal mb-1">Chapters</h1>
      <p className="text-portal-soft small mb-0">
        Manage course chapters, reflection prompts, and published status.
      </p>
      <ChapterSettingsManager />
    </main>
  );
}
