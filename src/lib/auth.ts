import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "labview_session";

export interface SessionUser {
  id: number;
  code: string;
  name: string;
  role: "admin" | "user";
}

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("JWT_SECRET must be at least 16 characters");
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(user: SessionUser) {
  return new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(getSecret());
}

export async function verifySessionToken(
  token: string,
): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    return {
      id: Number(payload.id),
      code: String(payload.code),
      name: String(payload.name),
      role: payload.role === "admin" ? "admin" : "user",
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function cookieOptions(req?: Request) {
  const mode = process.env.COOKIE_SECURE?.toLowerCase();
  let secure = false;

  if (mode === "true") {
    secure = true;
  } else if (mode === "false") {
    secure = false;
  } else if (req) {
    // COOKIE_SECURE="auto": เช็กจาก Header / URL จริงของคำขอ
    const proto =
      req.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
      new URL(req.url).protocol.replace(":", "");
    secure = proto === "https";
  } else {
    secure = false;
  }

  return {
    httpOnly: true,
    secure,
    sameSite: "lax" as const,
    path: "/",
    maxAge: 60 * 60 * 12,
  };
}
