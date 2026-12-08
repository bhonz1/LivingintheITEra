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

const parseChapterId = async (params: Promise<{ id: string }>) => {
  const { id } = await params;
  const chapterId = Number(id);
  return Number.isInteger(chapterId) && chapterId > 0 ? chapterId : null;
};

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const chapterId = await parseChapterId(params);
  if (!chapterId) {
    return NextResponse.json({ error: "Invalid chapter id." }, { status: 400 });
  }

  let body: {
    title?: string;
    essayEnable?: boolean;
    isEnable?: boolean;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };

  if (body.title !== undefined) {
    const title = body.title.trim();
    if (!title) {
      return NextResponse.json({ error: "Title cannot be empty." }, { status: 400 });
    }
    updates.title = title;
  }
  if (body.essayEnable !== undefined) updates.essay_enable = body.essayEnable;
  if (body.isEnable !== undefined) updates.is_enable = body.isEnable;

  try {
    const supabase = getAdminClient();
    const { error } = await supabase
      .from("chapter_settings")
      .update(updates)
      .eq("chapter_id", chapterId);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update chapter." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const chapterId = await parseChapterId(params);
  if (!chapterId) {
    return NextResponse.json({ error: "Invalid chapter id." }, { status: 400 });
  }

  try {
    const supabase = getAdminClient();
    const { error } = await supabase
      .from("chapter_settings")
      .delete()
      .eq("chapter_id", chapterId);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete chapter." },
      { status: 500 },
    );
  }
}
