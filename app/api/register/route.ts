import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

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

  let body: {
    fullName?: string;
    studentNumber?: string;
    courseSection?: string;
    email?: string;
    password?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const fullName = body.fullName?.trim().toUpperCase();
  const studentNumber = body.studentNumber?.trim();
  const courseSection = body.courseSection?.trim();
  const email = body.email?.trim().toLowerCase();
  const password = body.password;

  if (!fullName || !studentNumber || !courseSection || !email || !password) {
    return NextResponse.json({ error: "All fields are required." }, { status: 400 });
  }
  if (!email.endsWith("@nvsu.edu.ph")) {
    return NextResponse.json(
      { error: "Please use your official @nvsu.edu.ph email address." },
      { status: 400 },
    );
  }
  if (!/^\d{3}-\d{4}$/.test(studentNumber)) {
    return NextResponse.json(
      { error: "Student # must be in the format 241-1234." },
      { status: 400 },
    );
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  const supabase = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error } = await supabase.from("students").insert({
    full_name: fullName,
    student_number: studentNumber,
    course_section: courseSection,
    email,
    password_hash: await bcrypt.hash(password, 10),
    is_active: false,
  });

  if (error) {
    const duplicate = error.message.toLowerCase().includes("duplicate");
    return NextResponse.json(
      {
        error: duplicate
          ? "That student number or email is already registered."
          : error.message,
      },
      { status: duplicate ? 409 : 500 },
    );
  }

  return NextResponse.json({ ok: true });
}
