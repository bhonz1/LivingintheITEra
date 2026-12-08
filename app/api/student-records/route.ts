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

export async function GET() {
  const cookieStore = await cookies();
  const student = verifyStudentSessionValue(cookieStore.get(studentSessionCookieName)?.value);
  if (!student) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  try {
    const supabase = getClient();
    const { data, error } = await supabase
      .from("student_chapter_progress")
      .select(
        "id, chapter_id, completed_lessons, survey_response, essay_answer, score, completed_at, updated_at, chapter_settings(title)",
      )
      .eq("student_id", student.id)
      .order("chapter_id", { ascending: true });
    if (error) throw error;

    const records = (data ?? []).map((row) => {
      const chapter = Array.isArray(row.chapter_settings) ? row.chapter_settings[0] : row.chapter_settings;
      return {
        id: row.id,
        chapter_id: row.chapter_id,
        completed_lessons: row.completed_lessons ?? [],
        survey_response: row.survey_response,
        essay_answer: row.essay_answer,
        score: row.score,
        completed_at: row.completed_at,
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
