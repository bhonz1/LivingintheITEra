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

const handleError = (err: unknown, fallback: string) => {
  const message = err instanceof Error ? err.message : fallback;
  return NextResponse.json(
    {
      error: message.includes("student_activity_progress")
        ? `${message} — run SUPABASE_ACTIVITIES_SETUP.sql in the Supabase SQL Editor.`
        : message,
    },
    { status: 500 },
  );
};

export async function GET() {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const supabase = getAdminClient();
    const { data, error } = await supabase
      .from("student_activity_progress")
      .select(
        "id, student_id, activity_id, score, updated_at, students(full_name, student_number, course_section), activities(activity_code, title, chapter_id, total_score, gform_link)",
      )
      .order("updated_at", { ascending: false });
    if (error) throw error;

    const records = (data ?? []).map((row) => {
      const student = Array.isArray(row.students) ? row.students[0] : row.students;
      const activity = Array.isArray(row.activities) ? row.activities[0] : row.activities;
      return {
        id: row.id,
        student_id: row.student_id,
        activity_id: row.activity_id,
        score: row.score,
        updated_at: row.updated_at,
        student_name: student?.full_name ?? "Unknown student",
        student_number: student?.student_number ?? "",
        course_section: student?.course_section ?? "",
        activity_code: activity?.activity_code ?? "",
        activity_title: activity?.title ?? `Activity ${row.activity_id}`,
        chapter_id: activity?.chapter_id ?? null,
        total_score: activity?.total_score ?? null,
        gform_link: activity?.gform_link ?? null,
      };
    });

    return NextResponse.json({ records });
  } catch (err) {
    return handleError(err, "Failed to load activity records.");
  }
}

export async function POST(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: { studentId?: number; activityId?: number; score?: number | null };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const studentId = Number(body.studentId);
  const activityId = Number(body.activityId);
  if (!Number.isInteger(studentId) || studentId <= 0) {
    return NextResponse.json({ error: "A student is required." }, { status: 400 });
  }
  if (!Number.isInteger(activityId) || activityId <= 0) {
    return NextResponse.json({ error: "An activity is required." }, { status: 400 });
  }
  const score = body.score;
  if (score !== null && score !== undefined && (typeof score !== "number" || !Number.isFinite(score) || score < 0)) {
    return NextResponse.json({ error: "Score must be a number greater than or equal to 0." }, { status: 400 });
  }

  try {
    const supabase = getAdminClient();
    const { data: activity } = await supabase
      .from("activities")
      .select("total_score")
      .eq("id", activityId)
      .single();
    if (score !== null && score !== undefined && activity?.total_score != null && score > activity.total_score) {
      return NextResponse.json(
        { error: `Score cannot exceed the activity total (${activity.total_score}).` },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("student_activity_progress")
      .upsert(
        {
          student_id: studentId,
          activity_id: activityId,
          score: score ?? null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "student_id,activity_id" },
      )
      .select("id")
      .single();
    if (error) throw error;
    return NextResponse.json({ ok: true, id: data?.id });
  } catch (err) {
    return handleError(err, "Failed to save score.");
  }
}

export async function PATCH(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: { recordId?: number; score?: number | null };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const recordId = Number(body.recordId);
  if (!Number.isInteger(recordId) || recordId <= 0) {
    return NextResponse.json({ error: "Invalid record." }, { status: 400 });
  }
  const score = body.score;
  if (score !== null && score !== undefined && (typeof score !== "number" || !Number.isFinite(score) || score < 0)) {
    return NextResponse.json({ error: "Score must be a number greater than or equal to 0." }, { status: 400 });
  }

  try {
    const supabase = getAdminClient();
    const { data: row } = await supabase
      .from("student_activity_progress")
      .select("activity_id, activities(total_score)")
      .eq("id", recordId)
      .single();
    const activity = Array.isArray(row?.activities) ? row.activities[0] : row?.activities;
    if (score !== null && score !== undefined && activity?.total_score != null && score > activity.total_score) {
      return NextResponse.json(
        { error: `Score cannot exceed the activity total (${activity.total_score}).` },
        { status: 400 },
      );
    }

    const { error } = await supabase
      .from("student_activity_progress")
      .update({ score: score ?? null, updated_at: new Date().toISOString() })
      .eq("id", recordId);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleError(err, "Failed to save score.");
  }
}
