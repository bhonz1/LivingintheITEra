import { ArrowRight, CheckCircle2, GraduationCap } from "lucide-react";
import Link from "next/link";

export function RegistrationCta() {
  return (
    <section className="portal-surface py-5" style={{ paddingTop: "5rem", paddingBottom: "6rem" }}>
      <div className="container px-3 px-lg-4">
        <div className="cta-panel px-4 py-5 px-sm-5 py-lg-5 text-center">
          <div className="position-relative mx-auto" style={{ maxWidth: "42rem" }}>
            <h2 className="section-title display-6 mb-0" style={{ color: "#f8fafc" }}>
              Turn everyday technology into real understanding.
            </h2>

            <p className="mx-auto mt-4 mb-0" style={{ maxWidth: "36rem", lineHeight: 1.8, color: "#94a3b8" }}>
              Create your student account to follow the guided chapters, complete practice
              activities, and build the digital skills this course is all about.
            </p>

            <div className="d-flex flex-wrap justify-content-center gap-3 mt-4">
              {["Guided curriculum", "Hands-on activities", "Progress-ready profile"].map((item) => (
                <span key={item} className="d-inline-flex align-items-center gap-2 small" style={{ color: "#cbd5e1" }}>
                  <CheckCircle2 size={16} style={{ color: "#fb923c" }} /> {item}
                </span>
              ))}
            </div>

            <div className="d-flex flex-column flex-sm-row justify-content-center gap-3 mt-5">
              <Link href="/registration" className="btn btn-portal btn-lg px-4">
                <GraduationCap size={16} />
                Create Student Account <ArrowRight size={16} />
              </Link>
              <Link href="/login/student" className="btn btn-cta-outline btn-lg px-4">
                I Already Have an Account
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
