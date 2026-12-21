"use client";
import { useEffect } from "react";
import { Clock, FileText, Globe, Hash, User, X } from "lucide-react";
import {
  getActionStyle,
  type AuditLogRow,
} from "@/components/admin/logs/types";
import { IpBadge } from "./IpBadge";

interface LogDetailModalProps {
  log: AuditLogRow | null;
  onClose: () => void;
}

export function LogDetailModal({ log, onClose }: LogDetailModalProps) {
  useEffect(() => {
    if (!log) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [log, onClose]);

  if (!log) return null;

  const style = getActionStyle(log.action);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="log-detail-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg overflow-hidden rounded-[28px] border border-sky-200/70 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl shadow-[0_24px_64px_-16px_rgba(14,165,233,0.28)] ring-1 ring-inset ring-white/80 dark:ring-white/5">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-sky-100/90 dark:border-slate-800 bg-gradient-to-r from-sky-50/90 via-white/90 to-emerald-50/90 dark:from-slate-900 dark:to-slate-900">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 via-cyan-500 to-emerald-500 text-white shadow-sm">
              <FileText className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3
                id="log-detail-modal-title"
                className="text-base font-bold text-slate-900 dark:text-white truncate"
              >
                รายละเอียด Log การใช้งาน
              </h3>
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                Log ID: #{log.id}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="h-9 w-9 shrink-0 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${style.badge}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
              {log.action}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              <Clock className="h-3.5 w-3.5 text-sky-500" />
              {new Date(log.createdAt).toLocaleString("th-TH")}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-2xl border border-sky-100 dark:border-slate-800 bg-sky-50/40 dark:bg-slate-800/40 p-3.5 space-y-1">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                <User className="h-3 w-3 text-teal-500" />
                ผู้ใช้งาน
              </p>
              <p className="font-semibold text-slate-900 dark:text-white">
                {log.userName || "-"}
              </p>
              {log.userRole && (
                <p className="text-[11px] uppercase text-slate-500">
                  Role: {log.userRole}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-sky-100 dark:border-slate-800 bg-sky-50/40 dark:bg-slate-800/40 p-3.5 space-y-1">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                <Globe className="h-3 w-3 text-sky-500" />
                IP Address
              </p>
              <p className="font-mono font-semibold text-slate-900 dark:text-white">
                <IpBadge ip={log.ipAddress} variant="full" />
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-sky-100 dark:border-slate-800 bg-white/80 dark:bg-slate-800/30 p-3.5 space-y-1">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
              <Hash className="h-3 w-3 text-emerald-500" />
              เป้าหมาย (Target)
            </p>
            <p className="font-mono text-xs text-slate-700 dark:text-slate-200 break-all">
              {log.target || "-"}
            </p>
          </div>

          <div className="rounded-2xl border border-sky-100 dark:border-slate-800 bg-white/80 dark:bg-slate-800/30 p-4 space-y-1.5">
            <p className="text-[11px] font-semibold text-slate-500">
              รายละเอียดฉบับเต็ม
            </p>
            <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-wrap break-words">
              {log.detail || "-"}
            </p>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 px-5 py-2 text-sm font-semibold text-white shadow-sm transition active:scale-[0.98]"
            >
              ปิดหน้าต่าง
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
