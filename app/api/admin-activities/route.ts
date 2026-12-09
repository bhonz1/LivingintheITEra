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
      error: message.includes("activities")
        ? `${message} — run SUPABASE_ACTIVITIES_SETUP.sql in the Supabase SQL Editor.`
        : message,
    },
    { status: 500 },
  );
};

interface ActivityBody {
  id?: number;
  chapterId?: number;
  activityCode?: string;
  title?: string;
  instruction?: string;
  totalScore?: number;
  gformLink?: string;
  isEnable?: boolean;
}

const parseBody = (body: ActivityBody) => {
  const chapterId = Number(body.chapterId);
  const activityCode = body.activityCode?.trim() ?? "";
  const title = body.title?.trim() ?? "";
  const instruction = body.instruction?.trim() ?? "";
  const gformLink = body.gformLink?.trim() ?? "";
  const totalScore = Number(body.totalScore);

  if (!Number.isInteger(chapterId) || chapterId <= 0) {
    return { error: "A chapter is required." };
  }
  if (!activityCode) {
    return { error: "Activity code is required." };
  }
  if (!title) {
    return { error: "Title is required." };
  }
  if (!Number.isFinite(totalScore) || totalScore < 0) {
    return { error: "Total score must be a number greater than or equal to 0." };
  }
  if (gformLink && !/^https?:\/\//i.test(gformLink)) {
    return { error: "Google Form link must start with http:// or https://." };
  }

  return {
    values: {
      chapter_id: chapterId,
      activity_code: activityCode,
      title,
      instruction: instruction || null,
      total_score: totalScore,
      gform_link: gformLink || null,
    },
  };
};

export async function GET() {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const supabase = getAdminClient();
    const { data, error } = await supabase
      .from("activities")
      .select(
        "id, chapter_id, activity_code, title, instruction, total_score, gform_link, is_enable, created_at, chapter_settings(title)",
      )
      .order("chapter_id", { ascending: true })
      .order("activity_code", { ascending: true });
    if (error) throw error;
    const activities = (data ?? []).map((row) => {
      const chapter = Array.isArray(row.chapter_settings)
        ? row.chapter_settings[0]
        : row.chapter_settings;
      return {
        id: row.id,
        chapter_id: row.chapter_id,
        chapter_title: chapter?.title ?? `Chapter ${row.chapter_id}`,
        activity_code: row.activity_code,
        title: row.title,
        instruction: row.instruction,
        total_score: row.total_score,
        gform_link: row.gform_link,
        is_enable: row.is_enable ?? true,
        created_at: row.created_at,
      };
    });
    return NextResponse.json({ activities });
  } catch (err) {
    return handleError(err, "Failed to load activities.");
  }
}

export async function POST(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: ActivityBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = parseBody(body);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const supabase = getAdminClient();
    const { error } = await supabase.from("activities").insert(parsed.values);
    if (error) {
      const duplicate = error.message.toLowerCase().includes("duplicate");
      return NextResponse.json(
        { error: duplicate ? "That activity code already exists for this chapter." : error.message },
        { status: duplicate ? 409 : 500 },
      );
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleError(err, "Failed to create activity.");
  }
}

export async function PATCH(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: ActivityBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (typeof body.id !== "number") {
    return NextResponse.json({ error: "A valid activity id is required." }, { status: 400 });
  }

  // Toggle-only path: show/hide the activity for students without a full form submit.
  if (typeof body.isEnable === "boolean") {
    try {
      const supabase = getAdminClient();
      const { error } = await supabase
        .from("activities")
        .update({ is_enable: body.isEnable })
        .eq("id", body.id);
      if (error) throw error;
      return NextResponse.json({ ok: true });
    } catch (err) {
      return handleError(err, "Failed to update activity.");
    }
  }

  const parsed = parseBody(body);
  if ("error" in parsed) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  try {
    const supabase = getAdminClient();
    const { error } = await supabase.from("activities").update(parsed.values).eq("id", body.id);
    if (error) {
      const duplicate = error.message.toLowerCase().includes("duplicate");
      return NextResponse.json(
        { error: duplicate ? "That activity code already exists for this chapter." : error.message },
        { status: duplicate ? 409 : 500 },
      );
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleError(err, "Failed to update activity.");
  }
}

export async function DELETE(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: { id?: number };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (typeof body.id !== "number") {
    return NextResponse.json({ error: "A valid activity id is required." }, { status: 400 });
  }

  try {
    const supabase = getAdminClient();
    const { error } = await supabase.from("activities").delete().eq("id", body.id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleError(err, "Failed to delete activity.");
  }
}
