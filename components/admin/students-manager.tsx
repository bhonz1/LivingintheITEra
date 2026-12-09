"use client";

import {
  Activity,
  Check,
  ChevronDown,
  Layers,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

interface StudentRow {
  id: number;
  full_name: string;
  student_number: string;
  course_section: string;
  email: string;
  is_active: boolean;
  last_login: string | null;
  created_at: string;
}

type LoadState = "loading" | "ready" | "error";

function FilterSelect({
  icon: Icon,
  label,
  value,
  options,
  onChange,
  ariaLabel,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  ariaLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, []);

  const current = options.find((o) => o.value === value) ?? options[0];

  return (
    <div className="position-relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        className="portal-focus d-flex align-items-center gap-2 w-100 border portal-border rounded-3 px-3 text-start"
        style={{
          height: "3.05rem",
          background: "var(--portal-surface)",
          boxShadow: "var(--portal-shadow-sm)",
        }}
      >
        <Icon size={15} className="text-accent flex-shrink-0" />
        <span className="min-w-0 flex-fill">
          <span className="d-block text-portal-faint" style={{ fontSize: "0.625rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            {label}
          </span>
          <span className="d-block text-portal fw-semibold text-truncate" style={{ fontSize: "0.8125rem" }}>
            {current?.label}
          </span>
        </span>
        <ChevronDown
          size={15}
          className="text-portal-faint flex-shrink-0"
          style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform 160ms ease" }}
        />
      </button>

      {open && (
        <div
          role="listbox"
          className="portal-card position-absolute start-0 end-0 mt-2 p-1"
          style={{ zIndex: 1040, maxHeight: "16rem", overflowY: "auto" }}
        >
          {options.map((option) => {
            const isCurrent = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isCurrent}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className="portal-focus d-flex align-items-center gap-2 w-100 border-0 rounded-2 px-3 py-2 text-start"
                style={{
                  background: isCurrent ? "var(--portal-primary-soft)" : "transparent",
                  color: isCurrent ? "var(--portal-primary-dark)" : "var(--portal-text-soft)",
                  fontSize: "0.8125rem",
                  fontWeight: isCurrent ? 700 : 500,
                }}
              >
                <span className="flex-fill">{option.label}</span>
                {isCurrent && <Check size={14} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const emptyForm = {
  fullName: "",
  studentNumber: "",
  courseSection: "",
  email: "",
  password: "",
  isActive: false,
};

export function StudentsManager() {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [adding, setAdding] = useState(false);
  const [addForm, setAddForm] = useState(emptyForm);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState(emptyForm);

  const [search, setSearch] = useState("");
  const [sectionFilter, setSectionFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const sections = [...new Set(students.map((s) => s.course_section))].sort();

  const query = search.trim().toLowerCase();
  const filtered = students
    .filter((s) => {
      const matchesSearch =
        !query ||
        s.full_name.toLowerCase().includes(query) ||
        s.student_number.toLowerCase().includes(query);
      const matchesSection = sectionFilter === "all" || s.course_section === sectionFilter;
      const matchesStatus =
        statusFilter === "all" || (statusFilter === "active") === s.is_active;
      return matchesSearch && matchesSection && matchesStatus;
    })
    .sort((a, b) => a.full_name.localeCompare(b.full_name, undefined, { sensitivity: "base" }));

  const filteredIds = filtered.map((s) => s.id);
  const allFilteredSelected =
    filteredIds.length > 0 && filteredIds.every((id) => selected.has(id));

  const toggleSelectAll = () => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (allFilteredSelected) filteredIds.forEach((id) => next.delete(id));
      else filteredIds.forEach((id) => next.add(id));
      return next;
    });
  };

  const toggleSelect = (id: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const load = useCallback(async () => {
    setLoadState("loading");
    setError(null);
    try {
      const response = await fetch("/api/students");
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Failed to load students.");
      setStudents(result.students ?? []);
      setLoadState("ready");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load students.");
      setLoadState("error");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!adding) return;
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAdding(false);
    };
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, [adding]);

  const apiError = async (response: Response, fallback: string) => {
    const result = await response.json().catch(() => ({}));
    throw new Error(result.error ?? fallback);
  };

  const createStudent = async () => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addForm),
      });
      if (!response.ok) await apiError(response, "Failed to create student.");
      setAddForm(emptyForm);
      setAdding(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create student.");
    } finally {
      setBusy(false);
    }
  };

  const updateStudent = async (id: number) => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/students/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: editForm.fullName,
          studentNumber: editForm.studentNumber,
          courseSection: editForm.courseSection,
          email: editForm.email,
          isActive: editForm.isActive,
          password: editForm.password || undefined,
        }),
      });
      if (!response.ok) await apiError(response, "Failed to update student.");
      setEditingId(null);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update student.");
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (student: StudentRow) => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/students/${student.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !student.is_active }),
      });
      if (!response.ok) await apiError(response, "Failed to update student.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update student.");
    } finally {
      setBusy(false);
    }
  };

  const bulkAction = async (action: "activate" | "deactivate" | "delete") => {
    const ids = [...selected];
    if (ids.length === 0) return;
    if (action === "delete" && !window.confirm(`Delete ${ids.length} selected student(s)? This cannot be undone.`)) return;
    setBusy(true);
    setError(null);
    try {
      await Promise.all(
        ids.map(async (id) => {
          const response =
            action === "delete"
              ? await fetch(`/api/students/${id}`, { method: "DELETE" })
              : await fetch(`/api/students/${id}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ isActive: action === "activate" }),
                });
          if (!response.ok) await apiError(response, "Bulk action failed.");
        }),
      );
      setSelected(new Set());
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Bulk action failed.");
    } finally {
      setBusy(false);
    }
  };

  const deleteStudent = async (student: StudentRow) => {
    if (!window.confirm(`Delete student "${student.full_name}"? This cannot be undone.`)) return;
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/students/${student.id}`, { method: "DELETE" });
      if (!response.ok) await apiError(response, "Failed to delete student.");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete student.");
    } finally {
      setBusy(false);
    }
  };

  const startEdit = (student: StudentRow) => {
    setEditingId(student.id);
    setEditForm({
      fullName: student.full_name,
      studentNumber: student.student_number,
      courseSection: student.course_section,
      email: student.email,
      password: "",
      isActive: student.is_active,
    });
  };

  const formatDate = (value: string | null) =>
    value
      ? new Date(value).toLocaleDateString("en-PH", { month: "short", day: "numeric", year: "numeric" })
      : "—";

  return (
    <div className="portal-card mt-4 p-4 p-lg-5">
      <div className="d-flex align-items-center justify-content-between gap-3 pb-3 border-bottom portal-border">
        <div className="d-flex align-items-center gap-3">
          <span className="icon-tile" style={{ width: "2.75rem", height: "2.75rem" }}>
            <Users size={20} />
          </span>
          <div>
            <h2 className="fs-6 fw-bold text-portal mb-0">Student accounts</h2>
            <p className="text-portal-faint small mb-0">
              {loadState === "ready" ? `${students.length} registered` : "Manage registered students."}
            </p>
          </div>
        </div>
        <div className="d-flex gap-2">
          <button
            type="button"
            onClick={() => void load()}
            disabled={loadState === "loading"}
            className="btn btn-outline-portal btn-sm px-3"
            aria-label="Refresh students"
          >
            <RefreshCw size={14} className={loadState === "loading" ? "spin" : ""} /> Refresh
          </button>
          <button
            type="button"
            onClick={() => { setAdding(true); setEditingId(null); setError(null); }}
            className="btn btn-portal btn-sm px-3"
          >
            <Plus size={14} /> Add student
          </button>
        </div>
      </div>

      {error && <div className="portal-alert-error mt-3" role="alert">{error}</div>}

      {adding && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: "rgba(2,6,23,.55)", backdropFilter: "blur(4px)", zIndex: 1050 }}
          onClick={() => setAdding(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-student-title"
        >
          <div
            className="portal-card p-4 p-lg-5"
            style={{ maxWidth: "34rem", width: "100%" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex align-items-center justify-content-between pb-3 border-bottom portal-border">
              <div className="d-flex align-items-center gap-3">
                <span className="icon-tile" style={{ width: "2.5rem", height: "2.5rem" }}>
                  <Plus size={18} />
                </span>
                <div>
                  <h2 id="add-student-title" className="fs-6 fw-bold text-portal mb-0">Add student</h2>
                  <p className="text-portal-faint mb-0" style={{ fontSize: "0.6875rem" }}>
                    New accounts start inactive until activated.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAdding(false)}
                className="theme-toggle portal-focus"
                aria-label="Close"
              >
                <X size={16} style={{ position: "static" }} />
              </button>
            </div>

            {error && <div className="portal-alert-error mt-3" role="alert">{error}</div>}

            <div className="row g-3 mt-1">
              <div className="col-12">
                <label className="portal-label" htmlFor="add-name">Full name</label>
                <input
                  id="add-name"
                  className="portal-input"
                  style={{ textTransform: "uppercase" }}
                  placeholder="JUAN A. DELA CRUZ"
                  value={addForm.fullName}
                  onChange={(e) => setAddForm({ ...addForm, fullName: e.target.value.toUpperCase() })}
                />
              </div>
              <div className="col-sm-6">
                <label className="portal-label" htmlFor="add-number">Student #</label>
                <input
                  id="add-number"
                  className="portal-input"
                  pattern="\d{3}-\d{4}"
                  title="Student ID must be in the format 241-1234."
                  placeholder="241-1234"
                  value={addForm.studentNumber}
                  onChange={(e) => setAddForm({ ...addForm, studentNumber: e.target.value })}
                />
              </div>
              <div className="col-sm-6">
                <label className="portal-label" htmlFor="add-section">Section</label>
                <input
                  id="add-section"
                  className="portal-input"
                  placeholder="BSIT 1-A"
                  value={addForm.courseSection}
                  onChange={(e) => setAddForm({ ...addForm, courseSection: e.target.value })}
                />
              </div>
              <div className="col-12">
                <label className="portal-label" htmlFor="add-email">Email</label>
                <input
                  id="add-email"
                  type="email"
                  className="portal-input"
                  placeholder="you@nvsu.edu.ph"
                  value={addForm.email}
                  onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
                />
              </div>
              <div className="col-12">
                <label className="portal-label" htmlFor="add-password">Password</label>
                <input
                  id="add-password"
                  type="password"
                  className="portal-input"
                  placeholder="Min. 8 characters"
                  value={addForm.password}
                  onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
                />
              </div>
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button type="button" onClick={() => setAdding(false)} className="btn btn-outline-portal px-4">
                Cancel
              </button>
              <button type="button" onClick={createStudent} disabled={busy} className="btn btn-portal px-4">
                {busy ? <Loader2 size={14} className="spin" /> : <Check size={14} />} Save student
              </button>
            </div>
          </div>
        </div>
      )}

      {loadState === "loading" && (
        <div className="d-flex align-items-center justify-content-center gap-2 py-5 text-portal-faint small">
          <Loader2 size={15} className="spin" /> Loading students...
        </div>
      )}

      {loadState === "ready" && students.length === 0 && (
        <p className="text-portal-soft small text-center py-5 mb-0">
          No students registered yet.
        </p>
      )}

      {loadState === "ready" && students.length > 0 && (
        <>
          {/* Search + filters */}
          <div className="row g-2 mt-2">
            <div className="col-md-6">
              <div className="position-relative">
                <Search
                  size={15}
                  className="position-absolute text-portal-faint"
                  style={{ left: "0.9rem", top: "50%", transform: "translateY(-50%)" }}
                />
                <input
                  type="search"
                  className="portal-input"
                  style={{ paddingLeft: "2.4rem" }}
                  placeholder="Search by full name or student #..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search students"
                />
              </div>
            </div>
            <div className="col-md-3">
              <FilterSelect
                icon={Layers}
                label="Section"
                value={sectionFilter}
                ariaLabel="Filter by section"
                onChange={setSectionFilter}
                options={[
                  { value: "all", label: "All sections" },
                  ...sections.map((section) => ({ value: section, label: section })),
                ]}
              />
            </div>
            <div className="col-md-3">
              <FilterSelect
                icon={Activity}
                label="Status"
                value={statusFilter}
                ariaLabel="Filter by status"
                onChange={setStatusFilter}
                options={[
                  { value: "all", label: "All statuses" },
                  { value: "active", label: "Active" },
                  { value: "inactive", label: "Inactive" },
                ]}
              />
            </div>
          </div>

          {/* Bulk actions */}
          {selected.size > 0 && (
            <div className="d-flex flex-wrap align-items-center gap-2 mt-3 portal-muted rounded-3 px-3 py-2">
              <span className="fw-bold text-portal" style={{ fontSize: "0.8125rem" }}>
                {selected.size} selected
              </span>
              <div className="ms-auto d-flex gap-2">
                <button type="button" onClick={() => bulkAction("activate")} disabled={busy} className="btn btn-portal btn-sm px-3">
                  Activate
                </button>
                <button type="button" onClick={() => bulkAction("deactivate")} disabled={busy} className="btn btn-outline-portal btn-sm px-3">
                  Deactivate
                </button>
                <button type="button" onClick={() => bulkAction("delete")} disabled={busy} className="btn btn-outline-portal btn-sm px-3 text-danger">
                  <Trash2 size={13} /> Delete
                </button>
              </div>
            </div>
          )}

          <div className="table-responsive mt-3">
          <table className="table align-middle mb-0" style={{ fontSize: "0.8125rem" }}>
            <thead>
              <tr className="text-portal-faint" style={{ fontSize: "0.6875rem", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                <th style={{ width: "2.25rem" }}>
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={allFilteredSelected}
                    onChange={toggleSelectAll}
                    aria-label="Select all students"
                  />
                </th>
                <th>Full name</th>
                <th>Student #</th>
                <th>Section</th>
                <th>Email</th>
                <th>Status</th>
                <th>Last login</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((student) =>
                editingId === student.id ? (
                  <tr key={student.id}>
                    <td />
                    <td>
                      <input
                        className="portal-input py-1"
                        style={{ textTransform: "uppercase" }}
                        value={editForm.fullName}
                        onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value.toUpperCase() })}
                      />
                    </td>
                    <td>
                      <input
                        className="portal-input py-1"
                        pattern="\d{3}-\d{4}"
                        title="Student ID must be in the format 241-1234."
                        placeholder="241-1234"
                        value={editForm.studentNumber}
                        onChange={(e) => setEditForm({ ...editForm, studentNumber: e.target.value })}
                      />
                    </td>
                    <td>
                      <input
                        className="portal-input py-1"
                        value={editForm.courseSection}
                        onChange={(e) => setEditForm({ ...editForm, courseSection: e.target.value })}
                      />
                    </td>
                    <td>
                      <input
                        className="portal-input py-1"
                        value={editForm.email}
                        onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                      />
                    </td>
                    <td>
                      <div className="form-check form-switch mb-0">
                        <input
                          className="form-check-input"
                          type="checkbox"
                          role="switch"
                          checked={editForm.isActive}
                          onChange={(e) => setEditForm({ ...editForm, isActive: e.target.checked })}
                          aria-label="Active"
                        />
                      </div>
                    </td>
                    <td>
                      <input
                        type="password"
                        className="portal-input py-1"
                        placeholder="New password (optional)"
                        value={editForm.password}
                        onChange={(e) => setEditForm({ ...editForm, password: e.target.value })}
                      />
                    </td>
                    <td className="text-end">
                      <button type="button" onClick={() => updateStudent(student.id)} disabled={busy} className="btn btn-portal btn-sm me-1" aria-label="Save">
                        {busy ? <Loader2 size={13} className="spin" /> : <Check size={13} />}
                      </button>
                      <button type="button" onClick={() => setEditingId(null)} className="btn btn-outline-portal btn-sm" aria-label="Cancel">
                        <X size={13} />
                      </button>
                    </td>
                  </tr>
                ) : (
                  <tr key={student.id}>
                    <td>
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={selected.has(student.id)}
                        onChange={() => toggleSelect(student.id)}
                        aria-label={`Select ${student.full_name}`}
                      />
                    </td>
                    <td className="fw-bold text-portal">{student.full_name}</td>
                    <td className="text-portal-soft">{student.student_number}</td>
                    <td className="text-portal-soft">{student.course_section}</td>
                    <td className="text-portal-soft">{student.email}</td>
                    <td>
                      <button
                        type="button"
                        onClick={() => toggleActive(student)}
                        disabled={busy}
                        title={student.is_active ? "Click to deactivate" : "Click to activate"}
                        aria-pressed={student.is_active}
                        className="portal-focus rounded-pill px-2 py-1 fw-bold border-0"
                        style={{
                          fontSize: "0.6875rem",
                          cursor: "pointer",
                          background: student.is_active ? "var(--portal-primary-soft)" : "var(--portal-muted)",
                          color: student.is_active ? "var(--portal-primary-dark)" : "var(--portal-text-faint)",
                          border: `1px solid ${student.is_active ? "var(--portal-primary-soft-border)" : "var(--portal-border)"}`,
                        }}
                      >
                        {student.is_active ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="text-portal-soft">{formatDate(student.last_login)}</td>
                    <td className="text-end">
                      <button type="button" onClick={() => startEdit(student)} className="btn btn-outline-portal btn-sm me-1" aria-label={`Edit ${student.full_name}`}>
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteStudent(student)}
                        className="btn btn-outline-portal btn-sm text-danger"
                        aria-label={`Delete ${student.full_name}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ),
              )}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center text-portal-soft py-5">
                    No students match your search or filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
          </div>
        </>
      )}
    </div>
  );
}
