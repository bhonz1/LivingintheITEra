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
      .from("student_chapter_progress")
      .select(
        "id, student_id, chapter_id, completed_lessons, survey_response, essay_answer, score, completed_at, updated_at, students(full_name, student_number, course_section), chapter_settings(title)",
      )
      .order("updated_at", { ascending: false });
    if (error) throw error;

    const records = (data ?? []).map((row) => {
      const student = Array.isArray(row.students) ? row.students[0] : row.students;
      const chapter = Array.isArray(row.chapter_settings) ? row.chapter_settings[0] : row.chapter_settings;
      return {
        id: row.id,
        student_id: row.student_id,
        chapter_id: row.chapter_id,
        completed_lessons: row.completed_lessons ?? [],
        survey_response: row.survey_response,
        essay_answer: row.essay_answer,
        score: row.score,
        completed_at: row.completed_at,
        updated_at: row.updated_at,
        student_name: student?.full_name ?? "Unknown student",
        student_number: student?.student_number ?? "",
        course_section: student?.course_section ?? "",
        chapter_title: chapter?.title ?? `Chapter ${row.chapter_id}`,
      };
    });

    return NextResponse.json({ records });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load records." },
      { status: 500 },
    );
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
  if (score !== null && score !== undefined && (typeof score !== "number" || !Number.isFinite(score) || score < 0 || score > 100)) {
    return NextResponse.json({ error: "Score must be a number from 0 to 100." }, { status: 400 });
  }

  try {
    const supabase = getAdminClient();
    const { error } = await supabase
      .from("student_chapter_progress")
      .update({ score: score ?? null, updated_at: new Date().toISOString() })
      .eq("id", recordId);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save score." },
      { status: 500 },
    );
  }
}
