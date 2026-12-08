"use client";

import { CheckCircle2, KeyRound, Save, ToggleLeft, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function ProfileForm({
  adminId,
  initialUsername,
  initialEmail,
  initialIsActive,
}: {
  adminId: number;
  initialUsername: string;
  initialEmail: string;
  initialIsActive: boolean;
}) {
  const router = useRouter();
  const [username, setUsername] = useState(initialUsername);
  const [email, setEmail] = useState(initialEmail);
  const [isActive, setIsActive] = useState(initialIsActive);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSaved(false);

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
      const response = await fetch(`/api/admins/${adminId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: username.trim(),
          email: email.trim() || null,
          isActive,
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

      {/* Account details */}
      <div className="d-flex align-items-center gap-2 mb-3">
        <UserRound size={15} className="text-accent" />
        <h2 className="fw-bold text-portal mb-0" style={{ fontSize: "0.8125rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>
          Account details
        </h2>
      </div>
      <div className="row g-3 mb-4">
        <div className="col-sm-6">
          <label htmlFor="profile-username" className="portal-label">Username</label>
          <input
            id="profile-username"
            type="text"
            required
            autoComplete="username"
            className="portal-input"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div className="col-sm-6">
          <label htmlFor="profile-email" className="portal-label">Email</label>
          <input
            id="profile-email"
            type="email"
            autoComplete="email"
            className="portal-input"
            placeholder="you@nvsu.edu.ph"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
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

      {/* Status */}
      <div className="d-flex align-items-center gap-2 mb-3 pt-3 border-top portal-border">
        <ToggleLeft size={15} className="text-accent" />
        <h2 className="fw-bold text-portal mb-0" style={{ fontSize: "0.8125rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>
          Status
        </h2>
      </div>
      <div className="portal-muted rounded-3 d-flex align-items-center justify-content-between px-3 py-3 mb-4">
        <div>
          <p className="text-portal fw-semibold mb-0" style={{ fontSize: "0.8125rem" }}>Account active</p>
          <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
            Inactive accounts cannot sign in.
          </p>
        </div>
        <div className="form-check form-switch mb-0">
          <input
            id="profile-active"
            className="form-check-input"
            type="checkbox"
            role="switch"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            style={{ width: "2.5rem", height: "1.25rem" }}
          />
        </div>
      </div>

      <div className="d-flex justify-content-end">
        <button type="submit" disabled={busy} className="btn btn-portal px-4">
          <Save size={15} /> {busy ? "Saving..." : "Save changes"}
        </button>
      </div>
    </form>
  );
}
