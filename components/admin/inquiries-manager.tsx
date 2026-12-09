"use client";

import {
  Check,
  Eye,
  Loader2,
  Mail,
  MailOpen,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

interface Inquiry {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

const formatDateTime = (value: string) =>
  new Date(value).toLocaleString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

const emptyForm = { name: "", email: "", subject: "", message: "" };

export function InquiriesManager() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [readFilter, setReadFilter] = useState<"all" | "unread" | "read">("all");
  const [viewing, setViewing] = useState<Inquiry | null>(null);
  const [editing, setEditing] = useState<Inquiry | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoadState("loading");
    setError(null);
    try {
      const response = await fetch("/api/admin-inquiries", { cache: "no-store" });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to load inquiries.");
      setInquiries(result.inquiries ?? []);
      setLoadState("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load inquiries.");
      setLoadState("error");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setViewing(null);
        setEditing(null);
      }
    };
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, []);

  const unreadCount = useMemo(() => inquiries.filter((i) => !i.is_read).length, [inquiries]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return inquiries.filter((inquiry) => {
      if (readFilter === "unread" && inquiry.is_read) return false;
      if (readFilter === "read" && !inquiry.is_read) return false;
      if (!q) return true;
      return (
        inquiry.name.toLowerCase().includes(q) ||
        inquiry.email.toLowerCase().includes(q) ||
        inquiry.subject.toLowerCase().includes(q) ||
        inquiry.message.toLowerCase().includes(q)
      );
    });
  }, [inquiries, query, readFilter]);

  const patchInquiry = async (id: number, updates: Record<string, unknown>) => {
    setBusyId(id);
    setActionError(null);
    try {
      const response = await fetch("/api/admin-inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updates }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to update inquiry.");
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, ...updates } : i)));
      return true;
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to update inquiry.");
      return false;
    } finally {
      setBusyId(null);
    }
  };

  const openInquiry = async (inquiry: Inquiry) => {
    setViewing(inquiry);
    if (!inquiry.is_read) {
      await patchInquiry(inquiry.id, { is_read: true });
      setViewing((prev) => (prev?.id === inquiry.id ? { ...prev, is_read: true } : prev));
    }
  };

  const deleteInquiry = async (inquiry: Inquiry) => {
    const ok = window.confirm(`Delete the inquiry from ${inquiry.name} — "${inquiry.subject}"?`);
    if (!ok) return;
    setBusyId(inquiry.id);
    setActionError(null);
    try {
      const response = await fetch("/api/admin-inquiries", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: inquiry.id }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to delete inquiry.");
      setInquiries((prev) => prev.filter((i) => i.id !== inquiry.id));
      setViewing((prev) => (prev?.id === inquiry.id ? null : prev));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to delete inquiry.");
    } finally {
      setBusyId(null);
    }
  };

  const openEdit = (inquiry: Inquiry) => {
    setForm({ name: inquiry.name, email: inquiry.email, subject: inquiry.subject, message: inquiry.message });
    setFormError(null);
    setEditing(inquiry);
    setViewing(null);
  };

  const saveForm = async () => {
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    };
    if (!payload.name || !payload.email || !payload.subject || !payload.message) {
      setFormError("All fields are required.");
      return;
    }
    setSaving(true);
    setFormError(null);
    try {
      const response = await fetch("/api/admin-inquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editing?.id, ...payload }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error ?? "Failed to save inquiry.");
      setEditing(null);
      await load();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save inquiry.");
    } finally {
      setSaving(false);
    }
  };

  const editModal = (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ background: "rgba(2,6,23,.55)", backdropFilter: "blur(4px)", zIndex: 1050 }}
      onClick={() => setEditing(null)}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="portal-card p-4"
        style={{ maxWidth: "32rem", width: "100%" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="d-flex align-items-center justify-content-between pb-3 border-bottom portal-border">
          <h2 className="fs-6 fw-bold text-portal mb-0">Edit inquiry</h2>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="theme-toggle portal-focus"
            aria-label="Close"
          >
            <X size={16} style={{ position: "static" }} />
          </button>
        </div>
        {formError && <div className="portal-alert-error mt-3" role="alert">{formError}</div>}
        <div className="d-grid gap-3 mt-3">
          <div>
            <label htmlFor="inquiry-name" className="portal-label">Name</label>
            <input id="inquiry-name" className="portal-input" value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} />
          </div>
          <div>
            <label htmlFor="inquiry-email" className="portal-label">Email</label>
            <input id="inquiry-email" type="email" className="portal-input" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
          </div>
          <div>
            <label htmlFor="inquiry-subject" className="portal-label">Subject</label>
            <input id="inquiry-subject" className="portal-input" value={form.subject} onChange={(e) => setForm((p) => ({ ...p, subject: e.target.value }))} />
          </div>
          <div>
            <label htmlFor="inquiry-message" className="portal-label">Message</label>
            <textarea id="inquiry-message" rows={4} className="portal-input" value={form.message} onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))} />
          </div>
        </div>
        <div className="d-flex justify-content-end gap-2 mt-4">
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="btn btn-outline-portal btn-sm px-3"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={saveForm}
            disabled={saving}
            className="btn btn-portal btn-sm px-3"
          >
            {saving ? <Loader2 size={13} className="spin me-1" /> : <Check size={13} className="me-1" />}
            Save changes
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="portal-card overflow-hidden">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 px-4 pt-4 pb-3">
        <div>
          <h2 className="fw-bold text-portal mb-1" style={{ fontSize: "0.9375rem" }}>
            Inquiries
            {unreadCount > 0 && (
              <span
                className="rounded-pill px-2 ms-2 fw-bold"
                style={{ fontSize: "0.625rem", background: "#fef2f2", color: "#b91c1c", border: "1px solid #fecaca" }}
              >
                {unreadCount} unread
              </span>
            )}
          </h2>
          <p className="text-portal-faint mb-0" style={{ fontSize: "0.75rem" }}>
            Messages from the contact form and password reset requests.
          </p>
        </div>
        <div className="d-flex flex-wrap align-items-center gap-2">
          <select
            value={readFilter}
            onChange={(e) => setReadFilter(e.target.value as "all" | "unread" | "read")}
            className="portal-input portal-select"
            style={{ width: "9rem", fontSize: "0.8125rem" }}
            aria-label="Filter by status"
          >
            <option value="all">All</option>
            <option value="unread">Unread</option>
            <option value="read">Read</option>
          </select>
          <div className="position-relative" style={{ width: "13rem" }}>
            <Search
              size={14}
              className="position-absolute top-50 translate-middle-y text-portal-faint"
              style={{ left: "0.875rem" }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search inquiries…"
              className="portal-input"
              style={{ paddingLeft: "2.25rem", fontSize: "0.8125rem" }}
            />
          </div>
          <button
            type="button"
            onClick={() => void load()}
            disabled={loadState === "loading"}
            className="btn btn-outline-portal btn-sm px-3"
            aria-label="Refresh inquiries"
          >
            <RefreshCw size={13} className={loadState === "loading" ? "spin" : ""} /> Refresh
          </button>
        </div>
      </div>

      {actionError && (
        <div className="px-4 pb-3">
          <p className="portal-alert-error mb-0">{actionError}</p>
        </div>
      )}

      {loadState === "loading" && (
        <div className="p-5 text-center">
          <Loader2 size={20} className="spin text-portal-faint" />
          <p className="text-portal-faint small mt-2 mb-0">Loading inquiries…</p>
        </div>
      )}

      {loadState === "error" && (
        <div className="p-5 text-center">
          <p className="portal-alert-error d-inline-block mb-3">{error}</p>
          <div>
            <button type="button" onClick={load} className="btn btn-outline-portal btn-sm">
              Try again
            </button>
          </div>
        </div>
      )}

      {loadState === "ready" && filtered.length === 0 && (
        <div className="p-5 text-center">
          <span className="icon-tile mx-auto" style={{ width: "3rem", height: "3rem" }}>
            <Mail size={22} />
          </span>
          <p className="text-portal-soft small mt-3 mb-0">
            {inquiries.length === 0 ? "No inquiries yet." : "No inquiries match your filters."}
          </p>
        </div>
      )}

      {loadState === "ready" && filtered.length > 0 && (
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead>
              <tr>
                {["Sender", "Subject", "Message", ""].map((head) => (
                  <th
                    key={head}
                    className="text-portal-faint fw-semibold px-4 py-3"
                    style={{ fontSize: "0.6875rem", textTransform: "uppercase", letterSpacing: "0.08em" }}
                  >
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((inquiry) => (
                <tr key={inquiry.id} className="border-top portal-border">
                  <td className="px-4 py-3" style={{ minWidth: "12rem" }}>
                    <p className={`small mb-0 ${inquiry.is_read ? "text-portal-soft" : "fw-bold text-portal"}`}>
                      {inquiry.name}
                    </p>
                    <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
                      {inquiry.email}
                    </p>
                  </td>
                  <td className="px-4 py-3" style={{ minWidth: "12rem", whiteSpace: "nowrap" }}>
                    <p className={`small mb-0 ${inquiry.is_read ? "text-portal-soft" : "fw-bold text-portal"}`}>
                      {inquiry.subject}
                    </p>
                  </td>
                  <td className="px-4 py-3" style={{ minWidth: "16rem", maxWidth: "26rem" }}>
                    <p
                      className="text-portal-soft small mb-0"
                      style={{ lineHeight: 1.6, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}
                    >
                      {inquiry.message}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-end" style={{ whiteSpace: "nowrap" }}>
                    <div className="d-flex justify-content-end gap-1">
                      <button
                        type="button"
                        onClick={() => openInquiry(inquiry)}
                        className="btn btn-outline-portal btn-sm"
                        aria-label={`View inquiry from ${inquiry.name}`}
                      >
                        <Eye size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => patchInquiry(inquiry.id, { is_read: !inquiry.is_read })}
                        disabled={busyId === inquiry.id}
                        className="btn btn-outline-portal btn-sm"
                        aria-label={inquiry.is_read ? "Mark as unread" : "Mark as read"}
                        title={inquiry.is_read ? "Mark as unread" : "Mark as read"}
                      >
                        {inquiry.is_read ? <Mail size={13} /> : <MailOpen size={13} />}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(inquiry)}
                        className="btn btn-outline-portal btn-sm"
                        aria-label={`Edit inquiry from ${inquiry.name}`}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteInquiry(inquiry)}
                        disabled={busyId === inquiry.id}
                        className="btn btn-outline-portal btn-sm"
                        style={{ color: "#dc2626" }}
                        aria-label={`Delete inquiry from ${inquiry.name}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {viewing && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: "rgba(2,6,23,.55)", backdropFilter: "blur(4px)", zIndex: 1050 }}
          onClick={() => setViewing(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="portal-card p-4"
            style={{ maxWidth: "36rem", width: "100%" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between pb-3 border-bottom portal-border">
              <div>
                <h2 className="fs-6 fw-bold text-portal mb-1">{viewing.subject}</h2>
                <p className="text-portal-faint mb-0" style={{ fontSize: "0.75rem" }}>
                  {viewing.name} · {viewing.email} · {formatDateTime(viewing.created_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="theme-toggle portal-focus"
                aria-label="Close"
              >
                <X size={16} style={{ position: "static" }} />
              </button>
            </div>
            <p className="text-portal-soft small mt-3 mb-0" style={{ lineHeight: 1.8, whiteSpace: "pre-wrap" }}>
              {viewing.message}
            </p>
            <div className="d-flex justify-content-end gap-2 mt-4">
              <button
                type="button"
                onClick={() => openEdit(viewing)}
                className="btn btn-outline-portal btn-sm px-3"
              >
                <Pencil size={13} className="me-1" /> Edit
              </button>
              <button
                type="button"
                onClick={() => deleteInquiry(viewing)}
                disabled={busyId === viewing.id}
                className="btn btn-outline-portal btn-sm px-3"
                style={{ color: "#dc2626" }}
              >
                <Trash2 size={13} className="me-1" /> Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {editing && editModal}
    </div>
  );
}
