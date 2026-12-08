"use client";

import { CheckCircle2, CircleX, Loader2, LogIn, ShieldAlert, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient, isSupabaseConfigured } from "@/utils/supabase/client";

type UsernameStatus = "idle" | "checking" | "exists" | "missing" | "inactive" | "unavailable";

export function LoginForm({ isAdmin }: { isAdmin: boolean }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [usernameStatus, setUsernameStatus] = useState<UsernameStatus>("idle");
  const [studentNumber, setStudentNumber] = useState("");
  const [studentName, setStudentName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showInactiveModal, setShowInactiveModal] = useState(false);

  useEffect(() => {
    if (!showInactiveModal) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShowInactiveModal(false);
    };
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, [showInactiveModal]);

  // Debounced identity check (admin: username RPC, student: student-# lookup API).
  useEffect(() => {
    const value = isAdmin ? username.trim() : studentNumber.trim();
    if (!value) {
      setUsernameStatus("idle");
      return;
    }

    setUsernameStatus("checking");
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      try {
        if (isAdmin) {
          if (!isSupabaseConfigured) {
            setUsernameStatus("unavailable");
            return;
          }
          const supabase = createClient();
          const { data, error: rpcError } = await supabase.rpc("admin_username_exists", {
            p_username: value,
          });
          if (cancelled) return;
          if (rpcError) {
            setUsernameStatus("unavailable");
            return;
          }
          setUsernameStatus(data === true ? "exists" : "missing");
        } else {
          const response = await fetch("/api/student-lookup", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ studentNumber: value }),
          });
          const result = await response.json().catch(() => ({}));
          if (cancelled) return;
          if (result.found === true) {
            setStudentName(result.fullName ?? "");
            setUsernameStatus(result.isActive ? "exists" : "inactive");
          } else if (result.found === false) {
            setUsernameStatus("missing");
          } else {
            setUsernameStatus("unavailable");
          }
        }
      } catch {
        if (!cancelled) setUsernameStatus("unavailable");
      }
    }, 400);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [username, studentNumber, isAdmin]);

  const onAdminSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await fetch("/api/admin-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(result.error ?? "Sign-in failed.");
        return;
      }

      router.push("/admin-dashboard");
      router.refresh();
    } catch {
      setError("Sign-in failed. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  const onStudentSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await fetch("/api/student-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ studentNumber: studentNumber.trim(), password }),
      });
      const result = await response.json().catch(() => ({}));

      if (response.status === 403 && result.code === "INACTIVE") {
        setShowInactiveModal(true);
        return;
      }

      if (!response.ok) {
        setError(result.error ?? "Sign-in failed.");
        return;
      }

      router.push("/student-dashboard");
      router.refresh();
    } catch {
      setError("Sign-in failed. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={isAdmin ? onAdminSubmit : onStudentSubmit} className="mt-4">
      {error && (
        <div className="portal-alert-error mb-3" role="alert">
          {error}
        </div>
      )}

      <div className="mb-3">
        <label htmlFor="login-identity" className="portal-label">
          {isAdmin ? "Username" : "Student #"}
        </label>
        <input
          id="login-identity"
          type="text"
          required
          autoComplete="username"
          className="portal-input"
          placeholder={isAdmin ? "Admin username" : "e.g. 241-1234"}
          value={isAdmin ? username : studentNumber}
          onChange={(e) => (isAdmin ? setUsername(e.target.value) : setStudentNumber(e.target.value))}
          aria-describedby="username-status"
        />
        {usernameStatus !== "idle" && (
          <p
            id="username-status"
            className="d-flex align-items-center gap-1 mt-2 mb-0"
            role="status"
            style={{
              fontSize: "0.75rem",
              fontWeight: 600,
              color:
                usernameStatus === "exists"
                  ? "#16a34a"
                  : usernameStatus === "missing"
                    ? "#dc2626"
                    : usernameStatus === "inactive"
                      ? "#d97706"
                      : "var(--portal-text-faint)",
            }}
          >
            {usernameStatus === "checking" && (
              <>
                <Loader2 size={13} className="spin" /> Checking {isAdmin ? "username" : "student #"}...
              </>
            )}
            {usernameStatus === "exists" && (
              <>
                <CheckCircle2 size={13} />{" "}
                {isAdmin
                  ? "Username found — enter your password to continue."
                  : `Welcome, ${studentName}`}
              </>
            )}
            {usernameStatus === "missing" && (
              <>
                <CircleX size={13} /> {isAdmin ? "Username not found." : "No Record Found"}
              </>
            )}
            {usernameStatus === "inactive" && (
              <>
                <ShieldAlert size={13} /> Contact Administrator to Activate your Account
              </>
            )}
            {usernameStatus === "unavailable" && <>Unable to verify right now.</>}
          </p>
        )}
      </div>

      <div className="mb-4">
        <label htmlFor="login-password" className="portal-label">
          Password
        </label>
        <input
          id="login-password"
          type="password"
          required
          autoComplete="current-password"
          className="portal-input"
          placeholder="Your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {!isAdmin && (
          <div className="text-end mt-2">
            <Link
              href="/login/forgot-password"
              className="fw-semibold"
              style={{ fontSize: "0.75rem", color: "var(--portal-primary-dark)" }}
            >
              Forgot password?
            </Link>
          </div>
        )}
      </div>

      <button type="submit" disabled={loading} className="btn btn-portal w-100 py-2">
        <LogIn size={15} />
        {loading ? "Signing in..." : isAdmin ? "Sign in as admin" : "Sign in"}
      </button>

      {!isAdmin && (
        <p className="text-center text-portal-faint mt-3 mb-0" style={{ fontSize: "0.75rem" }}>
          No account yet?{" "}
          <Link href="/registration" className="fw-bold" style={{ color: "var(--portal-primary-dark)" }}>
            Create one
          </Link>
        </p>
      )}

      {showInactiveModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: "rgba(2,6,23,.55)", backdropFilter: "blur(4px)", zIndex: 1050 }}
          onClick={() => setShowInactiveModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="inactive-modal-title"
        >
          <div
            className="portal-card p-4 p-lg-5 text-center"
            style={{ maxWidth: "24rem", width: "100%" }}
            onClick={(e) => e.stopPropagation()}
          >
            <span
              className="icon-tile mx-auto"
              style={{ width: "3rem", height: "3rem", background: "rgba(220,38,38,.1)", color: "#dc2626" }}
            >
              <ShieldAlert size={22} />
            </span>
            <h2 id="inactive-modal-title" className="fs-5 fw-bold text-portal mt-3 mb-2">
              Account not activated
            </h2>
            <p className="text-portal-soft small mb-0" style={{ lineHeight: 1.7 }}>
              Contact admin to activate the account.
            </p>
            <div className="d-flex flex-column gap-2 mt-4">
              <Link href="/contact" className="btn btn-portal w-100 py-2">
                Contact Admin
              </Link>
              <button
                type="button"
                onClick={() => setShowInactiveModal(false)}
                className="btn btn-outline-portal w-100 py-2"
              >
                <X size={14} /> Close
              </button>
            </div>
          </div>
        </div>
      )}

    </form>
  );
}
