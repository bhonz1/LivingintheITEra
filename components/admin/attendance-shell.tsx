"use client";

import { AdminSidebarShell } from "@/components/admin/admin-sidebar";
import { attendanceNav } from "@/components/admin/attendance-nav";

export function AttendanceShell({ children }: { children: React.ReactNode }) {
  return (
    <AdminSidebarShell items={attendanceNav} label="Navigation">
      {children}
    </AdminSidebarShell>
  );
}
