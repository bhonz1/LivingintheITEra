import type { Metadata } from "next";
import { ActivitiesManager } from "@/components/admin/activities-manager";

export const metadata: Metadata = {
  title: "Activities",
};

export default function AdminSeatworkPage() {
  return <ActivitiesManager />;
}
