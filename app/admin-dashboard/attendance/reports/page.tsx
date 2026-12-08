import type { Metadata } from "next";
import { AttendanceReports } from "@/components/admin/attendance-reports";

export const metadata: Metadata = {
  title: "Attendance Reports",
};

export default function AttendanceReportsPage() {
  return <AttendanceReports />;
}
