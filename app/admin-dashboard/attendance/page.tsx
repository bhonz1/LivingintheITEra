import type { Metadata } from "next";
import { AttendanceOverview } from "@/components/admin/attendance-overview";

export const metadata: Metadata = {
  title: "Attendance",
};

export default function AdminAttendancePage() {
  return <AttendanceOverview />;
}
