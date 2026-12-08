import type { Metadata } from "next";
import { BookOpenCheck, Mail, Users } from "lucide-react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminSessionCookieName, verifyAdminSessionValue } from "@/lib/admin-session";

export const metadata: Metadata = {
  title: "Admin Dashboard",
};

const cards = [
  {
    icon: BookOpenCheck,
    title: "Chapters",
    text: "Publish and manage course chapters in the chapters table. Public visitors can only see rows where is_published is true.",
  },
  {
    icon: Users,
    title: "Students",
    text: "Student profiles are created automatically from registration metadata in the profiles table.",
  },
  {
    icon: Mail,
    title: "Inquiries",
    text: "Contact form submissions are stored in the inquiries table for instructor review.",
  },
];

export default async function AdminDashboardPage() {
  const cookieStore = await cookies();
  const admin = verifyAdminSessionValue(cookieStore.get(adminSessionCookieName)?.value);

  if (!admin) {
    redirect("/login/admin");
  }

  return (
    <main className="container px-3 px-lg-4 py-5">
      <h1 className="fs-4 fw-bold text-portal mb-1">Welcome back, {admin.username}</h1>
      <p className="text-portal-soft small mb-0">
        Overview of the Living in the IT Era learning portal.
      </p>

      <div className="row g-3 mt-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.title} className="col-md-4">
              <div className="portal-card h-100 p-4">
                <span className="icon-tile" style={{ width: "2.75rem", height: "2.75rem" }}>
                  <Icon size={20} />
                </span>
                <h2 className="fs-6 fw-bold text-portal mt-3 mb-1">{card.title}</h2>
                <p className="text-portal-soft small mb-0" style={{ lineHeight: 1.7 }}>
                  {card.text}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
