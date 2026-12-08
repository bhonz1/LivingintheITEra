"use client";

import { BookOpenCheck, CalendarCheck, ClipboardCheck, MonitorSmartphone, type LucideIcon } from "lucide-react";
import { useState } from "react";
import { policies } from "@/lib/constants";

const policyIcons: Record<string, LucideIcon> = {
  A: CalendarCheck,
  B: ClipboardCheck,
  C: BookOpenCheck,
  D: MonitorSmartphone,
};

export function ClassroomPolicies() {
  const [active, setActive] = useState(0);
  const policy = policies[active];
  const Icon = policyIcons[policy.letter] ?? BookOpenCheck;

  return (
    <section className="portal-muted py-5" style={{ paddingTop: "5rem", paddingBottom: "6rem" }}>
      <div className="container px-3 px-lg-4" style={{ maxWidth: "62rem" }}>
        <div className="mx-auto text-center" style={{ maxWidth: "42rem" }}>
          <h2 className="section-title display-6 mb-0">Classroom Policies</h2>
          <p className="text-portal-soft mt-4 mb-0" style={{ lineHeight: 1.8 }}>
            Guidelines that keep our class focused, respectful, and productive throughout
            the semester.
          </p>
        </div>

        <div className="portal-card overflow-hidden mt-5">
          {/* Policy tabs */}
          <div
            className="d-flex flex-wrap gap-1 p-2 border-bottom portal-border portal-muted"
            role="tablist"
            aria-label="Classroom policies"
          >
            {policies.map((item, index) => {
              const ItemIcon = policyIcons[item.letter] ?? BookOpenCheck;
              const isActive = index === active;
              return (
                <button
                  key={item.letter}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActive(index)}
                  className="browser-tab portal-focus flex-fill justify-content-center py-2"
                  style={
                    isActive
                      ? { background: "var(--portal-primary)", color: "#fff", boxShadow: "0 6px 16px rgba(234,88,12,.22)" }
                      : undefined
                  }
                >
                  <ItemIcon size={15} />
                  <span className="d-none d-sm-inline">{item.title}</span>
                  <span className="d-sm-none">{item.letter}</span>
                </button>
              );
            })}
          </div>

          {/* Policy content */}
          <div className="p-4 p-lg-5" role="tabpanel">
            <div className="d-flex align-items-center gap-3 pb-3 border-bottom portal-border">
              <span className="policy-letter">
                <Icon size={17} />
              </span>
              <div>
                <h3 className="fs-6 fw-bold text-portal mb-0">{policy.title}</h3>
                <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
                  Policy {policy.letter} of {String.fromCharCode(64 + policies.length)}
                </p>
              </div>
              <div className="ms-auto d-flex gap-1">
                {policies.map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setActive(index)}
                    aria-label={`Go to policy ${policies[index].letter}`}
                    className="portal-focus border-0 rounded-pill p-0"
                    style={{
                      width: index === active ? "1.25rem" : "0.375rem",
                      height: "0.375rem",
                      background: index === active ? "var(--portal-primary)" : "var(--portal-border)",
                      transition: "all 200ms ease",
                    }}
                  />
                ))}
              </div>
            </div>

            <ol className="d-grid gap-3 mt-4 mb-0 text-portal-soft small" style={{ lineHeight: 1.8, paddingLeft: "1.25rem" }}>
              {policy.items.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
