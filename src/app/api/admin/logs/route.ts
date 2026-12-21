import { NextResponse, type NextRequest } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { LOG_RETENTION_DAYS, pruneExpiredAuditLogs } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // ลบ Log ที่เกิน 90 วันอัตโนมัติทุกครั้งที่แอดมินเปิดดู
  const prunedCount = await pruneExpiredAuditLogs(LOG_RETENTION_DAYS);

  const page = Math.max(1, Number(req.nextUrl.searchParams.get("page") ?? 1));
  const pageSizeRaw = Number(req.nextUrl.searchParams.get("pageSize") ?? 20);
  const pageSize = [10, 20, 50, 100].includes(pageSizeRaw) ? pageSizeRaw : 20;
  const search = (req.nextUrl.searchParams.get("q") ?? "").trim();
  const action = (req.nextUrl.searchParams.get("action") ?? "ALL").trim();
  const startDate = (req.nextUrl.searchParams.get("startDate") ?? "").trim();
  const endDate = (req.nextUrl.searchParams.get("endDate") ?? "").trim();

  const where: Prisma.AuditLogWhereInput = {};
  if (action && action !== "ALL") where.action = action;

  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) {
      where.createdAt.gte = new Date(`${startDate}T00:00:00.000+07:00`);
    }
    if (endDate) {
      where.createdAt.lte = new Date(`${endDate}T23:59:59.999+07:00`);
    }
  }

  if (search) {
    where.OR = [
      { userName: { contains: search } },
      { target: { contains: search } },
      { detail: { contains: search } },
      { ipAddress: { contains: search } },
      { action: { contains: search } },
    ];
  }

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const [total, data, allCount, todayCount, loginCount, alertCount] =
    await Promise.all([
      prisma.auditLog.count({ where }),
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.auditLog.count(),
      prisma.auditLog.count({ where: { createdAt: { gte: startOfToday } } }),
      prisma.auditLog.count({ where: { action: "LOGIN" } }),
      prisma.auditLog.count({
        where: {
          OR: [
            { action: { contains: "FAIL" } },
            { action: { contains: "DELETE" } },
          ],
        },
      }),
    ]);

  return NextResponse.json({
    data,
    total,
    page,
    pageSize,
    retentionDays: LOG_RETENTION_DAYS,
    prunedCount,
    stats: {
      total: allCount,
      today: todayCount,
      logins: loginCount,
      alerts: alertCount,
    },
  });
}

export async function DELETE() {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const deleted = await pruneExpiredAuditLogs(LOG_RETENTION_DAYS);
  return NextResponse.json({ ok: true, deleted });
}
