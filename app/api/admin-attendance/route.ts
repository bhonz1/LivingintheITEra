import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { adminSessionCookieName, verifyAdminSessionValue } from "@/lib/admin-session";

export const runtime = "nodejs";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;

const getAdminClient = () => {
  if (!supabaseUrl || !secretKey) {
    throw new Error("Missing SUPABASE_SECRET_KEY. Add the secret key from your Supabase dashboard to .env.local.");
  }
  return createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
};

const requireAdminSession = async () => {
  const cookieStore = await cookies();
  return verifyAdminSessionValue(cookieStore.get(adminSessionCookieName)?.value);
};

export async function GET() {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const supabase = getAdminClient();
    const { data, error } = await supabase
      .from("attendance")
      .select("id, student_id, course_section, date, time, status, remarks, created_at, students(full_name, student_number)")
      .order("date", { ascending: false })
      .order("time", { ascending: false });
    if (error) throw error;

    const records = (data ?? []).map((row) => {
      const student = Array.isArray(row.students) ? row.students[0] : row.students;
      return {
        id: row.id,
        student_id: row.student_id,
        course_section: row.course_section,
        date: row.date,
        time: row.time,
        status: row.status,
        remarks: row.remarks,
        created_at: row.created_at,
        student_name: student?.full_name ?? "Unknown student",
        student_number: student?.student_number ?? "",
      };
    });

    return NextResponse.json({ records });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load attendance.";
    return NextResponse.json(
      {
        error: message.includes("attendance")
          ? `${message} — run SUPABASE_ATTENDANCE_SETUP.sql in the Supabase SQL Editor.`
          : message,
      },
      { status: 500 },
    );
  }
}

const allowedStatuses = new Set(["present", "late", "absent", "excused"]);

export async function POST(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: {
    date?: string;
    time?: string;
    records?: { student_id?: number; status?: string; remarks?: string | null }[];
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const date = typeof body.date === "string" ? body.date.trim() : "";
  const time = typeof body.time === "string" ? body.time.trim() : "";
  const entries = Array.isArray(body.records) ? body.records : [];

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json({ error: "A valid date is required." }, { status: 400 });
  }
  if (!/^\d{2}:\d{2}/.test(time)) {
    return NextResponse.json({ error: "A valid time is required." }, { status: 400 });
  }
  if (entries.length === 0) {
    return NextResponse.json({ error: "No attendance records provided." }, { status: 400 });
  }
  for (const entry of entries) {
    if (typeof entry.student_id !== "number" || !allowedStatuses.has(entry.status ?? "")) {
      return NextResponse.json(
        { error: "Each record needs a student and a valid status." },
        { status: 400 },
      );
    }
  }

  try {
    const supabase = getAdminClient();
    const studentIds = [...new Set(entries.map((entry) => entry.student_id as number))];

    const { data: students, error: studentsError } = await supabase
      .from("students")
      .select("id, course_section")
      .in("id", studentIds);
    if (studentsError) throw studentsError;
    const sectionById = new Map((students ?? []).map((s) => [s.id, s.course_section]));

    for (const studentId of studentIds) {
      if (!sectionById.has(studentId)) {
        return NextResponse.json(
          { error: "One or more students were not found." },
          { status: 400 },
        );
      }
    }

    const { data: existing, error: existingError } = await supabase
      .from("attendance")
      .select("id, student_id")
      .eq("date", date)
      .eq("time", time)
      .in("student_id", studentIds);
    if (existingError) throw existingError;
    const existingIdByStudent = new Map((existing ?? []).map((row) => [row.student_id, row.id]));

    const updates: Record<string, unknown>[] = [];
    const inserts: Record<string, unknown>[] = [];
    for (const entry of entries) {
      const studentId = entry.student_id as number;
      const row = {
        student_id: studentId,
        course_section: sectionById.get(studentId),
        date,
        time,
        status: entry.status,
        remarks: entry.remarks?.trim() ? entry.remarks.trim() : null,
      };
      const existingId = existingIdByStudent.get(studentId);
      if (existingId) updates.push({ id: existingId, ...row });
      else inserts.push(row);
    }

    if (updates.length > 0) {
      const { error } = await supabase.from("attendance").upsert(updates);
      if (error) throw error;
    }
    if (inserts.length > 0) {
      const { error } = await supabase.from("attendance").insert(inserts);
      if (error) throw error;
    }

    return NextResponse.json({ saved: updates.length + inserts.length });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to save attendance.";
    return NextResponse.json(
      {
        error: message.includes("attendance")
          ? `${message} — run SUPABASE_ATTENDANCE_SETUP.sql in the Supabase SQL Editor.`
          : message,
      },
      { status: 500 },
    );
  }
}

const allowedRemarks = new Set([
  "with Admission Slip",
  "without Admission Slip",
  "Not Applicable",
]);

export async function PATCH(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: { id?: number; remarks?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (typeof body.id !== "number" || !allowedRemarks.has(body.remarks ?? "")) {
    return NextResponse.json(
      { error: "A valid record and remarks value are required." },
      { status: 400 },
    );
  }

  try {
    const supabase = getAdminClient();
    const { error } = await supabase
      .from("attendance")
      .update({ remarks: body.remarks })
      .eq("id", body.id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to update remarks.";
    return NextResponse.json(
      {
        error: message.includes("attendance")
          ? `${message} — run SUPABASE_ATTENDANCE_SETUP.sql in the Supabase SQL Editor.`
          : message,
      },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: { ids?: number[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const ids = Array.isArray(body.ids) ? body.ids.filter((id) => typeof id === "number") : [];
  if (ids.length === 0) {
    return NextResponse.json({ error: "No records selected for deletion." }, { status: 400 });
  }

  try {
    const supabase = getAdminClient();
    const { error } = await supabase.from("attendance").delete().in("id", ids);
    if (error) throw error;
    return NextResponse.json({ deleted: ids.length });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to delete attendance.";
    return NextResponse.json(
      {
        error: message.includes("attendance")
          ? `${message} — run SUPABASE_ATTENDANCE_SETUP.sql in the Supabase SQL Editor.`
          : message,
      },
      { status: 500 },
    );
  }
}
