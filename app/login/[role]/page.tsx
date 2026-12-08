import type { Metadata } from "next";
import { ShieldCheck, UserRound } from "lucide-react";
import { notFound } from "next/navigation";
import { LoginForm } from "@/components/forms/login-form";
import { Header } from "@/components/layout/header";

export const metadata: Metadata = {
  title: "Portal Login",
};

export default async function LoginPage({
  params,
}: {
  params: Promise<{ role: string }>;
}) {
  const { role } = await params;
  if (role !== "student" && role !== "admin") {
    notFound();
  }
  const isAdmin = role === "admin";
  const label = isAdmin ? "Administrator" : "Student";

  return (
    <>
      <Header />
      <main className="portal-muted d-flex align-items-center justify-content-center px-3" style={{ minHeight: "100vh", paddingTop: "6rem", paddingBottom: "3rem" }}>
        <div className="w-100" style={{ maxWidth: "24rem" }}>
          <div className="portal-card p-4 p-lg-5">
            <span className="icon-tile" style={{ width: "2.75rem", height: "2.75rem" }}>
              {isAdmin ? <ShieldCheck size={20} /> : <UserRound size={20} />}
            </span>
            <h1 className="fs-4 fw-bold text-portal mt-4 mb-1">{label} Login</h1>
            <p className="text-portal-soft small mb-0">
              Sign in to access your {isAdmin ? "management console" : "learning portal"}.
            </p>
            <LoginForm isAdmin={isAdmin} />
          </div>
          <p className="text-center text-portal-faint mt-4 mb-0" style={{ fontSize: "0.75rem" }}>
            © 2026 Living in the IT Era
          </p>
        </div>
      </main>
    </>
  );
}
