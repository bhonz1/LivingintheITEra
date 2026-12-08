import { Check } from "lucide-react";
import { features } from "@/lib/constants";

export function Features() {
  return (
    <section className="portal-surface py-5" style={{ paddingTop: "5rem", paddingBottom: "6rem" }}>
      <div className="container px-3 px-lg-4">
        <div style={{ maxWidth: "42rem" }}>
          <h2 className="section-title display-6 mb-0">
            The big ideas behind life in a digital world.
          </h2>
          <p className="text-portal-soft mt-4 mb-0" style={{ lineHeight: 1.8 }}>
            Eight connected themes take you from the basics of how computers work to the
            bigger questions of how technology changes society.
          </p>
        </div>

        <div className="row g-3 mt-5">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div key={feature.number} className="col-sm-6 col-lg-3">
                <div className="portal-card portal-card-hover h-100 p-4">
                  <span className="icon-tile" style={{ width: "2.75rem", height: "2.75rem" }}>
                    <Icon size={20} />
                  </span>
                  <span
                    className="d-block mt-3 fw-bold font-monospace"
                    style={{ fontSize: "0.625rem", color: "var(--portal-primary)" }}
                  >
                    {feature.number}
                  </span>
                  <h3 className="fs-6 fw-bold text-portal mt-1 mb-0">{feature.title}</h3>
                  <p className="text-portal-soft small mt-2 mb-0" style={{ lineHeight: 1.6 }}>
                    {feature.description}
                  </p>
                  <ul className="list-unstyled d-grid gap-2 mt-3 pt-3 mb-0 border-top portal-border">
                    {feature.outcomes.map((outcome) => (
                      <li key={outcome} className="d-flex gap-2" style={{ fontSize: "0.75rem", lineHeight: 1.5 }}>
                        <Check size={14} className="text-accent flex-shrink-0 mt-1" />
                        <span className="text-portal-soft">{outcome}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
