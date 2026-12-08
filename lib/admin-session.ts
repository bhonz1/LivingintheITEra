import { createHmac, timingSafeEqual } from "node:crypto";

const cookieName = "it_admin_session";
const sessionTtlMs = 1000 * 60 * 60 * 8; // 8 hours

const getSecret = () => {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    throw new Error("Missing ADMIN_SESSION_SECRET environment variable.");
  }
  return secret;
};

const sign = (payload: string) =>
  createHmac("sha256", getSecret()).update(payload).digest("hex");

export const adminSessionCookieName = cookieName;

export const createAdminSessionValue = (id: number, username: string) => {
  const payload = `${id}.${Buffer.from(username).toString("base64url")}.${Date.now() + sessionTtlMs}`;
  return `${payload}.${sign(payload)}`;
};

export const verifyAdminSessionValue = (value: string | undefined) => {
  if (!value) return null;
  const lastDot = value.lastIndexOf(".");
  if (lastDot <= 0) return null;

  const payload = value.slice(0, lastDot);
  const signature = value.slice(lastDot + 1);
  const expected = sign(payload);

  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  const parts = payload.split(".");
  if (parts.length !== 3) return null;
  const [id, usernameB64, expiry] = parts;
  if (
    !id || !usernameB64 || !expiry ||
    !Number.isInteger(Number(id)) ||
    !Number.isFinite(Number(expiry)) ||
    Date.now() > Number(expiry)
  ) return null;

  return {
    id: Number(id),
    username: Buffer.from(usernameB64, "base64url").toString(),
  };
};
