import type { Metadata } from "next";
import { Clock3, Mail, MapPin } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with the Living in the IT Era course team.",
};

const contactInfo = [
  { icon: Mail, title: "Email", text: "vp_gabayanjr@nvsu.edu.ph", href: "mailto:vp_gabayanjr@nvsu.edu.ph" },
  { icon: MapPin, title: "Office", text: "College of Information Technology Education" },
  { icon: Clock3, title: "Consultation", text: "To Be Posted" },
];

export default function ContactPage() {
  return (
    <>
      <Header />
      <main>
        <section className="portal-muted" style={{ paddingTop: "10rem", paddingBottom: "5rem" }}>
          <div className="container px-3 px-lg-4" style={{ maxWidth: "48rem" }}>
            <p className="section-label mb-3">Contact us</p>
            <h1 className="section-title display-5 mb-0">Questions about the course?</h1>
            <p className="text-portal-soft mt-4 mb-0" style={{ lineHeight: 1.8 }}>
              Send a message using the form below or reach out through the channels listed.
              For account issues, include your student number.
            </p>
          </div>
        </section>

        <section className="portal-surface py-5" style={{ paddingBottom: "6rem" }}>
          <div className="container px-3 px-lg-4" style={{ maxWidth: "62rem" }}>
            <div className="row g-4">
              <div className="col-lg-5">
                <div className="d-grid gap-3">
                  {contactInfo.map((info) => {
                    const Icon = info.icon;
                    return (
                      <div key={info.title} className="portal-card p-4 d-flex gap-3">
                        <span className="icon-tile flex-shrink-0" style={{ width: "2.5rem", height: "2.5rem" }}>
                          <Icon size={18} />
                        </span>
                        <div>
                          <h2 className="fs-6 fw-bold text-portal mb-1">{info.title}</h2>
                          <p className="text-portal-soft small mb-0" style={{ lineHeight: 1.7 }}>
                            {info.href ? (
                              <a href={info.href} className="text-portal-soft" style={{ textDecoration: "none" }}>
                                {info.text}
                              </a>
                            ) : (
                              info.text
                            )}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="col-lg-7">
                <div className="portal-card p-4 p-lg-5">
                  <h2 className="fs-5 fw-bold text-portal mb-3">Send a message</h2>
                  <ContactForm />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
