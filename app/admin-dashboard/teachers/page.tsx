import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AccountsShell } from "@/components/admin/accounts-shell";
import { AdminsManager } from "@/components/admin/admins-manager";
import { adminSessionCookieName, verifyAdminSessionValue } from "@/lib/admin-session";

export const metadata: Metadata = {
  title: "Teachers",
};

export default async function AdminTeachersPage() {
  const cookieStore = await cookies();
  const admin = verifyAdminSessionValue(cookieStore.get(adminSessionCookieName)?.value);

  if (!admin) {
    redirect("/login/admin");
  }

  return (
    <main className="container px-3 px-lg-4 py-5" style={{ maxWidth: "1240px" }}>
      <h1 className="fs-4 fw-bold text-portal mb-1">Teachers</h1>
      <p className="text-portal-soft small mb-4">
        Instructor and admin accounts with access to this dashboard.
      </p>
      <AccountsShell>
        <AdminsManager currentAdminId={admin.id} />
      </AccountsShell>
    </main>
  );
}
