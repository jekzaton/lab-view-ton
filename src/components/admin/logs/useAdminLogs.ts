"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { api } from "@/lib/api";
import type { AuditLogRow, LogStats } from "@/components/admin/logs/types";

function formatNowTime(): string {
  return new Date().toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function useAdminLogs() {
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [total, setTotal] = useState(0);
  const [stats, setStats] = useState<LogStats>({
    total: 0,
    today: 0,
    logins: 0,
    alerts: 0,
  });
  const [retentionDays, setRetentionDays] = useState(90);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [query, setQuery] = useState("");
  const [action, setAction] = useState("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [loading, setLoading] = useState(true);
  const [pruning, setPruning] = useState(false);
  const [selectedLog, setSelectedLog] = useState<AuditLogRow | null>(null);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/admin/logs", {
        params: { page, pageSize, q: query, action, startDate, endDate },
      });
      setLogs(res.data?.data ?? []);
      setTotal(res.data?.total ?? 0);
      if (res.data?.stats) setStats(res.data.stats);
      if (res.data?.retentionDays) setRetentionDays(res.data.retentionDays);
      setLastUpdated(formatNowTime());
    } catch {
      toast.error("โหลด Log การใช้งานไม่สำเร็จ", {
        toastId: "logs-load-error",
      });
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, query, action, startDate, endDate]);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/admin/logs", {
        params: { page, pageSize, q: query, action, startDate, endDate },
      })
      .then((res) => {
        if (cancelled) return;
        setLogs(res.data?.data ?? []);
        setTotal(res.data?.total ?? 0);
        if (res.data?.stats) setStats(res.data.stats);
        if (res.data?.retentionDays) setRetentionDays(res.data.retentionDays);
        setLastUpdated(formatNowTime());
      })
      .catch(() => {
        if (!cancelled) {
          toast.error("โหลด Log การใช้งานไม่สำเร็จ", {
            toastId: "logs-load-error",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [page, pageSize, query, action, startDate, endDate]);

  const hasFilters =
    query.trim().length > 0 ||
    action !== "ALL" ||
    Boolean(startDate) ||
    Boolean(endDate);

  function handleQueryChange(v: string) {
    setQuery(v);
    setPage(1);
  }

  function handleActionChange(v: string) {
    setAction(v);
    setPage(1);
  }

  function handleStartDateChange(v: string) {
    setStartDate(v);
    setPage(1);
  }

  function handleEndDateChange(v: string) {
    setEndDate(v);
    setPage(1);
  }

  function clearFilters() {
    setQuery("");
    setAction("ALL");
    setStartDate("");
    setEndDate("");
    setPage(1);
  }

  async function handleManualPrune() {
    setPruning(true);
    try {
      const res = await api.delete("/api/admin/logs");
      toast.success(
        `ล้าง Log ที่เกิน ${retentionDays} วันเรียบร้อย (${res.data?.deleted ?? 0} รายการ)`,
      );
      await loadLogs();
    } catch {
      toast.error("ล้าง Log เก่าไม่สำเร็จ");
    } finally {
      setPruning(false);
    }
  }

  return {
    logs,
    total,
    stats,
    retentionDays,
    lastUpdated,
    page,
    pageSize,
    query,
    action,
    startDate,
    endDate,
    hasFilters,
    loading,
    pruning,
    selectedLog,
    setPage,
    setPageSize,
    setSelectedLog,
    handleQueryChange,
    handleActionChange,
    handleStartDateChange,
    handleEndDateChange,
    clearFilters,
    loadLogs,
    handleManualPrune,
  };
}
