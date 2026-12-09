import { createClient } from "@supabase/supabase-js";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  adminSessionCookieName,
  createAdminSessionValue,
  verifyAdminSessionValue,
} from "@/lib/admin-session";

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
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await params;
  const adminId = Number(id);
  if (!Number.isInteger(adminId) || adminId <= 0) {
    return NextResponse.json({ error: "Invalid admin id." }, { status: 400 });
  }

  let body: { username?: string; email?: string | null; isActive?: boolean; password?: string; accessLevel?: string[]; superadmin?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const username = body.username?.trim();
  if (!username) {
    return NextResponse.json({ error: "Username is required." }, { status: 400 });
  }
  if (body.password && body.password.length < 8) {
    return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
  }

  const updates: Record<string, unknown> = {
    username,
    email: body.email?.trim() || null,
    is_active: body.isActive ?? true,
    updated_at: new Date().toISOString(),
  };
  if (Array.isArray(body.accessLevel)) {
    updates.access_level = body.accessLevel
      .filter((v): v is string => typeof v === "string" && v.trim().length > 0)
      .map((v) => v.trim());
  }

  if (body.superadmin !== undefined) {
    const supabase = getAdminClient();
    const { data: requester } = await supabase
      .from("admins")
      .select("superadmin")
      .eq("id", session.id)
      .maybeSingle();
    if (requester?.superadmin !== true) {
      return NextResponse.json(
        { error: "Only superadmins can change superadmin access." },
        { status: 403 },
      );
    }
    if (adminId === session.id && body.superadmin === false) {
      return NextResponse.json(
        { error: "You cannot remove your own superadmin access." },
        { status: 400 },
      );
    }
    updates.superadmin = body.superadmin === true;
  }
  if (body.password) {
    updates.password_hash = await bcrypt.hash(body.password, 10);
  }

  try {
    const supabase = getAdminClient();
    const { error } = await supabase.from("admins").update(updates).eq("id", adminId);
    if (error) {
      const duplicate = error.message.toLowerCase().includes("duplicate");
      return NextResponse.json(
        { error: duplicate ? "That username is already taken." : error.message },
        { status: duplicate ? 409 : 500 },
      );
    }

    const response = NextResponse.json({ ok: true });
    // Refresh the session cookie if the admin edited their own account,
    // so the navbar reflects the new username immediately.
    if (adminId === session.id) {
      response.cookies.set(adminSessionCookieName, createAdminSessionValue(adminId, username), {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 8,
      });
    }
    return response;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update admin." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await requireAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await params;
  const adminId = Number(id);
  if (!Number.isInteger(adminId) || adminId <= 0) {
    return NextResponse.json({ error: "Invalid admin id." }, { status: 400 });
  }

  if (adminId === session.id) {
    return NextResponse.json(
      { error: "You cannot delete the account you are signed in with." },
      { status: 400 },
    );
  }

  try {
    const supabase = getAdminClient();
    const { error } = await supabase.from("admins").delete().eq("id", adminId);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to delete admin." },
      { status: 500 },
    );
  }
}
