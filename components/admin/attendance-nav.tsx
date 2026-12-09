import { CalendarCheck, ClipboardList, LayoutGrid, PieChart } from "lucide-react";
import type { AdminNavItem } from "@/components/admin/admin-sidebar";

export const attendanceNav: AdminNavItem[] = [
  { label: "Overview", href: "/admin-dashboard/attendance", icon: LayoutGrid },
  { label: "Take attendance", href: "/admin-dashboard/attendance/take", icon: CalendarCheck },
  { label: "Records", href: "/admin-dashboard/attendance/records", icon: ClipboardList },
  { label: "Reports", href: "/admin-dashboard/attendance/reports", icon: PieChart },
];
