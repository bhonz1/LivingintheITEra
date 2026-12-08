import type { Metadata } from "next";
import { AttendanceRecords } from "@/components/admin/attendance-records";

export const metadata: Metadata = {
  title: "Attendance Records",
};

export default function AttendanceRecordsPage() {
  return <AttendanceRecords />;
}
