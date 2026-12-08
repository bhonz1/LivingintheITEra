import type { Metadata } from "next";
import { CalendarCheck, ClipboardCheck, Goal, GraduationCap, Presentation, Target } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export const metadata: Metadata = {
  title: "About",
  description:
    "About Living in the IT Era — a course on how information technology shapes daily life, education, work, and society.",
};

const courseFacts = [
  { icon: GraduationCap, label: "Course type", value: "General Education" },
  { icon: Presentation, label: "Delivery", value: "Face-to-face" },
  { icon: ClipboardCheck, label: "Assessments", value: "Wk 9 Midterm · Wk 18 Finals" },
  { icon: CalendarCheck, label: "Culminating", value: "Wk 17 Skills Challenge" },
];

const pillars = [
  {
    number: "01",
    icon: Target,
    title: "Course Purpose.",
    text: "The course equips non-IT students to make informed, safe, and ethical decisions when using digital technologies in everyday life.",
  },
  {
    number: "02",
    icon: Goal,
    title: "Course Goal.",
    text: "Students will explain how everyday IT systems work, analyze their effects on society, and apply responsible digital practices by planning, conducting, and evaluating the Week 17 GE-IT Digital Skills Challenge.",
  },
  {
    number: "03",
    icon: ClipboardCheck,
    title: "Course Requirements.",
    text: "Students must participate in face-to-face class activities, complete quizzes, case analyses, and performance tasks, take the Week 9 Midterm and Week 18 Final Examinations, and help administer and evaluate the Week 17 culminating activity.",
  },
];

export default function AboutPage() {
  return (
    <>
      <Header />
      <main>
        {/* Hero */}
        <section className="portal-muted" style={{ paddingTop: "10rem", paddingBottom: "5rem" }}>
          <div className="container px-3 px-lg-4">
            <p className="section-label mb-3">About the course</p>
            <div className="row g-5">
              <div className="col-lg-7">
                <h1 className="section-title display-5 mb-0">Living in the IT Era</h1>
                <p className="text-portal-soft mt-4 mb-0" style={{ lineHeight: 1.8, maxWidth: "44rem" }}>
                  Living in the IT Era is a general education course that examines how
                  information technology works and how it shapes everyday life. It covers
                  computer systems, data and file management, information and media literacy,
                  cybersecurity, digital citizenship, and emerging technologies. Students
                  analyze how the Internet of Things, automation, and digital platforms
                  influence culture, social behavior, and access to services. They also
                  examine classroom cases involving the Philippine Intellectual Property Code
                  and the Data Privacy Act of 2012. The course is delivered through
                  face-to-face lectures, discussions, case analyses, and performance tasks,
                  with no scheduled laboratory hours.
                </p>
              </div>
              <div className="col-lg-5">
                <div className="row g-3">
                  {courseFacts.map((fact) => {
                    const Icon = fact.icon;
                    return (
                      <div key={fact.label} className="col-6">
                        <div className="portal-card h-100 p-3">
                          <Icon size={17} className="text-accent" />
                          <p
                            className="text-portal-faint fw-bold text-uppercase mb-1 mt-2"
                            style={{ fontSize: "0.5625rem", letterSpacing: "0.1em" }}
                          >
                            {fact.label}
                          </p>
                          <p className="text-portal fw-bold mb-0" style={{ fontSize: "0.8125rem" }}>
                            {fact.value}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pillars */}
        <section className="portal-surface py-5" style={{ paddingBottom: "6rem" }}>
          <div className="container px-3 px-lg-4">
            <p className="text-portal-faint fw-bold text-uppercase mb-4" style={{ fontSize: "0.6875rem", letterSpacing: "0.2em" }}>
              At a glance
            </p>
            <div className="row g-4">
              {pillars.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div key={pillar.number} className="col-md-4">
                    <div className="portal-card portal-card-hover h-100 p-4 p-lg-5 d-flex flex-column">
                      <div className="d-flex align-items-start justify-content-between">
                        <span className="icon-tile" style={{ width: "2.75rem", height: "2.75rem" }}>
                          <Icon size={20} />
                        </span>
                        <span className="chapter-num" style={{ fontSize: "1.5rem" }}>{pillar.number}</span>
                      </div>
                      <h2 className="fs-5 fw-bold text-portal mt-4 mb-0">{pillar.title}</h2>
                      <p className="text-portal-soft small mt-3 mb-0" style={{ lineHeight: 1.8 }}>
                        {pillar.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
