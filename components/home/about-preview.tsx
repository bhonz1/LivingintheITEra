import { ArrowRight, BookOpenCheck, Globe2, MonitorSmartphone, Puzzle } from "lucide-react";
import Link from "next/link";

export function AboutPreview() {
  return (
    <section className="portal-muted py-5" style={{ paddingTop: "5rem", paddingBottom: "6rem" }}>
      <div className="container px-3 px-lg-4">
        <div className="row align-items-center g-5">
          {/* Visual */}
          <div className="col-lg-6">
            <div className="position-relative">
              <div
                className="position-absolute rounded-4"
                style={{
                  inset: "1rem 2rem 1rem 0",
                  background: "linear-gradient(135deg, var(--portal-primary-soft), var(--portal-surface))",
                }}
                aria-hidden="true"
              />
              <div className="portal-card position-relative p-4 p-sm-5" style={{ marginLeft: "8%", marginTop: "6%", width: "84%" }}>
                <div className="d-flex align-items-center justify-content-between pb-3 border-bottom portal-border">
                  <div className="d-flex align-items-center gap-3">
                    <span className="icon-tile" style={{ width: "2.5rem", height: "2.5rem", background: "var(--portal-primary)", color: "#fff" }}>
                      <Globe2 size={18} />
                    </span>
                    <div>
                      <p className="fw-bold text-portal mb-0 small">Digital life lab</p>
                      <p className="text-portal-faint mb-0" style={{ fontSize: "0.75rem" }}>
                        Theory meets everyday tech
                      </p>
                    </div>
                  </div>
                  <span
                    className="rounded-pill px-2 py-1 fw-bold"
                    style={{ fontSize: "0.6875rem", background: "var(--portal-primary-soft)", color: "var(--portal-primary-dark)" }}
                  >
                    Active
                  </span>
                </div>

                <div className="row g-3 mt-1">
                  <div className="col-6">
                    <div className="rounded-3 p-3 h-100" style={{ background: "#020617", color: "#fff" }}>
                      <Puzzle size={18} style={{ color: "#fb923c" }} />
                      <p className="fw-bold small mb-1" style={{ marginTop: "1.5rem" }}>
                        Practice skills
                      </p>
                      <p className="mb-0" style={{ fontSize: "0.75rem", color: "#94a3b8" }}>
                        Work through real scenarios
                      </p>
                    </div>
                  </div>
                  <div className="col-6">
                    <div className="rounded-3 p-3 h-100" style={{ background: "var(--portal-primary-soft)" }}>
                      <BookOpenCheck size={18} style={{ color: "var(--portal-primary-dark)" }} />
                      <p className="fw-bold small text-portal mb-1" style={{ marginTop: "1.5rem" }}>
                        Learn concepts
                      </p>
                      <p className="text-portal-soft mb-0" style={{ fontSize: "0.75rem" }}>
                        Master the why behind tech
                      </p>
                    </div>
                  </div>
                </div>

                <div className="portal-card p-3 mt-3" style={{ boxShadow: "none" }}>
                  <div className="d-flex align-items-center justify-content-between" style={{ fontSize: "0.75rem" }}>
                    <span className="fw-bold text-portal-soft">Digital confidence</span>
                    <span className="fw-bold" style={{ color: "var(--portal-primary-dark)" }}>Growing</span>
                  </div>
                  <div className="progress mt-2" style={{ height: "0.5rem" }}>
                    <div className="progress-bar bg-accent" style={{ width: "72%" }} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="col-lg-6">
            <h2 className="section-title display-6 mb-0">
              Where everyday technology becomes understanding.
            </h2>
            <p className="text-portal-soft mt-4 mb-0" style={{ lineHeight: 1.8 }}>
              Living in the IT Era is an introductory course that examines how information
              technology shapes the way we communicate, learn, work, and live — from the
              devices in our pockets to the systems running entire industries.
            </p>
            <p className="text-portal-soft small mt-3 mb-0" style={{ lineHeight: 1.8 }}>
              Each chapter pairs core concepts with practical activities, so students don't
              just learn about technology — they learn to use it thoughtfully, safely, and
              responsibly.
            </p>
            <Link
              href="/about"
              className="d-inline-flex align-items-center gap-2 mt-4 fw-bold small"
              style={{ color: "var(--portal-primary-dark)" }}
            >
              Learn more about the course <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
