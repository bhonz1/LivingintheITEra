import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import {
  createStudentSessionValue,
  studentSessionCookieName,
  verifyStudentSessionValue,
} from "@/lib/student-session";

export const runtime = "nodejs";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;

const getSession = (request: Request) => {
  const cookie = request.headers.get("cookie") ?? "";
  const match = cookie.match(new RegExp(`(?:^|;\\s*)${studentSessionCookieName}=([^;]+)`));
  try {
    return verifyStudentSessionValue(decodeURIComponent(match?.[1] ?? ""));
  } catch {
    return null;
  }
};

export async function PATCH(request: Request) {
  if (!supabaseUrl || !secretKey) {
    return NextResponse.json(
      { error: "Server is missing SUPABASE_SECRET_KEY." },
      { status: 500 },
    );
  }

  const session = getSession(request);
  if (!session) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  let body: {
    fullName?: string;
    email?: string;
    courseSection?: string;
    password?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const fullName = body.fullName?.trim().toUpperCase();
  const email = body.email?.trim().toLowerCase();
  const courseSection = body.courseSection?.trim();
  const password = body.password;

  if (!fullName) {
    return NextResponse.json({ error: "Full name is required." }, { status: 400 });
  }
  if (!email || !email.endsWith("@nvsu.edu.ph")) {
    return NextResponse.json(
      { error: "Please use your official NVSU email (@nvsu.edu.ph)." },
      { status: 400 },
    );
  }
  if (password && password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters." },
      { status: 400 },
    );
  }

  const supabase = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: duplicate } = await supabase
    .from("students")
    .select("id")
    .eq("email", email)
    .neq("id", session.id)
    .maybeSingle();

  if (duplicate) {
    return NextResponse.json(
      { error: "That email is already used by another student account." },
      { status: 409 },
    );
  }

  const update: Record<string, unknown> = {
    full_name: fullName,
    email,
    course_section: courseSection || null,
    updated_at: new Date().toISOString(),
  };
  if (password) {
    update.password_hash = await bcrypt.hash(password, 10);
  }

  const { error } = await supabase.from("students").update(update).eq("id", session.id);

  if (error) {
    return NextResponse.json({ error: "Update failed. Try again later." }, { status: 500 });
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(
    studentSessionCookieName,
    createStudentSessionValue({
      id: session.id,
      name: fullName,
      studentNumber: session.studentNumber,
      courseSection: courseSection || "",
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
