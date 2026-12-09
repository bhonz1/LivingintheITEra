"use client";

import { AdminSidebarShell } from "@/components/admin/admin-sidebar";
import { accountsNav } from "@/components/admin/accounts-nav";

export function AccountsShell({ children }: { children: React.ReactNode }) {
  return (
    <AdminSidebarShell items={accountsNav} label="Accounts">
      {children}
    </AdminSidebarShell>
  );
}
