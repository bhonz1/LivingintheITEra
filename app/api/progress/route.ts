import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { studentSessionCookieName, verifyStudentSessionValue } from "@/lib/student-session";

export const runtime = "nodejs";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;

const getClient = () => {
  if (!supabaseUrl || !secretKey) {
    throw new Error("Missing SUPABASE_SECRET_KEY. Add the secret key to .env.local.");
  }
  return createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
};

const requireStudent = async () => {
  const cookieStore = await cookies();
  return verifyStudentSessionValue(cookieStore.get(studentSessionCookieName)?.value);
};

export async function GET() {
  const student = await requireStudent();
  if (!student) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  try {
    const supabase = getClient();
    const { data, error } = await supabase
      .from("student_chapter_progress")
      .select("chapter_id, completed_lessons, completed_at, essay_answer")
      .eq("student_id", student.id);
    if (error) throw error;
    return NextResponse.json({ progress: data ?? [] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load progress." },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  const student = await requireStudent();
  if (!student) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  let body: { chapterId?: number; completedLessons?: string[] };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const chapterId = Number(body.chapterId);
  if (!Number.isInteger(chapterId) || chapterId <= 0 || !Array.isArray(body.completedLessons)) {
    return NextResponse.json({ error: "Chapter and lesson list are required." }, { status: 400 });
  }

  try {
    const supabase = getClient();
    const { data, error } = await supabase
      .from("student_chapter_progress")
      .upsert(
        {
          student_id: student.id,
          chapter_id: chapterId,
          completed_lessons: body.completedLessons,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "student_id,chapter_id" },
      )
      .select("chapter_id, completed_lessons, completed_at")
      .single();
    if (error) throw error;
    return NextResponse.json({ progress: data });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to save progress." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const student = await requireStudent();
  if (!student) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  let body: { chapterId?: number; surveyResponse?: number; essay?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const chapterId = Number(body.chapterId);
  if (!Number.isInteger(chapterId) || chapterId <= 0) {
    return NextResponse.json({ error: "Invalid chapter." }, { status: 400 });
  }

  try {
    const supabase = getClient();
    const { error } = await supabase.from("student_chapter_progress").upsert(
      {
        student_id: student.id,
        chapter_id: chapterId,
        completed_at: new Date().toISOString(),
        survey_response: body.surveyResponse ?? null,
        essay_answer: body.essay?.trim() || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "student_id,chapter_id" },
    );
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to complete chapter." },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  const student = await requireStudent();
  if (!student) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const chapterId = Number(new URL(request.url).searchParams.get("chapterId"));
  if (!Number.isInteger(chapterId) || chapterId <= 0) {
    return NextResponse.json({ error: "Invalid chapter." }, { status: 400 });
  }

  try {
    const supabase = getClient();
    const { error } = await supabase
      .from("student_chapter_progress")
      .update({ completed_at: null, updated_at: new Date().toISOString() })
      .eq("student_id", student.id)
      .eq("chapter_id", chapterId);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update progress." },
      { status: 500 },
    );
  }
}
