import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getClientIp, recordAuditLog } from "@/lib/audit";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: {
      id: true,
      code: true,
      username: true,
      pname: true,
      fname: true,
      lname: true,
      licenseno: true,
      cid: true,
      role: true,
      active: true,
      lastLoginAt: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    return NextResponse.json(
      { error: "ไม่พบข้อมูลผู้ใช้งาน" },
      { status: 404 },
    );
  }

  return NextResponse.json({ data: user });
}

const patchProfileSchema = z
  .object({
    mode: z.enum(["info", "password"]).default("info"),
    // สำหรับ mode = "info"
    pname: z.string().trim().max(50).optional(),
    fname: z.string().trim().min(1, "กรุณาระบุชื่อ").max(100).optional(),
    lname: z.string().trim().min(1, "กรุณาระบุนามสกุล").max(100).optional(),
    licenseno: z.string().trim().max(50).optional(),
    // สำหรับ mode = "password" (ไม่ต้องใส่รหัสผ่านปัจจุบัน)
    newPassword: z
      .string()
      .min(6, "รหัสผ่านใหม่ต้องมีอย่างน้อย 6 ตัวอักษร")
      .max(100)
      .optional(),
    confirmPassword: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.mode === "password") {
      if (!data.newPassword) {
        ctx.addIssue({
          code: "custom",
          path: ["newPassword"],
          message: "กรุณากรอกรหัสผ่านใหม่",
        });
      }
      if (!data.confirmPassword) {
        ctx.addIssue({
          code: "custom",
          path: ["confirmPassword"],
          message: "กรุณายืนยันรหัสผ่านใหม่",
        });
      }
      if (
        data.newPassword &&
        data.confirmPassword &&
        data.newPassword !== data.confirmPassword
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["confirmPassword"],
          message: "รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน",
        });
      }
    }
  });

export async function PATCH(req: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = patchProfileSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง" },
      { status: 400 },
    );
  }

  const d = parsed.data;
  const ipAddress = getClientIp(req);

  try {
    if (d.mode === "password" && d.newPassword) {
      const passwordHash = await bcrypt.hash(d.newPassword, 12);

      await prisma.user.update({
        where: { id: session.id },
        data: { passwordHash },
      });

      await recordAuditLog({
        user: session,
        action: "CHANGE_PASSWORD",
        target: session.code || String(session.id),
        detail: "ผู้ใช้งานตั้ง/เปลี่ยนรหัสผ่านใหม่จากหน้าโปรไฟล์",
        ipAddress,
      });

      return NextResponse.json({
        ok: true,
        message: "เปลี่ยนรหัสผ่านใหม่เรียบร้อย",
      });
    }

    // โหมดแก้ไขข้อมูลส่วนตัว
    const updated = await prisma.user.update({
      where: { id: session.id },
      data: {
        ...(d.pname !== undefined ? { pname: d.pname } : {}),
        ...(d.fname !== undefined ? { fname: d.fname } : {}),
        ...(d.lname !== undefined ? { lname: d.lname } : {}),
        ...(d.licenseno !== undefined ? { licenseno: d.licenseno } : {}),
      },
      select: {
        id: true,
        code: true,
        username: true,
        pname: true,
        fname: true,
        lname: true,
        licenseno: true,
        cid: true,
        role: true,
        active: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    await recordAuditLog({
      user: session,
      action: "UPDATE_PROFILE",
      target:
        updated.cid ?? updated.code ?? updated.username ?? String(updated.id),
      detail: `อัปเดตข้อมูลโปรไฟล์ส่วนตัว (${updated.pname}${updated.fname} ${updated.lname})`,
      ipAddress,
    });

    return NextResponse.json({
      ok: true,
      data: updated,
      message: "บันทึกข้อมูลโปรไฟล์เรียบร้อย",
    });
  } catch (err) {
    console.error("Update profile error:", err);
    return NextResponse.json(
      { error: "ไม่สามารถบันทึกข้อมูลได้ กรุณาลองใหม่อีกครั้ง" },
      { status: 500 },
    );
  }
}
