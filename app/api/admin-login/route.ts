import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { adminSessionCookieName, createAdminSessionValue } from "@/lib/admin-session";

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

  let body: { username?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const username = body.username?.trim();
  const password = body.password;

  if (!username || !password) {
    return NextResponse.json({ error: "Username and password are required." }, { status: 400 });
  }

  // Service key bypasses RLS so the hash is only ever read server-side.
  const supabase = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: admin, error } = await supabase
    .from("admins")
    .select("id, username, email, password_hash, is_active")
    .eq("username", username)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: "Sign-in failed. Try again later." }, { status: 500 });
  }

  const passwordMatches = admin
    ? await bcrypt.compare(password, admin.password_hash)
    : false;

  if (!admin || !admin.is_active || !passwordMatches) {
    return NextResponse.json({ error: "Invalid username or password." }, { status: 401 });
  }

  await supabase
    .from("admins")
    .update({ last_login: new Date().toISOString() })
    .eq("id", admin.id);

  const response = NextResponse.json({ ok: true });
  response.cookies.set(adminSessionCookieName, createAdminSessionValue(admin.id, admin.username), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
  return response;
}
