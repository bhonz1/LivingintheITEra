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

const handleError = (err: unknown, fallback: string) => {
  const message = err instanceof Error ? err.message : fallback;
  return NextResponse.json(
    {
      error: message.includes("inquiries")
        ? `${message} — run SUPABASE_INQUIRIES_SETUP.sql in the Supabase SQL Editor.`
        : message,
    },
    { status: 500 },
  );
};

export async function GET() {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const supabase = getAdminClient();
    const { data, error } = await supabase
      .from("inquiries")
      .select("id, name, email, subject, message, is_read, created_at")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ inquiries: data ?? [] });
  } catch (err) {
    return handleError(err, "Failed to load inquiries.");
  }
}

export async function POST(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: { name?: string; email?: string; subject?: string; message?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const name = body.name?.trim() ?? "";
  const email = body.email?.trim() ?? "";
  const subject = body.subject?.trim() ?? "";
  const message = body.message?.trim() ?? "";
  if (!name || !email || !subject || !message) {
    return NextResponse.json({ error: "All fields are required." }, { status: 400 });
  }

  try {
    const supabase = getAdminClient();
    const { error } = await supabase.from("inquiries").insert({ name, email, subject, message });
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleError(err, "Failed to create inquiry.");
  }
}

export async function PATCH(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: {
    id?: number;
    is_read?: boolean;
    name?: string;
    email?: string;
    subject?: string;
    message?: string;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (typeof body.id !== "number") {
    return NextResponse.json({ error: "A valid inquiry id is required." }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  if (typeof body.is_read === "boolean") updates.is_read = body.is_read;
  for (const field of ["name", "email", "subject", "message"] as const) {
    if (typeof body[field] === "string" && body[field].trim()) updates[field] = body[field].trim();
  }
  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "Nothing to update." }, { status: 400 });
  }

  try {
    const supabase = getAdminClient();
    const { error } = await supabase.from("inquiries").update(updates).eq("id", body.id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleError(err, "Failed to update inquiry.");
  }
}

export async function DELETE(request: Request) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: { id?: number };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  if (typeof body.id !== "number") {
    return NextResponse.json({ error: "A valid inquiry id is required." }, { status: 400 });
  }

  try {
    const supabase = getAdminClient();
    const { error } = await supabase.from("inquiries").delete().eq("id", body.id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleError(err, "Failed to delete inquiry.");
  }
}
