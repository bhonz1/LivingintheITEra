"use client";

import { CheckCircle2, Send } from "lucide-react";
import { useState } from "react";
import { createClient, isSupabaseConfigured } from "@/utils/supabase/client";

export function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const update =
    (field: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!isSupabaseConfigured) {
      setError("Supabase is not configured yet. Add your project keys to .env.local.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: insertError } = await supabase.from("inquiries").insert({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });

      if (insertError) {
        setError(
          insertError.message.includes("inquiries")
            ? "The inquiries table is not set up yet. Please try again later."
            : insertError.message,
        );
        return;
      }
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Message could not be sent.");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="portal-alert-success d-flex align-items-start gap-2">
        <CheckCircle2 size={16} className="flex-shrink-0 mt-1" />
        <span>
          Thanks, {form.name.split(" ")[0] || "there"} — your message was sent. Your instructor
          will get back to you through your email.
        </span>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit}>
      {error && (
        <div className="portal-alert-error mb-3" role="alert">
          {error}
        </div>
      )}
      <div className="row g-3">
        <div className="col-sm-6">
          <label htmlFor="contact-name" className="portal-label">Name</label>
          <input id="contact-name" required className="portal-input" placeholder="Your name" value={form.name} onChange={update("name")} />
        </div>
        <div className="col-sm-6">
          <label htmlFor="contact-email" className="portal-label">Email</label>
          <input id="contact-email" type="email" required className="portal-input" placeholder="you@school.edu.ph" value={form.email} onChange={update("email")} />
        </div>
        <div className="col-12">
          <label htmlFor="contact-subject" className="portal-label">Subject</label>
          <input id="contact-subject" required className="portal-input" placeholder="What is this about?" value={form.subject} onChange={update("subject")} />
        </div>
        <div className="col-12">
          <label htmlFor="contact-message" className="portal-label">Message</label>
          <textarea id="contact-message" required rows={5} className="portal-input" placeholder="Write your message here..." value={form.message} onChange={update("message")} />
        </div>
      </div>
      <button type="submit" disabled={loading} className="btn btn-portal mt-4 px-4 py-2">
        <Send size={15} />
        {loading ? "Sending..." : "Send Message"}
      </button>
    </form>
  );
}
