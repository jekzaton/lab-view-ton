import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { encryptSecret } from "@/lib/crypto";
import { getClientIp, recordAuditLog } from "@/lib/audit";
import { invalidateHisPool } from "@/lib/his-db";

const dbConfigSchema = z.object({
  host: z.string().trim().min(1, "กรุณาระบุ Host / IP").max(200),
  port: z.string().trim().regex(/^\d+$/, "Port ต้องเป็นตัวเลข").max(6),
  database: z.string().trim().min(1, "กรุณาระบุชื่อฐานข้อมูล").max(100),
  username: z.string().trim().min(1, "กรุณาระบุ Username").max(100),
  password: z.string().max(200).optional(),
  charset: z.string().trim().max(40).default("utf8mb4"),
  connectionLimit: z
    .string()
    .trim()
    .regex(/^\d+$/, "Connection limit ต้องเป็นตัวเลข")
    .default("10"),
});

const patchSchema = z.object({
  target: z.enum(["his", "web"]),
  config: dbConfigSchema,
});

function prefixOf(target: "his" | "web") {
  return target === "his" ? "his_db" : "web_db";
}

function readDbConfig(map: Record<string, string>, target: "his" | "web") {
  const p = prefixOf(target);
  const envFallback =
    target === "his"
      ? {
          host: process.env.HIS_DB_HOST || "127.0.0.1",
          port: process.env.HIS_DB_PORT || "3306",
          database: process.env.HIS_DB_NAME || "hos",
          username: process.env.HIS_DB_USER || "",
          charset: process.env.HIS_DB_CHARSET || "tis620",
        }
      : {
          host: "127.0.0.1",
          port: "3306",
          database: "lab_view",
          username: "",
          charset: "utf8mb4",
        };

  return {
    host: map[`${p}_host`] || envFallback.host,
    port: map[`${p}_port`] || envFallback.port,
    database: map[`${p}_name`] || envFallback.database,
    username: map[`${p}_user`] || envFallback.username,
    charset: map[`${p}_charset`] || envFallback.charset,
    connectionLimit: map[`${p}_pool`] || "10",
    hasPassword: Boolean(map[`${p}_pass`]),
    updatedAt: map[`${p}_updated_at`] || null,
  };
}

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rows = await prisma.systemSetting.findMany({
    where: {
      OR: [
        { key: { startsWith: "his_db_" } },
        { key: { startsWith: "web_db_" } },
      ],
    },
    select: { key: true, value: true },
  });

  const map: Record<string, string> = {};
  for (const r of rows) map[r.key] = r.value;

  return NextResponse.json({
    data: {
      his: readDbConfig(map, "his"),
      web: readDbConfig(map, "web"),
    },
  });
}

export async function PATCH(req: Request) {
  await invalidateHisPool();
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "ข้อมูลไม่ถูกต้อง" },
      { status: 400 },
    );
  }

  const { target, config } = parsed.data;
  const p = prefixOf(target);
  const nowIso = new Date().toISOString();

  const entries: Array<[string, string]> = [
    [`${p}_host`, config.host],
    [`${p}_port`, config.port],
    [`${p}_name`, config.database],
    [`${p}_user`, config.username],
    [`${p}_charset`, config.charset || "utf8mb4"],
    [`${p}_pool`, config.connectionLimit || "10"],
    [`${p}_updated_at`, nowIso],
  ];

  // อัปเดตรหัสผ่านเฉพาะเมื่อผู้ใช้กรอกรหัสผ่านใหม่เท่านั้น
  if (config.password && config.password.length > 0) {
    entries.push([`${p}_pass`, encryptSecret(config.password)]);
  }

  try {
    await prisma.$transaction(
      entries.map(([key, value]) =>
        prisma.systemSetting.upsert({
          where: { key },
          create: { key, value },
          update: { value },
        }),
      ),
    );

    await recordAuditLog({
      user: session,
      action: "UPDATE_DB_SETTINGS",
      target: target === "his" ? "HIS_DB" : "WEB_DB",
      detail: `อัปเดตการตั้งค่าฐานข้อมูล ${target.toUpperCase()} (${config.host}:${config.port}/${config.database})`,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({
      ok: true,
      updatedAt: nowIso,
      message: `บันทึกการตั้งค่าฐานข้อมูล ${target.toUpperCase()} เรียบร้อย`,
    });
  } catch (err) {
    console.error("Save DB settings error:", err);
    return NextResponse.json(
      { error: "ไม่สามารถบันทึกการตั้งค่าฐานข้อมูลได้" },
      { status: 500 },
    );
  }
}
