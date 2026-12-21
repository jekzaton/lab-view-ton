export type DbTarget = "his" | "web";

export type DbConnectionFormState = {
  host: string;
  port: string;
  database: string;
  username: string;
  password: string;
  charset: string;
  connectionLimit: string;
  hasPassword: boolean;
  updatedAt: string | null;
};

export interface DbTestResult {
  ok: boolean;
  latencyMs: number;
  message: string;
}

export const EMPTY_DB_CONFIG: DbConnectionFormState = {
  host: "127.0.0.1",
  port: "3306",
  database: "",
  username: "",
  password: "",
  charset: "utf8mb4",
  connectionLimit: "10",
  hasPassword: false,
  updatedAt: null,
};
