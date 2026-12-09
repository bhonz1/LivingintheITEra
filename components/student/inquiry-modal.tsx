"use client";

import { CheckCircle2, Send, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/utils/supabase/client";

interface InquiryModalProps {
  name: string;
  email: string;
}

export function InquiryModal({ name, email }: InquiryModalProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [senderName, setSenderName] = useState(name);
  const [senderEmail, setSenderEmail] = useState(email);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, [open]);

  const openModal = () => {
    setSubject("");
    setMessage("");
    setError(null);
    setSent(false);
    setOpen(true);
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!isSupabaseConfigured) {
      setError("Supabase is not configured yet.");
      return;
    }
    if (!senderEmail.trim()) {
      setError("An email address is required so your inquiry can be linked to your account.");
      return;
    }

    setSending(true);
    try {
      const supabase = createClient();
      const { error: insertError } = await supabase.from("inquiries").insert({
        name: senderName.trim(),
        email: senderEmail.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });

      if (insertError) {
        setError(
          insertError.message.includes("inquiries")
            ? "The inquiries table is not set up yet. Please try again later."
            : insertError.message,
        );
        return;
      }
      setSent(true);
      router.refresh();
      setTimeout(() => setOpen(false), 1400);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Message could not be sent.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className="btn btn-outline-portal btn-sm px-3 d-inline-flex align-items-center gap-1"
      >
        <Send size={12} />
        New inquiry
      </button>

      {open && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: "rgba(2,6,23,.55)", backdropFilter: "blur(4px)", zIndex: 1050 }}
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="portal-card p-4"
            style={{ maxWidth: "32rem", width: "100%" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between pb-3 border-bottom portal-border">
              <h2 className="fs-6 fw-bold text-portal mb-0">New inquiry</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="theme-toggle portal-focus"
                aria-label="Close"
              >
                <X size={16} style={{ position: "static" }} />
              </button>
            </div>

            {sent ? (
              <div className="portal-alert-success d-flex align-items-start gap-2 mt-3">
                <CheckCircle2 size={16} className="flex-shrink-0 mt-1" />
                <span>
                  Your inquiry was sent — your instructor will get back to you through your
                  email.
                </span>
              </div>
            ) : (
              <form onSubmit={onSubmit}>
                {error && (
                  <div className="portal-alert-error mt-3" role="alert">
                    {error}
                  </div>
                )}
                <div className="row g-3 mt-1">
                  <div className="col-sm-6">
                    <label htmlFor="modal-inquiry-name" className="portal-label">Name</label>
                    <input
                      id="modal-inquiry-name"
                      required
                      className="portal-input"
                      placeholder="Your name"
                      value={senderName}
                      readOnly={!!name}
                      style={name ? { background: "var(--portal-muted)" } : undefined}
                      onChange={(e) => setSenderName(e.target.value)}
                    />
                  </div>
                  <div className="col-sm-6">
                    <label htmlFor="modal-inquiry-email" className="portal-label">Email</label>
                    <input
                      id="modal-inquiry-email"
                      type="email"
                      required
                      className="portal-input"
                      placeholder="you@school.edu.ph"
                      value={senderEmail}
                      readOnly={!!email}
                      style={email ? { background: "var(--portal-muted)" } : undefined}
                      onChange={(e) => setSenderEmail(e.target.value)}
                    />
                  </div>
                  <div className="col-12">
                    <label htmlFor="modal-inquiry-subject" className="portal-label">Subject</label>
                    <input
                      id="modal-inquiry-subject"
                      required
                      className="portal-input"
                      placeholder="What is this about?"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                    />
                  </div>
                  <div className="col-12">
                    <label htmlFor="modal-inquiry-message" className="portal-label">Message</label>
                    <textarea
                      id="modal-inquiry-message"
                      required
                      rows={4}
                      className="portal-input"
                      placeholder="Write your message here..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                  </div>
                </div>
                <div className="d-flex justify-content-end gap-2 mt-4">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="btn btn-ghost-portal btn-sm px-3"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={sending}
                    className="btn btn-portal btn-sm px-4 d-inline-flex align-items-center gap-2"
                  >
                    <Send size={13} />
                    {sending ? "Sending..." : "Send inquiry"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
