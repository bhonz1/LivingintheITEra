import type { Metadata } from "next";
import { TakeAttendance } from "@/components/admin/take-attendance";

export const metadata: Metadata = {
  title: "Take Attendance",
};

export default function TakeAttendancePage() {
  return <TakeAttendance />;
}
