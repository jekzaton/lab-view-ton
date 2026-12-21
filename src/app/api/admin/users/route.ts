import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getClientIp, recordAuditLog } from "@/lib/audit";

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      code: true,
      username: true,
      pname: true,
      fname: true,
      lname: true,
      licenseno: true,
      active: true,
      cid: true,
      role: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: [{ role: "asc" }, { updatedAt: "desc" }],
  });

  return NextResponse.json({ data: users });
}

const createSchema = z.object({
  code: z.string().trim().max(50).optional().or(z.literal("")),
  password: z
    .string()
    .min(6, "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร")
    .optional()
    .or(z.literal("")),
  pname: z.string().trim().max(50).default(""),
  fname: z.string().trim().min(1, "กรุณาระบุชื่อ").max(100),
  lname: z.string().trim().min(1, "กรุณาระบุนามสกุล").max(100),
  licenseno: z.string().trim().max(50).default(""),
  cid: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, ""))
    .refine((v) => v.length === 13, "กรุณากรอกเลขบัตรประชาชนให้ครบ 13 หลัก"),
  role: z.enum(["admin", "user"]).default("user"),
  active: z.enum(["Y", "N"]).default("Y"),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = createSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง" },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const cleanCid = d.cid; // ตัวเลข 13 หลัก

  // ตรวจสอบว่ามี CID หรือ Username นี้อยู่ในระบบแล้วหรือไม่
  const existing = await prisma.user.findFirst({
    where: {
      OR: [{ cid: cleanCid }, { username: cleanCid }],
    },
    select: { id: true, pname: true, fname: true, lname: true },
  });

  if (existing) {
    return NextResponse.json(
      {
        error: `เลขบัตรประชาชนนี้มีอยู่ในระบบแล้ว (${existing.pname}${existing.fname} ${existing.lname}) ไม่สามารถสร้างซ้ำได้`,
      },
      { status: 409 },
    );
  }

  const passwordHash = d.password ? await bcrypt.hash(d.password, 12) : null;

  try {
    const user = await prisma.user.create({
      data: {
        code: null,
        username: cleanCid,
        passwordHash,
        pname: d.pname,
        fname: d.fname,
        lname: d.lname,
        licenseno: d.licenseno,
        cid: cleanCid,
        role: d.role,
        active: d.active,
      },
      select: {
        id: true,
        code: true,
        cid: true,
        username: true,
        fname: true,
        lname: true,
        role: true,
        active: true,
      },
    });

    await recordAuditLog({
      user: session,
      action: "CREATE_USER",
      target: user.cid ?? user.username ?? String(user.id),
      detail: `เพิ่มผู้ใช้งานใหม่ ${d.pname}${user.fname} ${user.lname} (role: ${user.role})`,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ data: user }, { status: 201 });
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "P2002") {
      return NextResponse.json(
        {
          error:
            "เลขบัตรประชาชน (CID) หรือชื่อผู้ใช้นี้มีอยู่ในระบบแล้ว ไม่สามารถสร้างซ้ำได้",
        },
        { status: 409 },
      );
    }
    console.error("Create user error:", err);
    return NextResponse.json(
      { error: "เพิ่มผู้ใช้งานไม่สำเร็จ" },
      { status: 500 },
    );
  }
}
