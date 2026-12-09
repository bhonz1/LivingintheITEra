"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AttendanceNav, attendanceNav } from "@/components/admin/attendance-nav";

export function AttendanceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className="row g-4 align-items-start">
      <div className={`col-12 ${collapsed ? "col-lg-auto" : "col-lg-3"}`}>
        <aside className={`sticky-sidebar portal-card ${collapsed ? "p-2" : "p-3"}`}>
          {collapsed ? (
            <nav
              className="d-flex flex-lg-column align-items-center gap-1"
              aria-label="Attendance navigation"
            >
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                aria-label="Expand navigation"
                className="theme-toggle portal-focus"
                style={{ width: "1.75rem", height: "1.75rem" }}
              >
                <ChevronRight size={14} style={{ position: "static" }} />
              </button>
              {attendanceNav.map((item) => {
                const Icon = item.icon;
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    title={item.label}
                    aria-label={item.label}
                    aria-current={active ? "page" : undefined}
                    className="mobile-nav-link d-grid p-2"
                    style={{ placeItems: "center" }}
                  >
                    <Icon size={15} />
                  </Link>
                );
              })}
            </nav>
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
              <AttendanceNav />
            </>
          )}
        </aside>
      </div>
      <div className={`col-12 ${collapsed ? "col" : "col-lg-9"}`}>{children}</div>
    </div>
  );
}
