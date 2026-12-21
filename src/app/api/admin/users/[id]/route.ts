import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getClientIp, recordAuditLog } from "@/lib/audit";

const patchSchema = z.object({
  // รองรับค่าว่าง "" และ null สำหรับบัญชีที่สร้างเอง (ไม่มีรหัสจาก HIS)
  code: z.string().trim().max(50).optional().nullable().or(z.literal("")),
  username: z
    .string()
    .trim()
    .min(3, "ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร")
    .max(50)
    .optional()
    .nullable()
    .or(z.literal("")),
  password: z
    .string()
    .min(6, "รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร")
    .optional()
    .or(z.literal("")),
  pname: z.string().trim().max(50).optional(),
  fname: z.string().trim().min(1, "กรุณาระบุชื่อ").max(100).optional(),
  lname: z.string().trim().min(1, "กรุณาระบุนามสกุล").max(100).optional(),
  licenseno: z.string().trim().max(50).optional(),
  cid: z
    .string()
    .trim()
    .optional()
    .nullable()
    .or(z.literal(""))
    .transform((v) => (v ? v.replace(/\D/g, "") : v))
    .refine(
      (v) => !v || v.length === 13,
      "เลขบัตรประชาชนต้องเป็นตัวเลข 13 หลัก",
    ),
  role: z.enum(["admin", "user"]).optional(),
  active: z.enum(["Y", "N"]).optional(),
});

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const targetId = Number(id);
  if (!Number.isInteger(targetId) || targetId <= 0) {
    return NextResponse.json(
      { error: "รหัสผู้ใช้ไม่ถูกต้อง" },
      { status: 400 },
    );
  }

  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง" },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const cleanCid = d.cid ? d.cid : null;

  // เช็ก CID ซ้ำกับบัญชีอื่น (ยกเว้นบัญชีตัวเองที่กำลังแก้ไข)
  if (d.cid !== undefined && cleanCid) {
    const duplicate = await prisma.user.findFirst({
      where: {
        cid: cleanCid,
        NOT: { id: targetId },
      },
      select: { pname: true, fname: true, lname: true },
    });

    if (duplicate) {
      return NextResponse.json(
        {
          error: `เลขบัตรประชาชนนี้ซ้ำกับบัญชีอื่น (${duplicate.pname}${duplicate.fname} ${duplicate.lname})`,
        },
        { status: 409 },
      );
    }
  }

  const updateData: Record<string, unknown> = {};

  // ไม่อัปเดต code ถ้าส่งค่าว่างมา เพื่อไม่ให้ทับรหัสเดิมที่มาจาก HIS
  if (d.code !== undefined && d.code !== null && d.code.trim() !== "") {
    updateData.code = d.code.trim();
  }
  if (d.username !== undefined) updateData.username = d.username || null;
  if (d.pname !== undefined) updateData.pname = d.pname;
  if (d.fname !== undefined) updateData.fname = d.fname;
  if (d.lname !== undefined) updateData.lname = d.lname;
  if (d.licenseno !== undefined) updateData.licenseno = d.licenseno;
  if (d.cid !== undefined) updateData.cid = cleanCid;
  if (d.role !== undefined) updateData.role = d.role;
  if (d.active !== undefined) updateData.active = d.active;
  if (d.password) updateData.passwordHash = await bcrypt.hash(d.password, 12);

  try {
    const updated = await prisma.user.update({
      where: { id: targetId },
      data: updateData,
      select: {
        id: true,
        code: true,
        cid: true,
        username: true,
        pname: true,
        fname: true,
        lname: true,
        role: true,
        active: true,
      },
    });

    await recordAuditLog({
      user: session,
      action: "UPDATE_USER",
      target:
        updated.cid ?? updated.code ?? updated.username ?? String(updated.id),
      detail: `แก้ไขผู้ใช้ ${updated.pname}${updated.fname} ${updated.lname} (role: ${updated.role}, active: ${updated.active})${
        d.password ? " + รีเซ็ตรหัสผ่าน" : ""
      }`,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ data: updated });
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code === "P2002") {
      return NextResponse.json(
        { error: "เลขบัตรประชาชน, ชื่อผู้ใช้ หรือรหัสบุคลากรซ้ำกับบัญชีอื่น" },
        { status: 409 },
      );
    }
    console.error("Update user error:", err);
    return NextResponse.json(
      { error: "แก้ไขข้อมูลผู้ใช้งานไม่สำเร็จ" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const targetId = Number(id);
  if (!Number.isInteger(targetId) || targetId <= 0) {
    return NextResponse.json(
      { error: "รหัสผู้ใช้ไม่ถูกต้อง" },
      { status: 400 },
    );
  }

  if (targetId === session.id) {
    return NextResponse.json(
      { error: "ไม่สามารถลบบัญชีผู้ใช้งานที่กำลังเข้าสู่ระบบอยู่ได้" },
      { status: 400 },
    );
  }

  try {
    const deleted = await prisma.user.delete({
      where: { id: targetId },
      select: {
        code: true,
        cid: true,
        username: true,
        pname: true,
        fname: true,
        lname: true,
      },
    });

    await recordAuditLog({
      user: session,
      action: "DELETE_USER",
      target:
        deleted.cid ?? deleted.code ?? deleted.username ?? String(targetId),
      detail: `ลบผู้ใช้งาน ${deleted.pname}${deleted.fname} ${deleted.lname}`,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete user error:", err);
    return NextResponse.json(
      { error: "ลบผู้ใช้งานไม่สำเร็จ" },
      { status: 500 },
    );
  }
}
