import mysql from "mysql2/promise";

const globalForHis = globalThis as unknown as {
  hisPool?: mysql.Pool;
};

export const hisDb =
  globalForHis.hisPool ??
  mysql.createPool({
    host: process.env.HIS_DB_HOST,
    port: Number(process.env.HIS_DB_PORT ?? 3306),
    user: process.env.HIS_DB_USER,
    password: process.env.HIS_DB_PASS,
    database: process.env.HIS_DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    dateStrings: true,
  });

if (process.env.NODE_ENV !== "production") {
  globalForHis.hisPool = hisDb;
}
