import { Briefcase, GraduationCap, LayoutGrid } from "lucide-react";
import type { AdminNavItem } from "@/components/admin/admin-sidebar";

export const accountsNav: AdminNavItem[] = [
  { label: "Overview", href: "/admin-dashboard/accounts", icon: LayoutGrid },
  { label: "Students", href: "/admin-dashboard/students", icon: GraduationCap },
  { label: "Teachers", href: "/admin-dashboard/teachers", icon: Briefcase },
];
