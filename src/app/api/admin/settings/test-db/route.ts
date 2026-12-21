import { NextResponse } from "next/server";
import mysql from "mysql2/promise";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { decryptSecret } from "@/lib/crypto";

const testSchema = z.object({
  target: z.enum(["his", "web"]),
  host: z.string().trim().min(1),
  port: z.string().trim().regex(/^\d+$/),
  database: z.string().trim().min(1),
  username: z.string().trim().min(1),
  password: z.string().optional(),
  charset: z.string().trim().optional(),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = testSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: "กรุณากรอกข้อมูลการเชื่อมต่อให้ครบถ้วน" },
      { status: 400 },
    );
  }

  const d = parsed.data;
  let passwordToUse = d.password ?? "";

  if (!passwordToUse) {
    const passKey = d.target === "his" ? "his_db_pass" : "web_db_pass";
    const row = await prisma.systemSetting.findUnique({
      where: { key: passKey },
      select: { value: true },
    });
    if (row?.value) {
      try {
        passwordToUse = decryptSecret(row.value);
      } catch {
        return NextResponse.json(
          {
            error:
              "ไม่สามารถถอดรหัสรหัสผ่านเดิมได้ กรุณากรอกรหัสผ่านใหม่อีกครั้ง",
          },
          { status: 400 },
        );
      }
    }
  }

  const start = Date.now();
  let conn: mysql.Connection | null = null;

  try {
    conn = await mysql.createConnection({
      host: d.host,
      port: Number(d.port),
      user: d.username,
      password: passwordToUse,
      database: d.database,
      charset: d.charset || undefined,
      connectTimeout: 5000,
    });

    await conn.query("SELECT 1 AS ok");
    const latencyMs = Date.now() - start;

    return NextResponse.json({
      ok: true,
      latencyMs,
      message: `เชื่อมต่อฐานข้อมูล ${d.target.toUpperCase()} สำเร็จ (${latencyMs} ms)`,
    });
  } catch (err) {
    const latencyMs = Date.now() - start;
    const msg =
      err instanceof Error ? err.message : "ไม่สามารถเชื่อมต่อฐานข้อมูลได้";
    return NextResponse.json(
      {
        ok: false,
        latencyMs,
        error: msg,
      },
      { status: 400 },
    );
  } finally {
    if (conn) {
      await conn.end().catch(() => {});
    }
  }
}
