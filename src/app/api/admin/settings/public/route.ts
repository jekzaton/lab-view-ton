// src/app/api/settings/public/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

const PUBLIC_KEYS = [
  "hospital_name",
  "app_title",
  "default_page_size",
  "log_retention_days",
  "auto_refresh_seconds",
  "pdpa_warning_enabled",
] as const;

const DEFAULTS: Record<string, string> = {
  hospital_name: "โรงพยาบาลยางตลาด",
  app_title: "LabView HIS",
  default_page_size: "20",
  log_retention_days: "90",
  auto_refresh_seconds: "0",
  pdpa_warning_enabled: "true",
};

export async function GET() {
  try {
    const rows = await prisma.systemSetting.findMany({
      where: { key: { in: [...PUBLIC_KEYS] } },
      select: { key: true, value: true },
    });

    const data = { ...DEFAULTS };
    for (const r of rows) {
      data[r.key] = r.value;
    }

    return NextResponse.json(
      { data },
      { headers: { "Cache-Control": "no-store, max-age=0" } },
    );
  } catch (err) {
    console.error("Load public settings error:", err);
    return NextResponse.json(
      { data: DEFAULTS },
      { headers: { "Cache-Control": "no-store, max-age=0" } },
    );
  }
}
