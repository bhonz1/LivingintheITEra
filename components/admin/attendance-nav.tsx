"use client";

import { CalendarCheck, ClipboardList, LayoutGrid, PieChart } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const attendanceNav = [
  { label: "Overview", href: "/admin-dashboard/attendance", icon: LayoutGrid },
  { label: "Take attendance", href: "/admin-dashboard/attendance/take", icon: CalendarCheck },
  { label: "Records", href: "/admin-dashboard/attendance/records", icon: ClipboardList },
  { label: "Reports", href: "/admin-dashboard/attendance/reports", icon: PieChart },
];

export function AttendanceNav() {
  const pathname = usePathname();

  return (
    <nav className="d-grid gap-1" aria-label="Attendance navigation">
      {attendanceNav.map((item) => {
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`mobile-nav-link d-flex align-items-center gap-2 ${pathname === item.href ? "active" : ""}`}
            aria-current={pathname === item.href ? "page" : undefined}
          >
            <Icon size={15} /> {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
