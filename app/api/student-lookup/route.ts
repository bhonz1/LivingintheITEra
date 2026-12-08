import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;

export async function POST(request: Request) {
  if (!supabaseUrl || !secretKey) {
    return NextResponse.json({ found: null }, { status: 200 });
  }

  let body: { studentNumber?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const studentNumber = body.studentNumber?.trim();
  if (!studentNumber) {
    return NextResponse.json({ found: false });
  }

  const supabase = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: student, error } = await supabase
    .from("students")
    .select("full_name, is_active")
    .eq("student_number", studentNumber)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ found: null });
  }

  if (!student) {
    return NextResponse.json({ found: false });
  }

  return NextResponse.json({
    found: true,
    fullName: student.full_name,
    isActive: student.is_active,
  });
}
