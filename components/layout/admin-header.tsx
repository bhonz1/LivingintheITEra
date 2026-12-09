"use client";

import { ChevronDown, Cpu, LogOut, Menu, UserCog, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { portalName } from "@/lib/constants";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const adminNav = [
  { label: "Dashboard", href: "/admin-dashboard" },
  { label: "Accounts", href: "/admin-dashboard/accounts", superadminOnly: true },
  { label: "Chapters", href: "/admin-dashboard/chapters" },
  { label: "Lessons", href: "/admin-dashboard/lessons" },
  { label: "Attendance", href: "/admin-dashboard/attendance" },
  { label: "Activities", href: "/admin-dashboard/activities" },
  { label: "Records", href: "/admin-dashboard/records" },
];

export function AdminHeader({ username, superadmin }: { username: string; superadmin: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  const initials = username
    .split(/[\s._-]+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const navItems = superadmin
    ? adminNav
    : adminNav.filter((item) => !("superadminOnly" in item && item.superadminOnly));

  useEffect(() => {
    setProfileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileOpen(false);
      }
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setProfileOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, []);

  const signOut = async () => {
    await fetch("/api/admin-logout", { method: "POST" });
    router.push("/login/admin");
    router.refresh();
  };

  return (
    <header className="portal-header scrolled">
      <div className="portal-header-inner container d-flex align-items-center justify-content-between px-3 px-lg-4">
        <Link href="/admin-dashboard" className="portal-brand d-flex align-items-center gap-3">
          <span className="portal-brand-mark">
            <Cpu size={20} />
          </span>
          <span className="d-none d-sm-block">
            <span className="portal-brand-name d-block">{portalName}</span>
            <span className="portal-brand-sub d-block mt-1">Admin console</span>
          </span>
        </Link>

        <nav className="portal-nav-pill d-none d-lg-flex" aria-label="Admin navigation">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`portal-nav-link ${pathname === item.href ? "active" : ""}`}
              aria-current={pathname === item.href ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="d-flex align-items-center gap-2">
          <ThemeToggle />

          {/* Profile dropdown */}
          <div className="position-relative" ref={profileRef}>
            <button
              type="button"
              onClick={() => setProfileOpen((v) => !v)}
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              className="portal-focus d-flex align-items-center gap-2 border-0 portal-card px-2 py-1"
              style={{ boxShadow: "var(--portal-shadow-sm)" }}
            >
              <span
                className="d-grid text-white fw-bold"
                style={{
                  placeItems: "center",
                  width: "2rem",
                  height: "2rem",
                  borderRadius: "999px",
                  background: "var(--portal-primary)",
                  fontSize: "0.6875rem",
                }}
              >
                {initials}
              </span>
              <span className="d-none d-md-block fw-semibold text-portal" style={{ fontSize: "0.8125rem" }}>
                {username}
              </span>
              <ChevronDown
                size={14}
                className="text-portal-faint"
                style={{ transform: profileOpen ? "rotate(180deg)" : "none", transition: "transform 160ms ease" }}
              />
            </button>

            {profileOpen && (
              <div
                role="menu"
                className="portal-card position-absolute end-0 mt-2 p-2"
                style={{ minWidth: "12rem", top: "100%", zIndex: 1040 }}
              >
                <div className="px-3 py-2 border-bottom portal-border mb-1">
                  <p className="fw-bold text-portal mb-0 small">{username}</p>
                  <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
                    {superadmin ? "Superadmin" : "Signed in as administrator"}
                  </p>
                </div>
                <Link
                  href="/admin-dashboard/profile"
                  role="menuitem"
                  className="portal-focus d-flex align-items-center gap-2 w-100 rounded-2 px-3 py-2 small fw-semibold text-portal-soft"
                >
                  <UserCog size={14} /> Edit profile
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  onClick={signOut}
                  className="portal-focus d-flex align-items-center gap-2 w-100 border-0 rounded-2 px-3 py-2 text-start small fw-semibold"
                  style={{ background: "transparent", color: "#dc2626" }}
                >
                  <LogOut size={14} /> Sign out
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            className="theme-toggle portal-focus d-lg-none"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={18} style={{ position: "static" }} /> : <Menu size={18} style={{ position: "static" }} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-menu-panel d-lg-none px-3 py-4">
          <nav className="d-grid gap-1" aria-label="Admin mobile navigation">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`mobile-nav-link ${pathname === item.href ? "active" : ""}`}
              >
                {item.label}
              </Link>
            ))}
            <Link href="/admin-dashboard/profile" className="mobile-nav-link d-flex align-items-center gap-2">
              <UserCog size={15} /> Edit profile
            </Link>
            <button
              type="button"
              onClick={signOut}
              className="mobile-nav-link border-0 text-start w-100 d-flex align-items-center gap-2"
              style={{ background: "transparent", color: "#dc2626" }}
            >
              <LogOut size={15} /> Sign out
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
