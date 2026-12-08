import type { Metadata } from "next";
import { StudentsManager } from "@/components/admin/students-manager";

export const metadata: Metadata = {
  title: "Students",
};

export default function AdminStudentsPage() {
  return (
    <main className="container px-3 px-lg-4 py-5">
      <h1 className="fs-4 fw-bold text-portal mb-1">Students</h1>
      <p className="text-portal-soft small mb-0">
        Registered student accounts and enrollment details.
      </p>
      <StudentsManager />
    </main>
  );
}
