import { prisma } from "@/lib/prisma";
import type { SessionUser } from "@/lib/auth";

export const LOG_RETENTION_DAYS = 90;

export async function pruneExpiredAuditLogs(
  retentionDays = LOG_RETENTION_DAYS,
): Promise<number> {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - retentionDays);

  const result = await prisma.auditLog.deleteMany({
    where: { createdAt: { lt: cutoff } },
  });
  return result.count;
}

export async function recordAuditLog(params: {
  user?: SessionUser | null;
  action: string;
  target?: string;
  detail?: string;
  ipAddress?: string;
}) {
  try {
    await prisma.auditLog.create({
      data: {
        userId: params.user?.id ?? null,
        userName: params.user?.name ?? null,
        userRole: params.user?.role ?? null,
        action: params.action,
        target: params.target ?? null,
        detail: params.detail ?? null,
        ipAddress: params.ipAddress ?? null,
      },
    });

    // สุ่มทำความสะอาดอัตโนมัติเมื่อมีการบันทึกใหม่ (ลดภาระ DB)
    if (Math.random() < 0.1) {
      await pruneExpiredAuditLogs();
    }
  } catch (err) {
    console.error("Failed to record audit log:", err);
  }
}

export function normalizeIp(raw: string | null | undefined): string {
  if (!raw) return "unknown";
  let ip = raw.trim();
  if (!ip) return "unknown";

  // แปลง IPv6 loopback เป็น IPv4 ที่อ่านง่าย
  if (ip === "::1" || ip === "0:0:0:0:0:0:0:1") return "127.0.0.1";

  // ตัด prefix IPv4-mapped IPv6 เช่น ::ffff:172.16.0.10 -> 172.16.0.10
  if (ip.startsWith("::ffff:")) ip = ip.slice(7);

  return ip;
}

export function getClientIp(req: Request): string {
  const cfIp = req.headers.get("cf-connecting-ip");
  const realIp = req.headers.get("x-real-ip");
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0];

  return normalizeIp(cfIp || realIp || forwarded || "unknown");
}
