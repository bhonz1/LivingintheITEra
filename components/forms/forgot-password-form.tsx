"use client";

import { Info, Loader2, LockKeyhole, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export function ForgotPasswordForm() {
  const [studentNumber, setStudentNumber] = useState("");
  const [lastName, setLastName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (newPassword !== repeatPassword) {
      setError("New passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentNumber: studentNumber.trim(),
          lastName: lastName.trim(),
          newPassword,
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(result.error ?? "Password reset failed.");
        return;
      }
      setDone(true);
    } catch {
      setError("Password reset failed. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="mt-4">
      {done && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: "rgba(2,6,23,.55)", backdropFilter: "blur(4px)", zIndex: 1050 }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-done-title"
        >
          <div className="portal-card p-4 p-lg-5 text-center" style={{ maxWidth: "24rem", width: "100%" }}>
            <span
              className="icon-tile mx-auto"
              style={{ width: "3rem", height: "3rem", background: "rgba(234,88,12,.1)", color: "var(--portal-primary)" }}
            >
              <Info size={22} />
            </span>
            <h2 id="reset-done-title" className="fs-5 fw-bold text-portal mt-3 mb-2">
              Password reset successful
            </h2>
            <p className="text-portal-soft small mb-0" style={{ lineHeight: 1.7 }}>
              Your password has been updated. Please contact the system administrator
              or your course instructor to validate and activate your account before
              signing in.
            </p>
            <div className="d-flex flex-column gap-2 mt-4">
              <Link href="/login/student" className="btn btn-portal w-100 py-2">
                <X size={14} /> Back to login
              </Link>
            </div>
          </div>
        </div>
      )}
      {error && (
        <div className="portal-alert-error mb-3" role="alert">
          {error}
        </div>
      )}
      <div className="mb-3">
        <label htmlFor="reset-student-number" className="portal-label">Student ID</label>
        <input
          id="reset-student-number"
          type="text"
          required
          autoComplete="username"
          className="portal-input"
          placeholder="e.g. 241-1234"
          value={studentNumber}
          onChange={(e) => setStudentNumber(e.target.value)}
        />
      </div>
      <div className="mb-3">
        <label htmlFor="reset-last-name" className="portal-label">Last name</label>
        <input
          id="reset-last-name"
          type="text"
          required
          autoComplete="family-name"
          className="portal-input"
          placeholder="Your last name"
          style={{ textTransform: "uppercase" }}
          value={lastName}
          onChange={(e) => setLastName(e.target.value.toUpperCase())}
        />
      </div>
      <div className="mb-3">
        <label htmlFor="reset-new-password" className="portal-label">New password</label>
        <input
          id="reset-new-password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="portal-input"
          placeholder="Min. 8 characters"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
      </div>
      <div className="mb-4">
        <label htmlFor="reset-repeat-password" className="portal-label">Repeat password</label>
        <input
          id="reset-repeat-password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className="portal-input"
          placeholder="Re-enter your new password"
          value={repeatPassword}
          onChange={(e) => setRepeatPassword(e.target.value)}
        />
      </div>
      <button type="submit" disabled={loading} className="btn btn-portal w-100 py-2">
        {loading ? <Loader2 size={14} className="spin" /> : <LockKeyhole size={14} />}
        {loading ? "Resetting..." : "Reset Password"}
      </button>
      <p className="text-center text-portal-faint mt-3 mb-0" style={{ fontSize: "0.75rem" }}>
        Remembered it?{" "}
        <Link href="/login/student" className="fw-bold" style={{ color: "var(--portal-primary-dark)" }}>
          Back to login
        </Link>
      </p>
    </form>
  );
}
