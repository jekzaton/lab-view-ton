// src/app/api/auth/login/route.ts
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { createSessionToken, cookieOptions, SESSION_COOKIE } from "@/lib/auth";
import { getClientIp, recordAuditLog } from "@/lib/audit";

const loginSchema = z.object({
  username: z.string().min(1).trim(),
  password: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const parsed = loginSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { error: "กรุณากรอกชื่อผู้ใช้และรหัสผ่าน" },
        { status: 400 },
      );
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { username: parsed.data.username },
          { code: parsed.data.username },
        ],
      },
    });

    if (!user || !user.passwordHash || user.active !== "Y") {
      return NextResponse.json(
        { error: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง" },
        { status: 401 },
      );
    }

    const ok = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!ok) {
      return NextResponse.json(
        { error: "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง" },
        { status: 401 },
      );
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const fullName =
      `${user.pname ?? ""}${user.fname ?? ""} ${user.lname ?? ""}`.trim();
    const safeCode = user.code ?? user.username ?? String(user.id);

    const sessionUser = {
      id: user.id,
      code: safeCode,
      name: fullName,
      role: user.role,
    };

    const token = await createSessionToken(sessionUser);

    await recordAuditLog({
      user: sessionUser,
      action: "LOGIN",
      target: safeCode,
      detail: "เข้าสู่ระบบด้วยบัญชีภายใน",
      ipAddress: getClientIp(req),
    });

    const res = NextResponse.json({ user: sessionUser });
    res.cookies.set(SESSION_COOKIE, token, cookieOptions(req));
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "เกิดข้อผิดพลาดภายในระบบ" },
      { status: 500 },
    );
  }
}
