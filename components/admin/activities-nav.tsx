import { ClipboardList, LayoutGrid, PenLine } from "lucide-react";
import type { AdminNavItem } from "@/components/admin/admin-sidebar";

export const activitiesNav: AdminNavItem[] = [
  { label: "Overview", href: "/admin-dashboard/activities", icon: LayoutGrid },
  { label: "Activities", href: "/admin-dashboard/activities/seatwork", icon: PenLine },
  { label: "Quizzes", href: "/admin-dashboard/activities/quizzes", icon: ClipboardList },
];
