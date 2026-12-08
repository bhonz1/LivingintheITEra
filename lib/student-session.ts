import { createHmac, timingSafeEqual } from "node:crypto";

const cookieName = "it_student_session";
const sessionTtlMs = 1000 * 60 * 60 * 8; // 8 hours

const getSecret = () => {
  const secret = process.env.STUDENT_SESSION_SECRET ?? process.env.ADMIN_SESSION_SECRET;
  if (!secret) {
    throw new Error("Missing STUDENT_SESSION_SECRET environment variable.");
  }
  return secret;
};

const sign = (payload: string) =>
  createHmac("sha256", getSecret()).update(payload).digest("hex");

export const studentSessionCookieName = cookieName;

export interface StudentSession {
  id: number;
  name: string;
  studentNumber: string;
  courseSection: string;
}

export const createStudentSessionValue = (session: StudentSession) => {
  const meta = Buffer.from(
    JSON.stringify({ n: session.name, sn: session.studentNumber, sec: session.courseSection }),
  ).toString("base64url");
  const payload = `${session.id}.${Date.now() + sessionTtlMs}.${meta}`;
  return `${payload}.${sign(payload)}`;
};

export const verifyStudentSessionValue = (value: string | undefined): StudentSession | null => {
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
  const [id, expiry, meta] = parts;
  if (
    !id || !expiry || !meta ||
    !Number.isInteger(Number(id)) ||
    !Number.isFinite(Number(expiry)) ||
    Date.now() > Number(expiry)
  ) return null;

  try {
    const parsed = JSON.parse(Buffer.from(meta, "base64url").toString());
    return {
      id: Number(id),
      name: parsed.n ?? "",
      studentNumber: parsed.sn ?? "",
      courseSection: parsed.sec ?? "",
    };
  } catch {
    return null;
  }
};
