import type { Metadata } from "next";
import { ArrowRight, GraduationCap } from "lucide-react";
import Link from "next/link";
import { ChapterCatalog } from "@/components/home/course-chapters";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export const metadata: Metadata = {
  title: "Course Outline",
  description: "The public chapter outline for Living in the IT Era.",
};

export default function CourseOutlinePage() {
  return (
    <>
      <Header />
      <main>
        <section className="portal-muted" style={{ paddingTop: "10rem", paddingBottom: "5rem" }}>
          <div className="container px-3 px-lg-4" style={{ maxWidth: "48rem" }}>
            <p className="section-label mb-3">Course outline</p>
            <h1 className="section-title display-5 mb-0">Six chapters through the IT era.</h1>
            <p className="text-portal-soft mt-4 mb-0" style={{ lineHeight: 1.8 }}>
              This public outline shows the published chapters for the course. Sign in with
              your student account to open readings, activities, and assessments.
            </p>
          </div>
        </section>

        <section className="portal-surface py-5" style={{ paddingBottom: "6rem" }}>
          <div className="container px-3 px-lg-4">
            <ChapterCatalog variant="list" />

            <div className="portal-card mt-5 p-4 p-lg-5 text-center" style={{ background: "var(--portal-primary-soft)", borderColor: "var(--portal-primary-soft-border)" }}>
              <h2 className="fs-5 fw-bold text-portal mb-2">Enrolled in this course?</h2>
              <p className="text-portal-soft small mb-3">
                Sign in to access the full chapter content, or create your student account first.
              </p>
              <div className="d-flex flex-column flex-sm-row justify-content-center gap-2">
                <Link href="/login/student" className="btn btn-portal px-4">
                  <GraduationCap size={15} /> Student Login
                </Link>
                <Link href="/registration" className="btn btn-outline-portal px-4">
                  Create an account <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
