// src/app/api/admin/users/resync/route.ts
import { NextResponse, type NextRequest } from "next/server";
import type { RowDataPacket } from "mysql2";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getHisPool } from "@/lib/his-db";
import { getSession } from "@/lib/auth";
import { getClientIp, recordAuditLog } from "@/lib/audit";

function normalizeCid(raw: unknown): string | null {
  if (raw == null) return null;
  const digits = String(raw).replace(/\D/g, "");
  return digits.length === 13 ? digits : null;
}

export interface HisDoctorPreview {
  code: string;
  licenseno: string;
  cid: string | null;
  rawCid: string;
  pname: string;
  fname: string;
  lname: string;
  positionId: string;
  existsInApp: boolean;
  duplicateInHis: boolean;
  validCid: boolean;
}

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const mode =
    req.nextUrl.searchParams.get("mode") === "all" ? "all" : "position1";
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();

  try {
    const hisPool = await getHisPool();
    const whereClause =
      mode === "position1"
        ? `WHERE d.active = 'Y' AND d.position_id = '1'`
        : `WHERE d.active = 'Y'`;

    const [rows] = await hisPool.execute<RowDataPacket[]>(`
      SELECT
        TRIM(d.code) AS code,
        COALESCE(TRIM(d.licenseno), '') AS licenseno,
        COALESCE(TRIM(d.cid), '') AS cid,
        COALESCE(d.pname, '') AS pname,
        COALESCE(d.fname, '') AS fname,
        COALESCE(d.lname, '') AS lname,
        COALESCE(CAST(d.position_id AS CHAR), '') AS position_id
      FROM doctor d
      ${whereClause}
      ORDER BY d.fname ASC, d.lname ASC
    `);

    const existingUsers = await prisma.user.findMany({
      where: { cid: { not: null } },
      select: { cid: true },
    });
    const existingCidSet = new Set(existingUsers.map((u) => u.cid));

    // นับจำนวน CID ที่ซ้ำกันเองภายในข้อมูล HIS
    const hisCidCount = new Map<string, number>();
    for (const d of rows) {
      const cleanCid = normalizeCid(d.cid);
      if (cleanCid) {
        hisCidCount.set(cleanCid, (hisCidCount.get(cleanCid) ?? 0) + 1);
      }
    }

    let data: HisDoctorPreview[] = rows.map((d) => {
      const cleanCid = normalizeCid(d.cid);
      return {
        code: String(d.code ?? ""),
        licenseno: String(d.licenseno ?? ""),
        cid: cleanCid,
        rawCid: String(d.cid ?? ""),
        pname: String(d.pname ?? ""),
        fname: String(d.fname ?? ""),
        lname: String(d.lname ?? ""),
        positionId: String(d.position_id ?? ""),
        existsInApp: cleanCid ? existingCidSet.has(cleanCid) : false,
        duplicateInHis: cleanCid ? (hisCidCount.get(cleanCid) ?? 0) > 1 : false,
        validCid: Boolean(cleanCid),
      };
    });

    if (q) {
      data = data.filter((d) => {
        const fullName = `${d.pname}${d.fname} ${d.lname}`.toLowerCase();
        return (
          d.code.toLowerCase().includes(q) ||
          fullName.includes(q) ||
          d.licenseno.toLowerCase().includes(q) ||
          d.rawCid.toLowerCase().includes(q)
        );
      });
    }

    return NextResponse.json({ data, mode, total: data.length });
  } catch (err) {
    console.error("Preview HIS doctors error:", err);
    return NextResponse.json(
      { error: "ไม่สามารถดึงรายชื่อบุคลากรจาก HIS ได้" },
      { status: 500 },
    );
  }
}

const postSchema = z.object({
  mode: z.enum(["position1", "all"]).default("position1"),
  cids: z.array(z.string()).optional(),
});

