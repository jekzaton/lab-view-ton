import { NextResponse } from "next/server";
import { getSession, SESSION_COOKIE } from "@/lib/auth";
import { getClientIp, recordAuditLog } from "@/lib/audit";

export async function POST(req: Request) {
  const session = await getSession();
  if (session) {
    await recordAuditLog({
      user: session,
      action: "LOGOUT",
      target: session.code,
      detail: "ออกจากระบบ",
      ipAddress: getClientIp(req),
    });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
