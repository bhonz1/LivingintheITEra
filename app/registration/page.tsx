import type { Metadata } from "next";
import { BookOpenCheck, ClipboardList, Cpu, TrendingUp, UserRoundPlus } from "lucide-react";
import Link from "next/link";
import { RegistrationForm } from "@/components/forms/registration-form";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { portalName } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Student Registration",
};

const perks = [
  { icon: BookOpenCheck, text: "Six guided chapters through the IT era" },
  { icon: ClipboardList, text: "Hands-on practice activities and quizzes" },
  { icon: TrendingUp, text: "Progress tracking as you learn" },
];

export default function RegistrationPage() {
  return (
    <>
      <Header />
      <main className="portal-muted px-3" style={{ paddingTop: "8rem", paddingBottom: "5rem" }}>
        <div className="mx-auto" style={{ maxWidth: "62rem" }}>
          <div className="portal-card overflow-hidden">
            <div className="row g-0">
              {/* Left — landscape info panel */}
              <div
                className="col-lg-5 d-flex flex-column justify-content-between p-4 p-lg-5"
                style={{
                  background: "linear-gradient(160deg, #c2410c, #ea580c 55%, #f97316)",
                  color: "#fff",
                }}
              >
                <div>
                  <div className="d-flex align-items-center gap-3">
                    <span
                      style={{
                        display: "grid",
                        placeItems: "center",
                        width: "2.5rem",
                        height: "2.5rem",
                        borderRadius: "0.75rem",
                        background: "rgba(255,255,255,.15)",
                      }}
                    >
                      <Cpu size={20} />
                    </span>
                    <div>
                      <p className="fw-bold mb-0" style={{ fontSize: "0.8125rem" }}>{portalName}</p>
                      <p className="mb-0 text-uppercase fw-bold" style={{ fontSize: "0.5625rem", letterSpacing: "0.2em", opacity: 0.75 }}>
                        IT learning portal
                      </p>
                    </div>
                  </div>

                  <h2 className="fw-bold mt-5 mb-3" style={{ fontSize: "1.75rem", letterSpacing: "-0.03em", lineHeight: 1.15 }}>
                    Create your student account.
                  </h2>
                  <p className="mb-0" style={{ fontSize: "0.875rem", lineHeight: 1.8, opacity: 0.85 }}>
                    Join the course portal to unlock readings, practice activities, and your
                    personal learning dashboard.
                  </p>

                  <ul className="list-unstyled d-grid gap-3 mt-5 mb-0">
                    {perks.map((perk) => {
                      const Icon = perk.icon;
                      return (
                        <li key={perk.text} className="d-flex align-items-center gap-3">
                          <span
                            style={{
                              display: "grid",
                              placeItems: "center",
                              width: "2rem",
                              height: "2rem",
                              borderRadius: "0.5rem",
                              background: "rgba(255,255,255,.15)",
                              flexShrink: 0,
                            }}
                          >
                            <Icon size={15} />
                          </span>
                          <span style={{ fontSize: "0.8125rem", fontWeight: 500 }}>{perk.text}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <p className="mt-5 mb-0" style={{ fontSize: "0.6875rem", opacity: 0.7 }}>
                  Already registered?{" "}
                  <Link href="/login/student" className="fw-bold text-white text-decoration-underline">
                    Sign in instead
                  </Link>
                </p>
              </div>

              {/* Right — form */}
              <div className="col-lg-7 p-4 p-lg-5">
                <span className="icon-tile" style={{ width: "2.75rem", height: "2.75rem" }}>
                  <UserRoundPlus size={20} />
                </span>
                <h1 className="fs-4 fw-bold text-portal mt-4 mb-1">Student Registration</h1>
                <p className="text-portal-soft small mb-0">
                  Fill in your details below — your account is created with Supabase Auth.
                </p>
                <RegistrationForm />
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