export async function POST(req: Request) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const ipAddress = getClientIp(req);
  const body = await req.json().catch(() => ({}));
  const parsed = postSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "พารามิเตอร์ไม่ถูกต้อง" },
      { status: 400 },
    );
  }

  const { mode, cids } = parsed.data;
  const selectedCidSet =
    cids && cids.length > 0
      ? new Set(cids.map(normalizeCid).filter((v): v is string => Boolean(v)))
      : null;

  if (mode === "all" && (!selectedCidSet || selectedCidSet.size === 0)) {
    return NextResponse.json(
      { error: "กรุณาเลือกบุคลากรอย่างน้อย 1 รายการเพื่อนำเข้า" },
      { status: 400 },
    );
  }

  try {
    const hisPool = await getHisPool();
    const whereClause =
      selectedCidSet || mode === "all"
        ? `WHERE d.active = 'Y'`
        : `WHERE d.active = 'Y' AND d.position_id = '1'`;

    const [doctors] = await hisPool.execute<RowDataPacket[]>(`
      SELECT
        NULLIF(TRIM(d.code), '') AS code,
        COALESCE(TRIM(d.licenseno), '') AS licenseno,
        NULLIF(TRIM(d.cid), '') AS cid,
        COALESCE(d.pname, '') AS pname,
        COALESCE(d.fname, '') AS fname,
        COALESCE(d.lname, '') AS lname
      FROM doctor d
      ${whereClause}
    `);

    // ดึง CID, username และ code ที่มีอยู่แล้วทั้งหมด เพื่อกันซ้ำแบบเข้มงวด
    const existingUsers = await prisma.user.findMany({
      select: { code: true, cid: true, username: true },
    });

    const existingCidSet = new Set<string>();
    const existingCodeSet = new Set<string>();
    const existingUsernameSet = new Set<string>();

    for (const u of existingUsers) {
      if (u.cid) existingCidSet.add(u.cid);
      if (u.code) existingCodeSet.add(u.code);
      if (u.username) existingUsernameSet.add(u.username);
    }

    // ตรวจหา CID ที่ซ้ำกันเองภายในผลลัพธ์ HIS
    const hisCidCount = new Map<string, number>();
    for (const d of doctors) {
      const cid = normalizeCid(d.cid);
      if (cid) {
        hisCidCount.set(cid, (hisCidCount.get(cid) ?? 0) + 1);
      }
    }

    let created = 0;
    let skippedExisting = 0;
    let skippedDuplicateInHis = 0;
    let skippedInvalidCid = 0;

    await prisma.$transaction(
      async (tx) => {
        for (const d of doctors) {
          const cid = normalizeCid(d.cid);
          if (!cid) {
            skippedInvalidCid += 1;
            continue;
          }

          if (selectedCidSet && !selectedCidSet.has(cid)) {
            continue;
          }

          // 1. บล็อกถ้า CID ซ้ำกันเองใน HIS
          if ((hisCidCount.get(cid) ?? 0) > 1) {
            skippedDuplicateInHis += 1;
            continue;
          }

          // 2. บล็อกถ้า CID (หรือ username=cid) มีในระบบแล้ว
          if (existingCidSet.has(cid) || existingUsernameSet.has(cid)) {
            skippedExisting += 1;
            continue;
          }

          const hisCode = d.code ? String(d.code).trim() : null;
          const safeCode =
            hisCode && !existingCodeSet.has(hisCode) ? hisCode : null;

          await tx.user.create({
            data: {
              cid,
              username: cid,
              code: safeCode,
              pname: String(d.pname),
              fname: String(d.fname),
              lname: String(d.lname),
              licenseno: String(d.licenseno),
              active: "Y",
              role: "user",
            },
          });

          existingCidSet.add(cid);
          existingUsernameSet.add(cid);
          if (safeCode) existingCodeSet.add(safeCode);
          created += 1;
        }

        await tx.syncLog.create({
          data: {
            triggeredBy: session.id,
            totalFetched: selectedCidSet ? selectedCidSet.size : doctors.length,
            totalUpserted: created,
            status: "SUCCESS",
          },
        });
      },
      { maxWait: 10000, timeout: 60000 },
    );

    const modeLabel =
      mode === "position1"
        ? "เฉพาะตำแหน่ง position_id = 1"
        : "เลือกนำเข้าจาก Active ทั้งหมด";

    const skipSummary = [
      skippedExisting > 0 ? `ซ้ำในระบบ ${skippedExisting}` : "",
      skippedDuplicateInHis > 0 ? `ซ้ำใน HIS ${skippedDuplicateInHis}` : "",
      skippedInvalidCid > 0 ? `CID ไม่ครบ 13 หลัก ${skippedInvalidCid}` : "",
    ]
      .filter(Boolean)
      .join(", ");

    await recordAuditLog({
      user: session,
      action: "RESYNC_HIS",
      target: "doctor.cid -> users.cid",
      detail: `Resync จาก HIS (${modeLabel}) เพิ่มใหม่ ${created} รายการ${
        skipSummary ? ` (ข้าม: ${skipSummary})` : ""
      }`,
      ipAddress,
    });

    return NextResponse.json({
      ok: true,
      count: created,
      skippedExisting,
      skippedDuplicateInHis,
      skippedInvalidCid,
    });
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Unknown error";
    console.error("Resync error:", err);

    await prisma.syncLog
      .create({
        data: {
          triggeredBy: session.id,
          status: "FAILED",
          errorMessage,
        },
      })
      .catch(() => undefined);

    await recordAuditLog({
      user: session,
      action: "RESYNC_HIS_FAILED",
      target: "doctor.cid -> users.cid",
      detail: `Resync จาก HIS ไม่สำเร็จ: ${errorMessage}`,
      ipAddress,
    });

    return NextResponse.json(
      { error: "Resync จาก HIS ไม่สำเร็จ" },
      { status: 500 },
    );
  }
}
