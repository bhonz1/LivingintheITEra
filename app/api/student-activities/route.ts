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

export async function GET(request: Request) {
  const cookieStore = await cookies();
  const student = verifyStudentSessionValue(cookieStore.get(studentSessionCookieName)?.value);
  if (!student) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const code = new URL(request.url).searchParams.get("code")?.trim() ?? "";

  try {
    const supabase = getClient();

    const { data: activityRows, error: activityError } = await supabase
      .from("activities")
      .select(
        "id, chapter_id, activity_code, title, instruction, total_score, gform_link, is_enable, created_at, chapter_settings(title, is_enable)",
      )
      .order("chapter_id", { ascending: true })
      .order("activity_code", { ascending: true });
    if (activityError) throw activityError;

    const { data: progressRows, error: progressError } = await supabase
      .from("student_activity_progress")
      .select("activity_id, score, updated_at")
      .eq("student_id", student.id);
    if (progressError) throw progressError;

    const progressByActivity = new Map(
      (progressRows ?? []).map((row) => [row.activity_id, row]),
    );

    const activities = (activityRows ?? [])
      .map((row) => {
        const chapter = Array.isArray(row.chapter_settings)
          ? row.chapter_settings[0]
          : row.chapter_settings;
        const progress = progressByActivity.get(row.id);
        return {
          id: row.id,
          chapter_id: row.chapter_id,
          chapter_title: chapter?.title ?? `Chapter ${row.chapter_id}`,
          chapter_enabled: chapter?.is_enable ?? false,
          activity_code: row.activity_code,
          title: row.title,
          instruction: row.instruction,
          total_score: row.total_score,
          gform_link: row.gform_link,
          activity_enabled: row.is_enable !== false,
          my_score: progress?.score ?? null,
          my_recorded_at: progress?.updated_at ?? null,
        };
      })
      .filter((row) => row.chapter_enabled)
      // Locked activities stay listed, but their instruction and form link
      // are stripped so they can't be reached client-side.
      .map(({ chapter_enabled: _c, activity_enabled, ...row }) => ({
        ...row,
        is_enable: activity_enabled,
        instruction: activity_enabled ? row.instruction : null,
        gform_link: activity_enabled ? row.gform_link : null,
      }));

    if (code) {
      const activity = activities.find((a) => a.activity_code === code && a.is_enable);
      if (!activity) {
        return NextResponse.json({ error: "Activity not found." }, { status: 404 });
      }
      return NextResponse.json({ activity });
    }

    return NextResponse.json({ activities });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load activities." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const cookieStore = await cookies();
  const student = verifyStudentSessionValue(cookieStore.get(studentSessionCookieName)?.value);
  if (!student) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  let body: { activityCode?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const code = body.activityCode?.trim() ?? "";
  if (!code) {
    return NextResponse.json({ error: "Activity code is required." }, { status: 400 });
  }

  try {
    const supabase = getClient();

    const { data: activity, error: activityError } = await supabase
      .from("activities")
      .select("id, is_enable, gform_link, chapter_settings(is_enable)")
      .eq("activity_code", code)
      .maybeSingle();
    if (activityError) throw activityError;
    const chapter = Array.isArray(activity?.chapter_settings)
      ? activity.chapter_settings[0]
      : activity?.chapter_settings;
    if (!activity || !chapter?.is_enable || activity.is_enable === false) {
      return NextResponse.json({ error: "Activity not found." }, { status: 404 });
    }
    if (!activity.gform_link) {
      return NextResponse.json(
        { error: "This activity has no form linked yet." },
        { status: 400 },
      );
    }

    const submittedAt = new Date().toISOString();
    const { error } = await supabase.from("student_activity_progress").upsert(
      {
        student_id: student.id,
        activity_id: activity.id,
        updated_at: submittedAt,
      },
      { onConflict: "student_id,activity_id", ignoreDuplicates: true },
    );
    if (error) throw error;

    return NextResponse.json({ ok: true, submittedAt });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to submit activity." },
      { status: 500 },
    );
  }
}
