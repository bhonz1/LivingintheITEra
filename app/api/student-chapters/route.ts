import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { studentSessionCookieName, verifyStudentSessionValue } from "@/lib/student-session";

export const runtime = "nodejs";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;

export async function GET() {
  const cookieStore = await cookies();
  const student = verifyStudentSessionValue(cookieStore.get(studentSessionCookieName)?.value);
  if (!student) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  if (!supabaseUrl || !secretKey) {
    return NextResponse.json(
      { error: "Server is missing SUPABASE_SECRET_KEY." },
      { status: 500 },
    );
  }

  const supabase = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase
    .from("chapter_settings")
    .select("chapter_id, title, essay_enable, is_enable")
    .order("chapter_id", { ascending: true });

  if (error) {
    return NextResponse.json({ error: "Failed to load chapters." }, { status: 500 });
  }

  return NextResponse.json({ chapters: data ?? [] });
}
