"use client";

import { AdminSidebarShell } from "@/components/admin/admin-sidebar";
import { activitiesNav } from "@/components/admin/activities-nav";

export function ActivitiesShell({ children }: { children: React.ReactNode }) {
  return (
    <AdminSidebarShell items={activitiesNav} label="Navigation">
      {children}
    </AdminSidebarShell>
  );
}
