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

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await params;
  const studentId = Number(id);
  if (!Number.isInteger(studentId) || studentId <= 0) {
    return NextResponse.json({ error: "Invalid student id." }, { status: 400 });
  }

  let body: {
    fullName?: string;
    studentNumber?: string;
    courseSection?: string;
    email?: string | null;
    isActive?: boolean;
    password?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };

  if (body.fullName !== undefined) updates.full_name = body.fullName.trim().toUpperCase();
  if (body.studentNumber !== undefined) {
    const studentNumber = body.studentNumber.trim();
    if (!/^\d{3}-\d{4}$/.test(studentNumber)) {
      return NextResponse.json(
        { error: "Student # must be in the format 241-1234." },
        { status: 400 },
      );
    }
    updates.student_number = studentNumber;
  }
  if (body.courseSection !== undefined) updates.course_section = body.courseSection.trim();
  if (body.email !== undefined && body.email !== null) {
    const email = body.email.trim().toLowerCase();
    if (!email.endsWith("@nvsu.edu.ph")) {
      return NextResponse.json(
        { error: "Email must be an @nvsu.edu.ph address." },
        { status: 400 },
      );
    }
    updates.email = email;
  }
  if (body.isActive !== undefined) updates.is_active = body.isActive;
  if (body.password) {
    if (body.password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }
    updates.password_hash = await bcrypt.hash(body.password, 10);
  }

  try {
    const supabase = getAdminClient();
    const { error } = await supabase.from("students").update(updates).eq("id", studentId);
    if (error) {
      const duplicate = error.message.toLowerCase().includes("duplicate");
      return NextResponse.json(
        { error: duplicate ? "That student number or email is already registered." : error.message },
        { status: duplicate ? 409 : 500 },
      );
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update student." },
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

  const { id } = await params;
  const studentId = Number(id);
  if (!Number.isInteger(studentId) || studentId <= 0) {
    return NextResponse.json({ error: "Invalid student id." }, { status: 400 });
  }

  try {
    const supabase = getAdminClient();
    const { error } = await supabase.from("students").delete().eq("id", studentId);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete student." },
      { status: 500 },
    );
  }
}
