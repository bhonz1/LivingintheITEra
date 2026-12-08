import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;

const getClient = () => {
  if (!supabaseUrl || !secretKey) {
    throw new Error("Missing SUPABASE_SECRET_KEY. Add the secret key to .env.local.");
  }
  return createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
};

const normalize = (value: string) => value.trim().replace(/\s+/g, " ").toUpperCase();

export async function POST(request: Request) {
  let body: { studentNumber?: string; lastName?: string; newPassword?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const studentNumber = body.studentNumber?.trim();
  const lastName = normalize(body.lastName ?? "");
  const newPassword = body.newPassword ?? "";

  if (!studentNumber || !lastName) {
    return NextResponse.json(
      { error: "Student # and last name are required." },
      { status: 400 },
    );
  }
  if (newPassword.length < 8) {
    return NextResponse.json(
      { error: "New password must be at least 8 characters." },
      { status: 400 },
    );
  }

  try {
    const supabase = getClient();
    const { data: student, error } = await supabase
      .from("students")
      .select("id, full_name, password_hash")
      .eq("student_number", studentNumber)
      .maybeSingle();
    if (error) throw error;

    const fullName = normalize(student?.full_name ?? "");
    const lastNameMatches = fullName.endsWith(lastName);

    if (!student || !lastNameMatches) {
      return NextResponse.json(
        { error: "Student # or last name does not match our records." },
        { status: 404 },
      );
    }

    const { error: updateError } = await supabase
      .from("students")
      .update({
        password_hash: await bcrypt.hash(newPassword, 10),
        is_active: false,
        updated_at: new Date().toISOString(),
      })
      .eq("id", student.id);
    if (updateError) throw updateError;

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Password reset failed." },
      { status: 500 },
    );
  }
}
