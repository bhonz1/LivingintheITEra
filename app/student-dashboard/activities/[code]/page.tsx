import type { Metadata } from "next";
import { ActivityDetailView } from "@/components/student/activity-detail-view";

export const metadata: Metadata = {
  title: "Activity",
};

export default async function StudentActivityPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return (
    <main className="container px-3 px-lg-4 py-5">
      <ActivityDetailView code={decodeURIComponent(code)} />
    </main>
  );
}
