import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { createStudentSessionValue, studentSessionCookieName } from "@/lib/student-session";

export const runtime = "nodejs";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;

export async function POST(request: Request) {
  if (!supabaseUrl || !secretKey) {
    return NextResponse.json(
      { error: "Server is missing SUPABASE_SECRET_KEY." },
      { status: 500 },
    );
  }

  let body: { studentNumber?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const studentNumber = body.studentNumber?.trim();
  const password = body.password;

  if (!studentNumber || !password) {
    return NextResponse.json({ error: "Student # and password are required." }, { status: 400 });
  }

  const supabase = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: student, error } = await supabase
    .from("students")
    .select("id, full_name, student_number, course_section, password_hash, is_active")
    .eq("student_number", studentNumber)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: "Sign-in failed. Try again later." }, { status: 500 });
  }

  const passwordMatches = student
    ? await bcrypt.compare(password, student.password_hash)
    : false;

  if (!student) {
    return NextResponse.json(
      { error: "This student # is not registered. Please create an account first." },
      { status: 404 },
    );
  }

  if (student.is_active && !passwordMatches) {
    return NextResponse.json({ error: "Invalid student # or password." }, { status: 401 });
  }

  if (!student.is_active) {
    return NextResponse.json(
      { code: "INACTIVE", error: "Contact admin to activate the account." },
      { status: 403 },
    );
  }

  await supabase
    .from("students")
    .update({ last_login: new Date().toISOString() })
    .eq("id", student.id);

  const response = NextResponse.json({ ok: true });
  response.cookies.set(
    studentSessionCookieName,
    createStudentSessionValue({
      id: student.id,
      name: student.full_name,
      studentNumber: student.student_number,
      courseSection: student.course_section,
    }),
    {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 8,
    },
  );
  return response;
}
