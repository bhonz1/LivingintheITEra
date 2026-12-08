import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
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
      .from("students")
      .select("id, full_name, student_number, course_section, email, is_active, last_login, created_at")
      .order("full_name", { ascending: true });
    if (error) throw error;
    return NextResponse.json({ students: data ?? [] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load students." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: {
    fullName?: string;
    studentNumber?: string;
    courseSection?: string;
    email?: string;
    password?: string;
    isActive?: boolean;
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
      { error: "Email must be an @nvsu.edu.ph address." },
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

  try {
    const supabase = getAdminClient();
    const { data, error } = await supabase
      .from("students")
      .insert({
        full_name: fullName,
        student_number: studentNumber,
        course_section: courseSection,
        email,
        password_hash: await bcrypt.hash(password, 10),
        is_active: body.isActive ?? false,
      })
      .select("id")
      .single();

    if (error) {
      const duplicate = error.message.toLowerCase().includes("duplicate");
      return NextResponse.json(
        { error: duplicate ? "That student number or email is already registered." : error.message },
        { status: duplicate ? 409 : 500 },
      );
    }
    return NextResponse.json({ id: data?.id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create student." },
      { status: 500 },
    );
  }
}
