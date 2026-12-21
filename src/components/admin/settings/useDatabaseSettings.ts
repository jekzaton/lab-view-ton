"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { api } from "@/lib/api";
import {
  EMPTY_DB_CONFIG,
  type DbConnectionFormState,
  type DbTarget,
  type DbTestResult,
} from "@/components/admin/settings/dbTypes";

function getErrMsg(err: unknown, fallback: string) {
  return (
    (err as { response?: { data?: { error?: string } } })?.response?.data
      ?.error ?? fallback
  );
}

export function useDatabaseSettings() {
  const [his, setHis] = useState<DbConnectionFormState>({
    ...EMPTY_DB_CONFIG,
    database: "hos",
    charset: "tis620",
  });
  const [web, setWeb] = useState<DbConnectionFormState>({
    ...EMPTY_DB_CONFIG,
    database: "lab_view",
    charset: "utf8mb4",
  });

  const [loading, setLoading] = useState(true);
  const [savingTarget, setSavingTarget] = useState<DbTarget | null>(null);
  const [testingTarget, setTestingTarget] = useState<DbTarget | null>(null);
  const [testResults, setTestResults] = useState<
    Partial<Record<DbTarget, DbTestResult>>
  >({});

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/admin/settings/db")
      .then((res) => {
        if (cancelled) return;
        const data = res.data?.data;
        if (data?.his) setHis({ ...data.his, password: "" });
        if (data?.web) setWeb({ ...data.web, password: "" });
      })
      .catch(() => {
        if (!cancelled) {
          toast.error("โหลดการตั้งค่าฐานข้อมูลไม่สำเร็จ", {
            toastId: "db-settings-load-error",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const updateField = useCallback(
    <K extends keyof DbConnectionFormState>(
      target: DbTarget,
      key: K,
      value: DbConnectionFormState[K],
    ) => {
      const setter = target === "his" ? setHis : setWeb;
      setter((prev) => ({ ...prev, [key]: value }));
      // ล้างผลทดสอบเก่าเมื่อแก้ไขค่า
      setTestResults((prev) => ({ ...prev, [target]: undefined }));
    },
    [],
  );

  const testConnection = useCallback(
    async (target: DbTarget) => {
      const cfg = target === "his" ? his : web;
      setTestingTarget(target);
      try {
        const res = await api.post("/api/admin/settings/test-db", {
          target,
          host: cfg.host,
          port: cfg.port,
          database: cfg.database,
          username: cfg.username,
          password: cfg.password || undefined,
          charset: cfg.charset,
        });
        const latencyMs = Number(res.data?.latencyMs ?? 0);
        const msg = res.data?.message ?? `เชื่อมต่อสำเร็จ (${latencyMs} ms)`;
        setTestResults((prev) => ({
          ...prev,
          [target]: { ok: true, latencyMs, message: msg },
        }));
        toast.success(msg, { toastId: `db-test-ok-${target}` });
      } catch (err: unknown) {
        const msg = getErrMsg(err, "ไม่สามารถเชื่อมต่อฐานข้อมูลได้");
        const latencyMs = Number(
          (err as { response?: { data?: { latencyMs?: number } } })?.response
            ?.data?.latencyMs ?? 0,
        );
        setTestResults((prev) => ({
          ...prev,
          [target]: { ok: false, latencyMs, message: msg },
        }));
        toast.error(msg, { toastId: `db-test-err-${target}` });
      } finally {
        setTestingTarget(null);
      }
    },
    [his, web],
  );

  const saveConnection = useCallback(
    async (target: DbTarget) => {
      const cfg = target === "his" ? his : web;
      setSavingTarget(target);
      try {
        const res = await api.patch("/api/admin/settings/db", {
          target,
          config: {
            host: cfg.host,
            port: cfg.port,
            database: cfg.database,
            username: cfg.username,
            password: cfg.password || undefined,
            charset: cfg.charset,
            connectionLimit: cfg.connectionLimit,
          },
        });
        const updatedAt = res.data?.updatedAt ?? new Date().toISOString();
        const setter = target === "his" ? setHis : setWeb;
        setter((prev) => ({
          ...prev,
          password: "",
          hasPassword: prev.hasPassword || Boolean(prev.password),
          updatedAt,
        }));
        toast.success(
          res.data?.message ??
            `บันทึกการตั้งค่า ${target.toUpperCase()} DB เรียบร้อย`,
          { toastId: `db-save-ok-${target}` },
        );
      } catch (err: unknown) {
        toast.error(getErrMsg(err, "บันทึกการตั้งค่าฐานข้อมูลไม่สำเร็จ"), {
          toastId: `db-save-err-${target}`,
        });
      } finally {
        setSavingTarget(null);
      }
    },
    [his, web],
  );

  return {
    his,
    web,
    loading,
    savingTarget,
    testingTarget,
    testResults,
    updateField,
    testConnection,
    saveConnection,
  };
}
