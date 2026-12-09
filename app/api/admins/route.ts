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
      .from("admins")
      .select("id, username, email, is_active, superadmin, access_level, last_login, created_at, updated_at")
      .order("id", { ascending: true });
    if (error) throw error;
    return NextResponse.json({ admins: data ?? [] });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to load admins." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: { username?: string; password?: string; email?: string; accessLevel?: string[]; superadmin?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const username = body.username?.trim();
  const password = body.password;
  const email = body.email?.trim() || null;
  const accessLevel = Array.isArray(body.accessLevel)
    ? body.accessLevel.filter((v): v is string => typeof v === "string" && v.trim().length > 0).map((v) => v.trim())
    : [];

  if (!username || !password) {
    return NextResponse.json({ error: "Username and password are required." }, { status: 400 });
  }
  if (password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  try {
    const supabase = getAdminClient();
    const { data: requester } = await supabase
      .from("admins")
      .select("superadmin")
      .eq("id", session.id)
      .maybeSingle();
    const requesterIsSuper = requester?.superadmin === true;

    const { data, error } = await supabase
      .from("admins")
      .insert({
        username,
        email,
        is_active: true,
        access_level: accessLevel,
        superadmin: requesterIsSuper && body.superadmin === true,
        password_hash: await bcrypt.hash(password, 10),
      })
      .select("id")
      .single();

    if (error) {
      const duplicate = error.message.toLowerCase().includes("duplicate");
      return NextResponse.json(
        { error: duplicate ? "That username is already taken." : error.message },
        { status: duplicate ? 409 : 500 },
      );
    }
    return NextResponse.json({ id: data?.id });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to create admin." },
      { status: 500 },
    );
  }
}
