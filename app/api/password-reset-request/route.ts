import { createClient } from "@supabase/supabase-js";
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

export async function POST(request: Request) {
  let body: { studentNumber?: string; email?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const studentNumber = body.studentNumber?.trim();
  const email = body.email?.trim().toLowerCase();

  if (!studentNumber || !email) {
    return NextResponse.json({ error: "Student # and email are required." }, { status: 400 });
  }

  try {
    const supabase = getClient();

    const { data: student, error } = await supabase
      .from("students")
      .select("id, full_name, student_number, email")
      .eq("student_number", studentNumber)
      .maybeSingle();
    if (error) throw error;

    // Generic success either way — do not reveal whether the student
    // number or email combination exists.
    const matches =
      student &&
      student.email &&
      student.email.trim().toLowerCase() === email;

    if (matches) {
      const { error: insertError } = await supabase.from("inquiries").insert({
        name: student.full_name,
        email: student.email,
        subject: `Password reset request — ${student.student_number}`,
        message: `Student ${student.full_name} (${student.student_number}) has requested a password reset for their student portal account. Please reset their password and advise them to sign in again.`,
      });
      if (insertError) throw insertError;
    }

    return NextResponse.json({
      ok: true,
      message:
        "If this student # and email match our records, your reset request has been sent to the administrator.",
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not send reset request." },
      { status: 500 },
    );
  }
}
