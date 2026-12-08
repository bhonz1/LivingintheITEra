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
      .from("chapter_settings")
      .select("chapter_id, title, essay_enable, is_enable, updated_at")
      .order("chapter_id", { ascending: true });
    if (error) throw error;
    return NextResponse.json({ chapters: data ?? [] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load chapters." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: {
    chapterId?: number;
    title?: string;
    essayEnable?: boolean;
    isEnable?: boolean;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const chapterId = Number(body.chapterId);
  const title = body.title?.trim();

  if (!Number.isInteger(chapterId) || chapterId <= 0) {
    return NextResponse.json({ error: "A positive chapter number is required." }, { status: 400 });
  }
  if (!title) {
    return NextResponse.json({ error: "Title is required." }, { status: 400 });
  }

  try {
    const supabase = getAdminClient();
    const { error } = await supabase.from("chapter_settings").insert({
      chapter_id: chapterId,
      title,
      essay_enable: body.essayEnable ?? false,
      is_enable: body.isEnable ?? true,
    });

    if (error) {
      const duplicate = error.message.toLowerCase().includes("duplicate");
      return NextResponse.json(
        { error: duplicate ? `Chapter ${chapterId} already exists.` : error.message },
        { status: duplicate ? 409 : 500 },
      );
    }
    return NextResponse.json({ chapterId });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create chapter." },
      { status: 500 },
    );
  }
}
