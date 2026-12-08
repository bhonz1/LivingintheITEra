"use client";

import { CheckCircle2, FileText, ShieldCheck, UserRoundPlus, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";

type PolicyModal = "terms" | "privacy" | null;

function PolicyDialog({
  title,
  icon: Icon,
  onClose,
  children,
}: {
  title: string;
  icon: typeof FileText;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ background: "rgba(2,6,23,.55)", backdropFilter: "blur(4px)", zIndex: 1050 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="portal-card"
        style={{ maxWidth: "42rem", width: "100%", maxHeight: "85vh", display: "flex", flexDirection: "column" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="d-flex align-items-center justify-content-between px-4 py-3 border-bottom portal-border">
          <div className="d-flex align-items-center gap-3">
            <span className="icon-tile" style={{ width: "2.25rem", height: "2.25rem" }}>
              <Icon size={16} />
            </span>
            <h2 className="fs-6 fw-bold text-portal mb-0">{title}</h2>
          </div>
          <button type="button" onClick={onClose} className="theme-toggle portal-focus" aria-label="Close">
            <X size={16} style={{ position: "static" }} />
          </button>
        </div>
        <div className="px-4 py-4 text-portal-soft small" style={{ overflowY: "auto", lineHeight: 1.8 }}>
          {children}
        </div>
        <div className="px-4 py-3 border-top portal-border text-end">
          <button type="button" onClick={onClose} className="btn btn-portal btn-sm px-4">
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
}

function PolicySection({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="mb-4">
      <h3 className="fw-bold text-portal mb-2" style={{ fontSize: "0.8125rem" }}>{title}</h3>
      <ul className="d-grid gap-2 mb-0" style={{ paddingLeft: "1.25rem" }}>
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

export function RegistrationForm() {
  const [form, setForm] = useState({
    fullName: "",
    studentNumber: "",
    courseSection: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [policyModal, setPolicyModal] = useState<PolicyModal>(null);

  useEffect(() => {
    if (!policyModal) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPolicyModal(null);
    };
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, [policyModal]);

  const update = (field: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!form.email.trim().toLowerCase().endsWith("@nvsu.edu.ph")) {
      setError("Please use your official @nvsu.edu.ph email address.");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        setError(result.error ?? "Registration failed.");
        return;
      }
      setDone(true);
    } catch {
      setError("Registration failed. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="text-center mt-4">
        <span className="icon-tile mx-auto" style={{ width: "3rem", height: "3rem" }}>
          <CheckCircle2 size={22} />
        </span>
        <h2 className="fs-6 fw-bold text-portal mt-3 mb-2">Account created</h2>
        <p className="text-portal-soft small">
          Your student account is ready. Sign in to start learning.
        </p>
        <Link href="/login/student" className="btn btn-portal w-100 mt-2 py-2">
          Go to Student Login
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-4">
      {error && (
        <div className="portal-alert-error mb-3" role="alert">
          {error}
        </div>
      )}

      <div className="row g-3">
        <div className="col-12">
          <label htmlFor="reg-name" className="portal-label">Full name</label>
          <input
            id="reg-name"
            type="text"
            required
            autoComplete="name"
            className="portal-input"
            placeholder="JUAN A. DELA CRUZ"
            value={form.fullName}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, fullName: e.target.value.toUpperCase() }))
            }
            style={{ textTransform: "uppercase" }}
          />
        </div>
        <div className="col-sm-6">
          <label htmlFor="reg-student-number" className="portal-label">Student number</label>
          <input
            id="reg-student-number"
            type="text"
            required
            className="portal-input"
            pattern="\d{3}-\d{4}"
            title="Student ID must be in the format 241-1234."
            placeholder="241-1234"
            value={form.studentNumber}
            onChange={update("studentNumber")}
          />
        </div>
        <div className="col-sm-6">
          <label htmlFor="reg-section" className="portal-label">Course &amp; section</label>
          <select
            id="reg-section"
            required
            className="portal-input portal-select"
            value={form.courseSection}
            onChange={update("courseSection")}
          >
            <option value="" disabled>
              Select your section
            </option>
            <option value="BSBA 2A">BSBA 2A</option>
            <option value="BSBA 2B">BSBA 2B</option>
            <option value="BSBA 2C">BSBA 2C</option>
            <option value="BSBA 2H">BSBA 2H</option>
          </select>
        </div>
        <div className="col-12">
          <label htmlFor="reg-email" className="portal-label">Email address</label>
          <input
            id="reg-email"
            type="email"
            required
            autoComplete="email"
            className="portal-input"
            pattern="[^@\s]+@nvsu\.edu\.ph"
            title="Please use your official @nvsu.edu.ph email address."
            placeholder="you@nvsu.edu.ph"
            value={form.email}
            onChange={update("email")}
          />
        </div>
        <div className="col-sm-6">
          <label htmlFor="reg-password" className="portal-label">Password</label>
          <input
            id="reg-password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className="portal-input"
            placeholder="Min. 8 characters"
            value={form.password}
            onChange={update("password")}
          />
        </div>
        <div className="col-sm-6">
          <label htmlFor="reg-confirm" className="portal-label">Confirm password</label>
          <input
            id="reg-confirm"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className="portal-input"
            placeholder="Repeat password"
            value={form.confirmPassword}
            onChange={update("confirmPassword")}
          />
        </div>
      </div>

      <div className="form-check mt-4">
        <input
          id="reg-terms"
          type="checkbox"
          className="form-check-input"
          checked={agreeTerms}
          onChange={(e) => setAgreeTerms(e.target.checked)}
          required
        />
        <label className="form-check-label text-portal-soft" htmlFor="reg-terms" style={{ fontSize: "0.8125rem", lineHeight: 1.6 }}>
          I agree to the{" "}
          <button
            type="button"
            className="border-0 bg-transparent p-0 fw-bold"
            style={{ color: "var(--portal-primary-dark)", textDecoration: "underline" }}
            onClick={() => setPolicyModal("terms")}
          >
            Terms and Conditions
          </button>{" "}
          and the{" "}
          <button
            type="button"
            className="border-0 bg-transparent p-0 fw-bold"
            style={{ color: "var(--portal-primary-dark)", textDecoration: "underline" }}
            onClick={() => setPolicyModal("privacy")}
          >
            Data Privacy Protection policy
          </button>
          , and consent to the processing of my information for this course.
        </label>
      </div>

      <button type="submit" disabled={loading || !agreeTerms} className="btn btn-portal w-100 mt-3 py-2">
        <UserRoundPlus size={15} />
        {loading ? "Creating account..." : "Create Student Account"}
      </button>

      <p className="text-center text-portal-faint mt-3 mb-0" style={{ fontSize: "0.75rem" }}>
        Already registered?{" "}
        <Link href="/login/student" className="fw-bold" style={{ color: "var(--portal-primary-dark)" }}>
          Sign in
        </Link>
      </p>

      {policyModal === "terms" && (
        <PolicyDialog title="Terms and Conditions" icon={FileText} onClose={() => setPolicyModal(null)}>
          <p className="text-portal-faint mb-4" style={{ fontSize: "0.75rem" }}>
            Terms of use for the Living in the IT Era Learning Portal
          </p>
          <PolicySection
            title="1. Acceptance of Terms"
            items={[
              "By creating an account and using this Learning Portal, you agree to these Terms and Conditions. If you do not agree, do not register or use the portal.",
              "These terms apply to all students enrolled in the Living in the IT Era course who access the portal and its services.",
            ]}
          />
          <PolicySection
            title="2. Eligibility and Accounts"
            items={[
              "Registration is open to students officially enrolled in the course, using a valid @nvsu.edu.ph email address and their correct student number.",
              "You are responsible for keeping your password confidential and for all activity under your account. Notify the administrator immediately of any unauthorized use.",
              "Accounts start inactive and are activated by the course administrator. Providing false information may result in denial or removal of access.",
            ]}
          />
          <PolicySection
            title="3. Acceptable Use"
            items={[
              "The portal is for academic purposes only: accessing chapters, activities, assessments, and course records.",
              "You must not share your account, attempt to access other users' accounts or data, disrupt the service, or upload malicious content.",
              "Cheating, plagiarism, and any form of academic dishonesty on portal activities are subject to school disciplinary rules.",
            ]}
          />
          <PolicySection
            title="4. Content and Intellectual Property"
            items={[
              "Course materials on this portal are for your personal, educational use. Do not copy, redistribute, or publish them without permission.",
              "Content you submit must be your own work or properly credited to its sources.",
            ]}
          />
          <PolicySection
            title="5. Service Availability and Changes"
            items={[
              "The portal is provided “as is.” Features, content, and availability may change as the course requires, without prior notice.",
              "The administrator may suspend or deactivate accounts that violate these terms or school policies.",
            ]}
          />
          <PolicySection
            title="6. Contact"
            items={[
              "Questions about these terms may be raised with your instructor or through the Contact Us page.",
            ]}
          />
        </PolicyDialog>
      )}

      {policyModal === "privacy" && (
        <PolicyDialog title="Data Privacy Protection Policy" icon={ShieldCheck} onClose={() => setPolicyModal(null)}>
          <p className="text-portal-faint mb-4" style={{ fontSize: "0.75rem" }}>
            In accordance with Republic Act No. 10173 — the Data Privacy Act of 2012 (Philippines)
          </p>
          <PolicySection
            title="1. Information We Collect"
            items={[
              "Account details: full name, student number, course and section, and @nvsu.edu.ph email address provided during registration.",
              "Security data: your password, stored only as a bcrypt cryptographic hash — never in plain text.",
              "Usage records: sign-in timestamps and course activity needed to administer the class.",
            ]}
          />
          <PolicySection
            title="2. Purpose of Processing"
            items={[
              "Create and manage your student account and authenticate your access to the portal.",
              "Administer course chapters, activities, assessments, and academic records.",
              "Communicate course-related announcements and respond to inquiries.",
              "Processing is based on your consent and the legitimate educational interest of the course, consistent with Section 12 of RA 10173.",
            ]}
          />
          <PolicySection
            title="3. Storage and Security"
            items={[
              "Data is stored in a secured database with row-level access controls; administrative functions require server-side verification.",
              "Access to student records is limited to the course administrator for legitimate academic purposes.",
            ]}
          />
          <PolicySection
            title="4. Sharing and Disclosure"
            items={[
              "Your information is not sold, rented, or shared with third parties for marketing.",
              "Disclosure occurs only when required by law, school policy, or a lawful order of a competent authority.",
            ]}
          />
          <PolicySection
            title="5. Retention"
            items={[
              "Records are retained for the duration of your enrollment in the course and as required by school records policy, after which they are securely disposed of.",
            ]}
          />
          <PolicySection
            title="6. Your Rights as a Data Subject"
            items={[
              "Under RA 10173, you have the right to be informed, to access, correct, or update your personal data, to object to or withdraw consent to processing, and to request erasure or blocking of data, subject to lawful academic record requirements.",
              "You may also lodge a complaint with the National Privacy Commission if you believe your rights have been violated.",
            ]}
          />
          <PolicySection
            title="7. Consent"
            items={[
              "By registering, you freely give your consent to the collection and processing of your information as described in this policy. You may withdraw consent by contacting the administrator, subject to school record-keeping obligations.",
            ]}
          />
        </PolicyDialog>
      )}
    </form>
  );
}
