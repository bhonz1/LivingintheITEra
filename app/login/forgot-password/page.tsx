import type { Metadata } from "next";
import { KeyRound } from "lucide-react";
import { ForgotPasswordForm } from "@/components/forms/forgot-password-form";
import { Header } from "@/components/layout/header";

export const metadata: Metadata = {
  title: "Forgot Password",
};

export default function ForgotPasswordPage() {
  return (
    <>
      <Header />
      <main className="portal-muted d-flex align-items-center justify-content-center px-3" style={{ minHeight: "100vh", paddingTop: "6rem", paddingBottom: "3rem" }}>
        <div className="w-100" style={{ maxWidth: "24rem" }}>
          <div className="portal-card p-4 p-lg-5">
            <span className="icon-tile" style={{ width: "2.75rem", height: "2.75rem" }}>
              <KeyRound size={20} />
            </span>
            <h1 className="fs-4 fw-bold text-portal mt-4 mb-1">Reset Password</h1>
            <p className="text-portal-soft small mb-0">
              Enter your details to reset your password
            </p>
            <ForgotPasswordForm />
          </div>
          <p className="text-center text-portal-faint mt-4 mb-0" style={{ fontSize: "0.75rem" }}>
            © 2026 Living in the IT Era
          </p>
        </div>
      </main>
    </>
  );
}
