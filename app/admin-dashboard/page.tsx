import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { InquiriesManager } from "@/components/admin/inquiries-manager";
import { adminSessionCookieName, verifyAdminSessionValue } from "@/lib/admin-session";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

export default async function AdminDashboardPage() {
  const cookieStore = await cookies();
  const admin = verifyAdminSessionValue(cookieStore.get(adminSessionCookieName)?.value);

  if (!admin) {
    redirect("/login/admin");
  }

  return (
    <main className="container px-3 px-lg-4 py-5" style={{ maxWidth: "1240px" }}>
      <div className="mb-4">
        <h1 className="fs-4 fw-bold text-portal mb-1">Welcome back, {admin.username}</h1>
        <p className="text-portal-soft small mb-0">
          Inquiries from visitors and students land here — review, reply via email, and keep the inbox tidy.
        </p>
      </div>

      <InquiriesManager />
    </main>
  );
}
