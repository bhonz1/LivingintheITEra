"use client";

import {
  Check,
  Loader2,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

interface AdminRow {
  id: number;
  username: string;
  email: string | null;
  is_active: boolean;
  superadmin: boolean;
  access_level: string[] | null;
  last_login: string | null;
  created_at: string;
  updated_at: string;
}

type LoadState = "loading" | "ready" | "error";

const emptyForm = { username: "", email: "", password: "", isActive: true, superadmin: false, accessLevel: [] as string[] };

function SectionChips({
  sections,
  selected,
  onToggle,
}: {
  sections: string[];
  selected: string[];
  onToggle: (section: string) => void;
}) {
  if (sections.length === 0) {
    return (
      <span className="text-portal-faint" style={{ fontSize: "0.6875rem" }}>
        No sections found — add students with a course &amp; section first.
      </span>
    );
  }
  return (
    <div className="d-flex flex-wrap gap-1">
      {sections.map((section) => {
        const active = selected.includes(section);
        return (
          <button
            type="button"
            key={section}
            onClick={() => onToggle(section)}
            className="rounded-pill border px-2 fw-semibold"
            style={{
              fontSize: "0.625rem",
              paddingTop: "0.2rem",
              paddingBottom: "0.2rem",
              background: active ? "var(--portal-primary-soft)" : "var(--portal-surface)",
              color: active ? "var(--portal-primary-dark)" : "var(--portal-text-soft)",
              borderColor: active ? "var(--portal-primary-soft-border)" : "var(--portal-border)",
              transition: "all 160ms ease",
            }}
          >
            {section}
          </button>
        );
      })}
    </div>
  );
}

export function AdminsManager({ currentAdminId }: { currentAdminId: number }) {
  const [admins, setAdmins] = useState<AdminRow[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [adding, setAdding] = useState(false);
  const [addForm, setAddForm] = useState(emptyForm);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState(emptyForm);

  const [sections, setSections] = useState<string[]>([]);

  const load = useCallback(async () => {
    setLoadState("loading");
    setError(null);
    try {
      const response = await fetch("/api/admins");
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Failed to load admins.");
      setAdmins(result.admins ?? []);
      setLoadState("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load admins.");
      setLoadState("error");
    }
  }, []);

  useEffect(() => {
    void load();
    (async () => {
      try {
        const response = await fetch("/api/students", { cache: "no-store" });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) return;
        const students = (data.students ?? []) as { course_section: string | null }[];
        const unique = new Set<string>(
          students
            .map((s) => s.course_section)
            .filter((v): v is string => !!v),
        );
        setSections([...unique].sort());
      } catch {
        /* section list unavailable — picker shows a hint */
      }
    })();
  }, [load]);

  const toggleSection = (form: "add" | "edit") => (section: string) => {
    const setForm = form === "add" ? setAddForm : setEditForm;
    setForm((p) => ({
      ...p,
      accessLevel: p.accessLevel.includes(section)
        ? p.accessLevel.filter((s) => s !== section)
        : [...p.accessLevel, section],
    }));
  };

  const apiError = async (response: Response, fallback: string) => {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error ?? fallback);
  };

  const createAdmin = async () => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addForm),
      });
      if (!response.ok) await apiError(response, "Failed to create admin.");
      setAddForm(emptyForm);
      setAdding(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create admin.");
    } finally {
      setBusy(false);
    }
  };

  const updateAdmin = async (id: number) => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/admins/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: editForm.username,
          email: editForm.email || null,
          isActive: editForm.isActive,
          superadmin: editForm.superadmin,
          accessLevel: editForm.accessLevel,
          password: editForm.password || undefined,
        }),
      });
      if (!response.ok) await apiError(response, "Failed to update admin.");
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update admin.");
    } finally {
      setBusy(false);
    }
  };

  const deleteAdmin = async (admin: AdminRow) => {
    if (!window.confirm(`Delete admin "${admin.username}"? This cannot be undone.`)) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/admins/${admin.id}`, { method: "DELETE" });
      if (!response.ok) await apiError(response, "Failed to delete admin.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete admin.");
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (admin: AdminRow) => {
    setEditingId(admin.id);
    setEditForm({ username: admin.username, email: admin.email ?? "", password: "", isActive: admin.is_active, superadmin: admin.superadmin, accessLevel: admin.access_level ?? [] });
  };

  const formatDate = (value: string | null) =>
    value ? new Date(value).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" }) : "—";

  return (
    <div className="portal-card mt-4 p-4 p-lg-5">
      <div className="d-flex align-items-center justify-content-between gap-3 pb-3 border-bottom portal-border">
        <div className="d-flex align-items-center gap-3">
          <span className="icon-tile" style={{ width: "2.75rem", height: "2.75rem" }}>
            <ShieldCheck size={20} />
          </span>
          <div>
            <h2 className="fs-6 fw-bold text-portal mb-0">Admin accounts</h2>
            <p className="text-portal-faint small mb-0">Manage who can access this dashboard.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => { setAdding((v) => !v); setEditingId(null); }}
          className="btn btn-portal btn-sm px-3"
        >
          {adding ? <X size={14} /> : <Plus size={14} />} {adding ? "Cancel" : "Add admin"}
        </button>
      </div>

      {error && <div className="portal-alert-error mt-3" role="alert">{error}</div>}

      {adding && (
        <div className="row g-2 align-items-end mt-2">
          <div className="col-sm-3">
            <label className="portal-label" htmlFor="add-username">Username</label>
            <input id="add-username" className="portal-input" value={addForm.username} onChange={(e) => setAddForm({ ...addForm, username: e.target.value })} />
          </div>
          <div className="col-sm-4">
            <label className="portal-label" htmlFor="add-email">Email</label>
            <input id="add-email" type="email" className="portal-input" value={addForm.email} onChange={(e) => setAddForm({ ...addForm, email: e.target.value })} />
          </div>
          <div className="col-sm-3">
            <label className="portal-label" htmlFor="add-password">Password</label>
            <input id="add-password" type="password" className="portal-input" placeholder="Min. 8 characters" value={addForm.password} onChange={(e) => setAddForm({ ...addForm, password: e.target.value })} />
          </div>
          <div className="col-sm-2">
            <button type="button" onClick={createAdmin} disabled={busy} className="btn btn-portal w-100">
              {busy ? <Loader2 size={14} className="spin" /> : <Check size={14} />} Save
            </button>
          </div>
          <div className="col-12">
            <div className="form-check form-switch mb-2 d-flex align-items-center gap-2">
              <input
                className="form-check-input"
                type="checkbox"
                role="switch"
                id="add-superadmin"
                checked={addForm.superadmin}
                onChange={(e) => setAddForm({ ...addForm, superadmin: e.target.checked })}
              />
              <label className="form-check-label text-portal-soft" htmlFor="add-superadmin" style={{ fontSize: "0.8125rem" }}>
                Superadmin — full access, can manage other accounts
              </label>
            </div>
            <label className="portal-label">Access level — course &amp; section</label>
            <SectionChips
              sections={sections}
              selected={addForm.accessLevel}
              onToggle={toggleSection("add")}
            />
            <p className="text-portal-faint mb-0 mt-1" style={{ fontSize: "0.625rem" }}>
              Leave all unselected to allow every section.
            </p>
          </div>
        </div>
      )}

      {loadState === "loading" && (
        <div className="d-flex align-items-center justify-content-center gap-2 py-5 text-portal-faint small">
          <Loader2 size={15} className="spin" /> Loading admins...
        </div>
      )}

      {loadState === "error" && !error && (
        <p className="text-portal-soft small text-center py-4 mb-0">Could not load admin accounts.</p>
      )}

      {loadState === "ready" && (
        <div className="table-responsive mt-3">
          <table className="table align-middle mb-0" style={{ fontSize: "0.8125rem" }}>
            <thead>
              <tr className="text-portal-faint" style={{ fontSize: "0.6875rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                <th>Username</th>
                <th>Email</th>
                <th>Access level</th>
                <th>Status</th>
                <th>Last login</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {admins.map((admin) =>
                editingId === admin.id ? (
                  <tr key={admin.id}>
                    <td><input className="portal-input py-1" value={editForm.username} onChange={(e) => setEditForm({ ...editForm, username: e.target.value })} /></td>
                    <td><input className="portal-input py-1" value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} /></td>
                    <td style={{ minWidth: "10rem" }}>
                      <SectionChips
                        sections={sections}
                        selected={editForm.accessLevel}
                        onToggle={toggleSection("edit")}
                      />
                    </td>
                    <td>
                      <div className="form-check form-switch mb-1 d-flex align-items-center gap-2">
                        <input className="form-check-input" type="checkbox" role="switch" checked={editForm.isActive} onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })} aria-label="Active" />
                        <span className="text-portal-faint" style={{ fontSize: "0.6875rem" }}>Active</span>
                      </div>
                      <div className="form-check form-switch mb-0 d-flex align-items-center gap-2">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          role="switch"
                          checked={editForm.superadmin}
                          disabled={admin.id === currentAdminId}
                          title={admin.id === currentAdminId ? "You cannot change your own superadmin access" : "Superadmin"}
                          onChange={(e) => setEditForm({ ...editForm, superadmin: e.target.checked })}
                          aria-label="Superadmin"
                        />
                        <span className="text-portal-faint" style={{ fontSize: "0.6875rem" }}>Superadmin</span>
                      </div>
                    </td>
                    <td>
                      <input type="password" className="portal-input py-1" placeholder="New password (optional)" value={editForm.password} onChange={(e) => setEditForm({ ...editForm, password: e.target.value })} />
                    </td>
                    <td className="text-end">
                      <button type="button" onClick={() => updateAdmin(admin.id)} disabled={busy} className="btn btn-portal btn-sm me-1" aria-label="Save">
                        {busy ? <Loader2 size={13} className="spin" /> : <Check size={13} />}
                      </button>
                      <button type="button" onClick={() => setEditingId(null)} className="btn btn-outline-portal btn-sm" aria-label="Cancel">
                        <X size={13} />
                      </button>
                    </td>
                  </tr>
                ) : (
                  <tr key={admin.id}>
                    <td className="fw-bold text-portal">
                      {admin.username}
                      {admin.superadmin && (
                        <span
                          className="topic-chip ms-2"
                          style={{ fontSize: "0.5625rem", background: "var(--portal-primary-soft)", color: "var(--portal-primary-dark)", borderColor: "var(--portal-primary-soft-border)" }}
                        >
                          Superadmin
                        </span>
                      )}
                      {admin.id === currentAdminId && (
                        <span className="topic-chip ms-2" style={{ fontSize: "0.5625rem" }}>you</span>
                      )}
                    </td>
                    <td className="text-portal-soft">{admin.email ?? "—"}</td>
                    <td>
                      {admin.access_level && admin.access_level.length > 0 ? (
                        <div className="d-flex flex-wrap gap-1">
                          {admin.access_level.map((section) => (
                            <span key={section} className="topic-chip" style={{ fontSize: "0.5625rem" }}>
                              {section}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-portal-faint">All sections</span>
                      )}
                    </td>
                    <td>
                      <span
                        className="rounded-pill px-2 py-1 fw-bold"
                        style={{
                          fontSize: "0.6875rem",
                          background: admin.is_active ? "var(--portal-primary-soft)" : "var(--portal-muted)",
                          color: admin.is_active ? "var(--portal-primary-dark)" : "var(--portal-text-faint)",
                        }}
                      >
                        {admin.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="text-portal-soft">{formatDate(admin.last_login)}</td>
                    <td className="text-end">
                      <button type="button" onClick={() => startEdit(admin)} className="btn btn-outline-portal btn-sm me-1" aria-label={`Edit ${admin.username}`}>
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteAdmin(admin)}
                        disabled={admin.id === currentAdminId}
                        className="btn btn-outline-portal btn-sm text-danger"
                        aria-label={`Delete ${admin.username}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ),
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
