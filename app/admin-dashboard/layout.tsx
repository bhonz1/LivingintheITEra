import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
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

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  let superadmin = false;
  if (supabaseUrl && secretKey) {
    const supabase = createClient(supabaseUrl, secretKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data } = await supabase
      .from("admins")
      .select("superadmin")
      .eq("id", admin.id)
      .maybeSingle();
    superadmin = data?.superadmin === true;
  }

  return (
    <div className="portal-muted" style={{ minHeight: "100vh" }}>
      <AdminHeader username={admin.username} superadmin={superadmin} />
      <div style={{ paddingTop: "74px" }}>{children}</div>
    </div>
  );
}
