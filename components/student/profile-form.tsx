"use client";

import { CheckCircle2, IdCard, KeyRound, Save, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function StudentProfileForm({
  initialFullName,
  initialStudentNumber,
  initialCourseSection,
  initialEmail,
}: {
  initialFullName: string;
  initialStudentNumber: string;
  initialCourseSection: string;
  initialEmail: string;
}) {
  const router = useRouter();
  const [fullName, setFullName] = useState(initialFullName);
  const [courseSection, setCourseSection] = useState(initialCourseSection);
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSaved(false);

    if (email.trim() && !email.trim().toLowerCase().endsWith("@nvsu.edu.ph")) {
      setError("Please use your official NVSU email (@nvsu.edu.ph).");
      return;
    }
    if (password && password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const response = await fetch("/api/student-profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim(),
          courseSection: courseSection.trim(),
          password: password || undefined,
        }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(result.error ?? "Update failed.");
        return;
      }

      setSaved(true);
      setPassword("");
      setConfirmPassword("");
      router.refresh();
    } catch {
      setError("Update failed. Try again later.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={onSubmit}>
      {error && (
        <div className="portal-alert-error mb-4" role="alert">
          {error}
        </div>
      )}
      {saved && (
        <div className="portal-alert-success d-flex align-items-center gap-2 mb-4" role="status">
          <CheckCircle2 size={15} /> Profile updated successfully.
        </div>
      )}

      {/* Student details */}
      <div className="d-flex align-items-center gap-2 mb-3">
        <UserRound size={15} className="text-accent" />
        <h2 className="fw-bold text-portal mb-0" style={{ fontSize: "0.8125rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>
          Student details
        </h2>
      </div>
      <div className="row g-3 mb-4">
        <div className="col-sm-6">
          <label htmlFor="profile-fullname" className="portal-label">Full name</label>
          <input
            id="profile-fullname"
            type="text"
            required
            autoComplete="name"
            className="portal-input"
            value={fullName}
            onChange={(e) => setFullName(e.target.value.toUpperCase())}
          />
        </div>
        <div className="col-sm-6">
          <label htmlFor="profile-email" className="portal-label">Email</label>
          <input
            id="profile-email"
            type="email"
            required
            autoComplete="email"
            className="portal-input"
            placeholder="you@nvsu.edu.ph"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="col-sm-6">
          <label htmlFor="profile-student-number" className="portal-label">Student #</label>
          <input
            id="profile-student-number"
            type="text"
            className="portal-input"
            value={initialStudentNumber}
            disabled
          />
          <p className="text-portal-faint mb-0 mt-1" style={{ fontSize: "0.6875rem" }}>
            Your student # is your sign-in ID and can only be changed by an administrator.
          </p>
        </div>
        <div className="col-sm-6">
          <label htmlFor="profile-section" className="portal-label">Course &amp; section</label>
          <input
            id="profile-section"
            type="text"
            className="portal-input"
            placeholder="e.g. BSIT 1-A"
            value={courseSection}
            onChange={(e) => setCourseSection(e.target.value)}
          />
        </div>
      </div>

      {/* Security */}
      <div className="d-flex align-items-center gap-2 mb-3 pt-3 border-top portal-border">
        <KeyRound size={15} className="text-accent" />
        <h2 className="fw-bold text-portal mb-0" style={{ fontSize: "0.8125rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>
          Security
        </h2>
      </div>
      <div className="row g-3 mb-4">
        <div className="col-sm-6">
          <label htmlFor="profile-password" className="portal-label">New password</label>
          <input
            id="profile-password"
            type="password"
            autoComplete="new-password"
            className="portal-input"
            placeholder="Leave blank to keep current"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <div className="col-sm-6">
          <label htmlFor="profile-confirm" className="portal-label">Confirm new password</label>
          <input
            id="profile-confirm"
            type="password"
            autoComplete="new-password"
            className="portal-input"
            placeholder="Repeat new password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </div>
      </div>

      <div className="portal-muted rounded-3 d-flex align-items-center gap-3 px-3 py-3 mb-4">
        <IdCard size={15} className="text-portal-faint flex-shrink-0" />
        <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem", lineHeight: 1.6 }}>
          Need to change your student # or account status? Contact your administrator through
          the Students page in the admin console.
        </p>
      </div>

      <div className="d-flex justify-content-end">
        <button type="submit" disabled={busy} className="btn btn-portal px-4">
          <Save size={15} /> {busy ? "Saving..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}
