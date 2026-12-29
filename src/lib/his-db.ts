// src/lib/his-db.ts
import mysql, { Pool } from "mysql2/promise";
import { prisma } from "@/lib/prisma";
import { decryptSecret } from "./crypto"; // ปรับชื่อฟังก์ชันให้ตรงกับ src/lib/crypto.ts ในโปรเจกต์

export interface HisDbConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  charset: string;
  connectionLimit: number;
}

const globalForHis = globalThis as unknown as {
  hisPool?: Pool;
  hisPoolSignature?: string;
  hisConfigFetchedAt?: number;
};

// อ่านค่าใหม่จาก DB อย่างน้อยทุก 10 วินาที (หรือทันทีเมื่อเรียก invalidateHisPool)
const CONFIG_TTL_MS = 10_000;

function safeDecrypt(value?: string | null): string {
  if (!value) return "";
  try {
    return decryptSecret(value);
  } catch {
    return value;
  }
}

function buildSignature(cfg: HisDbConfig): string {
  return JSON.stringify({
    host: cfg.host,
    port: cfg.port,
    database: cfg.database,
    user: cfg.user,
    password: cfg.password,
    charset: cfg.charset,
    connectionLimit: cfg.connectionLimit,
  });
}

/**
 * โหลดค่าการเชื่อมต่อ HIS จากตาราง system_settings
 * หากยังไม่มีใน DB จะ fallback ไปใช้ค่าจาก .env
 */
export async function loadHisDbConfig(): Promise<HisDbConfig> {
  const rows = await prisma.systemSetting.findMany({
    where: {
      key: {
        in: [
          "his_db_host",
          "his_db_port",
          "his_db_name",
          "his_db_user",
          "his_db_pass",
          "his_db_charset",
          "his_db_pool_size",
        ],
      },
    },
  });

  const map = new Map(rows.map((r) => [r.key, r.value ?? ""]));

  const host = map.get("his_db_host") || process.env.HIS_DB_HOST || "127.0.0.1";
  const port = Number(
    map.get("his_db_port") || process.env.HIS_DB_PORT || 3306,
  );
  const database = map.get("his_db_name") || process.env.HIS_DB_NAME || "hos";
  const user = map.get("his_db_user") || process.env.HIS_DB_USER || "";
  const rawPass = map.get("his_db_pass");
  const password = rawPass
    ? safeDecrypt(rawPass)
    : process.env.HIS_DB_PASS || "";
  const charset = map.get("his_db_charset") || "tis620";
  const connectionLimit = Number(map.get("his_db_pool_size") || 10);

  return {
    host,
    port: Number.isFinite(port) && port > 0 ? port : 3306,
    database,
    user,
    password,
    charset,
    connectionLimit:
      Number.isFinite(connectionLimit) && connectionLimit > 0
        ? Math.min(connectionLimit, 50)
        : 10,
  };
}

/**
 * ล้าง pool ปัจจุบัน (เรียกทันทีหลังจากบันทึกค่า DB ใหม่ใน /api/admin/settings/db)
 */
export async function invalidateHisPool(): Promise<void> {
  const oldPool = globalForHis.hisPool;
  globalForHis.hisPool = undefined;
  globalForHis.hisPoolSignature = undefined;
  globalForHis.hisConfigFetchedAt = 0;

  if (oldPool) {
    try {
      await oldPool.end();
    } catch {
      // ป้องกัน error กรณี connection เดิมปิดไปแล้ว
    }
  }
}

/**
 * คืนค่า MySQL Pool ที่ตรงกับหน้า "ตั้งค่าฐานข้อมูล" ล่าสุด
 */
export async function getHisPool(): Promise<Pool> {
  const now = Date.now();
  if (
    globalForHis.hisPool &&
    globalForHis.hisConfigFetchedAt &&
    now - globalForHis.hisConfigFetchedAt < CONFIG_TTL_MS
  ) {
    return globalForHis.hisPool;
  }

  const cfg = await loadHisDbConfig();
  const nextSignature = buildSignature(cfg);

  if (globalForHis.hisPool && globalForHis.hisPoolSignature === nextSignature) {
    globalForHis.hisConfigFetchedAt = now;
    return globalForHis.hisPool;
  }

  // ค่าการเชื่อมต่อเปลี่ยน -> ปิด pool เก่าแล้วสร้างใหม่
  if (globalForHis.hisPool) {
    try {
      await globalForHis.hisPool.end();
    } catch {
      // ignore
    }
  }

  const pool = mysql.createPool({
    host: cfg.host,
    port: cfg.port,
    database: cfg.database,
    user: cfg.user,
    password: cfg.password,
    charset: cfg.charset,
    waitForConnections: true,
    connectionLimit: cfg.connectionLimit,
    queueLimit: 0,
    connectTimeout: 8_000,
    timezone: "+07:00",
  });

  globalForHis.hisPool = pool;
  globalForHis.hisPoolSignature = nextSignature;
  globalForHis.hisConfigFetchedAt = now;

  return pool;
}
