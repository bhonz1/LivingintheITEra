import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AdminHeader } from "@/components/layout/admin-header";
import { adminSessionCookieName, verifyAdminSessionValue } from "@/lib/admin-session";

export default async function AdminDashboardLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();

  let admin = null;
  try {
    admin = verifyAdminSessionValue(cookieStore.get(adminSessionCookieName)?.value);
  } catch {
    admin = null;
  }

  if (!admin) {
    redirect("/login/admin");
  }

  return (
    <div className="portal-muted" style={{ minHeight: "100vh" }}>
      <AdminHeader username={admin.username} />
      <div style={{ paddingTop: "74px" }}>{children}</div>
    </div>
  );
}
