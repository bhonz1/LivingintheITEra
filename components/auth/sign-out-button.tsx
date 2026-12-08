"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function SignOutButton({ redirectTo = "/" }: { redirectTo?: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const signOut = async () => {
    setLoading(true);
    try {
      // Clear whichever session cookies exist (no-op for the other role).
      await Promise.all([
        fetch("/api/admin-logout", { method: "POST" }),
        fetch("/api/student-logout", { method: "POST" }),
      ]);
      router.push(redirectTo);
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button type="button" onClick={signOut} disabled={loading} className="btn btn-outline-portal btn-sm px-3">
      <LogOut size={14} /> {loading ? "Signing out..." : "Sign out"}
    </button>
  );
}
