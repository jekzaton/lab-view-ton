import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getClientIp, LOG_RETENTION_DAYS, recordAuditLog } from "@/lib/audit";

const DEFAULT_SETTINGS: Record<string, string> = {
  hospital_name: "โรงพยาบาลยางตลาด",
  app_title: "LabView HIS",
  default_page_size: "20",
  log_retention_days: String(LOG_RETENTION_DAYS),
  auto_refresh_seconds: "0",
  pdpa_warning_enabled: "true",
};

const putSchema = z.object({
  hospital_name: z.string().trim().min(1, "กรุณาระบุชื่อโรงพยาบาล").max(150),
  app_title: z.string().trim().min(1, "กรุณาระบุชื่อระบบ").max(100),
  default_page_size: z.enum(["10", "20", "50", "100"]),
  log_retention_days: z
    .string()
    .regex(/^\d+$/, "จำนวนวันต้องเป็นตัวเลขเท่านั้น")
    .refine(
      (v) => Number(v) >= 7 && Number(v) <= 365,
      "ระยะเวลาเก็บ Log ต้องอยู่ระหว่าง 7 ถึง 365 วัน",
    ),
  auto_refresh_seconds: z.enum(["0", "30", "60", "120", "300"]),
  pdpa_warning_enabled: z.enum(["true", "false"]),
});

export async function GET() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const rows = await prisma.systemSetting.findMany();
  const merged = { ...DEFAULT_SETTINGS };
  let lastUpdatedAt: string | null = null;

  for (const r of rows) {
    merged[r.key] = r.value;
    const iso = r.updatedAt.toISOString();
    if (!lastUpdatedAt || iso > lastUpdatedAt) {
      lastUpdatedAt = iso;
    }
  }

  return NextResponse.json({
    data: merged,
    lastUpdatedAt,
  });
}

export async function PUT(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const parsed = putSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "ข้อมูลตั้งค่าไม่ถูกต้อง" },
      { status: 400 },
    );
  }

  const entries = Object.entries(parsed.data);

  try {
    await prisma.$transaction(
      entries.map(([key, value]) =>
        prisma.systemSetting.upsert({
          where: { key },
          update: { value, updatedBy: session.id },
          create: { key, value, updatedBy: session.id },
        }),
      ),
    );

    await recordAuditLog({
      user: session,
      action: "UPDATE_SETTING",
      target: "system_settings",
      detail: `อัปเดตการตั้งค่าระบบ: ${parsed.data.app_title} | เก็บ Log ${parsed.data.log_retention_days} วัน | แถว/หน้า ${parsed.data.default_page_size} | PDPA ${
        parsed.data.pdpa_warning_enabled === "true" ? "เปิด" : "ปิด"
      }`,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({
      ok: true,
      data: parsed.data,
      lastUpdatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error("Update settings error:", err);
    return NextResponse.json(
      { error: "บันทึกการตั้งค่าระบบไม่สำเร็จ" },
      { status: 500 },
    );
  }
}
