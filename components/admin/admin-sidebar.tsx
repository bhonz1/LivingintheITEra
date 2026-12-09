"use client";

import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export interface AdminNavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export function AdminSidebarShell({
  items,
  label = "Navigation",
  children,
}: {
  items: AdminNavItem[];
  label?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="row g-4 align-items-start">
      <div className={`col-12 ${collapsed ? "col-lg-auto" : "col-lg-3"}`}>
        <aside className={`sticky-sidebar portal-card ${collapsed ? "p-2" : "p-3"}`}>
          {collapsed ? (
            <div className="d-flex flex-lg-column align-items-center gap-2">
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                aria-label="Expand navigation"
                className="theme-toggle portal-focus"
                style={{ width: "1.75rem", height: "1.75rem" }}
              >
                <ChevronRight size={14} style={{ position: "static" }} />
              </button>
              <span
                className="d-lg-none fw-bold text-portal-faint"
                style={{ fontSize: "0.625rem", textTransform: "uppercase", letterSpacing: "0.12em" }}
              >
                {label}
              </span>
              <span
                className="d-none d-lg-inline fw-bold text-portal-faint"
                style={{
                  writingMode: "vertical-rl",
                  fontSize: "0.5625rem",
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                }}
              >
                {label}
              </span>
            </div>
          ) : (
            <>
              <div className="d-flex justify-content-end mb-1">
                <button
                  type="button"
                  onClick={() => setCollapsed(true)}
                  aria-label="Collapse navigation"
                  className="theme-toggle portal-focus"
                  style={{ width: "1.75rem", height: "1.75rem" }}
                >
                  <ChevronLeft size={14} style={{ position: "static" }} />
                </button>
              </div>
              <nav className="d-grid gap-1" aria-label={`${label} navigation`}>
                {items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`mobile-nav-link d-flex align-items-center gap-2 ${active ? "active" : ""}`}
                      aria-current={active ? "page" : undefined}
                    >
                      <Icon size={15} /> {item.label}
                    </Link>
                  );
                })}
              </nav>
            </>
          )}
        </aside>
      </div>
      <div className={`col-12 ${collapsed ? "col" : "col-lg-9"}`}>{children}</div>
    </div>
  );
}
