"use client";
import { useState } from "react";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Save,
  Server,
  User,
} from "lucide-react";
import type {
  DbConnectionFormState,
  DbTarget,
  DbTestResult,
} from "@/components/admin/settings/dbTypes";

interface DbConnectionFormProps {
  target: DbTarget;
  title: string;
  subtitle: string;
  badgeText: string;
  config: DbConnectionFormState;
  saving: boolean;
  testing: boolean;
  testResult?: DbTestResult;
  note?: string;
  onChange: <K extends keyof DbConnectionFormState>(
    key: K,
    value: DbConnectionFormState[K],
  ) => void;
  onTest: () => void;
  onSave: () => void;
}

export function DbConnectionForm({
  target,
  title,
  subtitle,
  badgeText,
  config,
  saving,
  testing,
  testResult,
  note,
  onChange,
  onTest,
  onSave,
}: DbConnectionFormProps) {
  const [showPass, setShowPass] = useState(false);

  const isHis = target === "his";
  const inputCls =
    "w-full rounded-xl border border-sky-200/80 dark:border-slate-700 bg-white/85 dark:bg-slate-800/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-sky-400/40 focus:border-sky-300 transition";
  const labelCls = "text-xs font-semibold text-slate-600 dark:text-slate-300";

  return (
    <div className="rounded-2xl border border-sky-100/90 dark:border-slate-800 bg-white/75 dark:bg-slate-900/55 p-4 sm:p-5 flex flex-col h-full gap-4 shadow-2xs">
      {/* Sub-card Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ring-1 ring-inset ring-white/60 dark:ring-white/10 ${
              isHis
                ? "bg-gradient-to-br from-sky-500/15 to-cyan-500/15 text-sky-600 dark:text-sky-300"
                : "bg-gradient-to-br from-emerald-500/15 to-teal-500/15 text-emerald-600 dark:text-emerald-300"
            }`}
          >
            <Database className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                {title}
              </h4>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ring-1 ring-inset ${
                  isHis
                    ? "bg-sky-500/10 text-sky-700 dark:text-sky-300 ring-sky-200/80 dark:ring-sky-800/50"
                    : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 ring-emerald-200/80 dark:ring-emerald-800/50"
                }`}
              >
                {badgeText}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {subtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Host / Port */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-8 space-y-1.5">
          <label className={labelCls}>Host / IP Address</label>
          <div className="relative">
            <Server className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-sky-500 pointer-events-none" />
            <input
              type="text"
              value={config.host}
              onChange={(e) => onChange("host", e.target.value)}
              placeholder="127.0.0.1 หรือ db.hospital.local"
              className={`${inputCls} pl-9 font-mono text-xs sm:text-sm`}
            />
          </div>
        </div>
        <div className="sm:col-span-4 space-y-1.5">
          <label className={labelCls}>Port</label>
          <input
            type="text"
            inputMode="numeric"
            value={config.port}
            onChange={(e) =>
              onChange("port", e.target.value.replace(/\D/g, ""))
            }
            placeholder="3306"
            className={`${inputCls} font-mono text-xs sm:text-sm tabular-nums`}
          />
        </div>
      </div>

      {/* Database Name / Charset */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-7 space-y-1.5">
          <label className={labelCls}>ชื่อฐานข้อมูล (Database)</label>
          <input
            type="text"
            value={config.database}
            onChange={(e) => onChange("database", e.target.value)}
            placeholder={isHis ? "hos" : "lab_view"}
            className={`${inputCls} font-mono text-xs sm:text-sm`}
          />
        </div>
        <div className="sm:col-span-5 space-y-1.5">
          <label className={labelCls}>Charset</label>
          <select
            value={config.charset}
            onChange={(e) => onChange("charset", e.target.value)}
            className={`${inputCls} font-mono text-xs sm:text-sm`}
          >
            <option value="utf8mb4">utf8mb4</option>
            <option value="utf8">utf8</option>
            <option value="tis620">tis620 (HOSxP)</option>
          </select>
        </div>
      </div>

      {/* Username / Password */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-6 space-y-1.5">
          <label className={labelCls}>Username</label>
          <div className="relative">
            <User className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-teal-500 pointer-events-none" />
            <input
              type="text"
              autoComplete="off"
              value={config.username}
              onChange={(e) => onChange("username", e.target.value)}
              placeholder="db_user"
              className={`${inputCls} pl-9 font-mono text-xs sm:text-sm`}
            />
          </div>
        </div>
        <div className="sm:col-span-6 space-y-1.5">
          <label className={labelCls}>
            Password{" "}
            {config.hasPassword && (
              <span className="font-normal text-emerald-600 dark:text-emerald-400">
                (บันทึกแล้ว)
              </span>
            )}
          </label>
          <div className="relative">
            <Lock className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500 pointer-events-none" />
            <input
              type={showPass ? "text" : "password"}
              autoComplete="new-password"
              value={config.password}
              onChange={(e) => onChange("password", e.target.value)}
              placeholder={
                config.hasPassword
                  ? "เว้นว่างเพื่อใช้รหัสผ่านเดิม"
                  : "กรอกรหัสผ่าน"
              }
              className={`${inputCls} pl-9 pr-9 font-mono text-xs sm:text-sm`}
            />
            <button
              type="button"
              onClick={() => setShowPass((s) => !s)}
              aria-label={showPass ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
              className="absolute right-2 top-1/2 -translate-y-1/2 h-7 w-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
            >
              {showPass ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Pool Limit & Last Saved */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
        <div className="sm:col-span-5 space-y-1.5">
          <label className={labelCls}>Max Pool Connections</label>
          <input
            type="text"
            inputMode="numeric"
            value={config.connectionLimit}
            onChange={(e) =>
              onChange("connectionLimit", e.target.value.replace(/\D/g, ""))
            }
            placeholder="10"
            className={`${inputCls} font-mono text-xs sm:text-sm tabular-nums`}
          />
        </div>
        <div className="sm:col-span-7 text-[11px] text-slate-500 dark:text-slate-400 sm:text-right pb-2 tabular-nums">
          {config.updatedAt
            ? `บันทึกล่าสุด ${new Date(config.updatedAt).toLocaleString("th-TH")}`
            : "ยังไม่เคยบันทึกผ่านหน้าตั้งค่า"}
        </div>
      </div>

      {note && (
        <p className="rounded-xl border border-sky-100 dark:border-slate-800 bg-sky-50/50 dark:bg-slate-800/40 px-3 py-2 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
          {note}
        </p>
      )}

      {/* Test Result Banner */}
      {testResult && (
        <div
          className={`flex items-start gap-2 rounded-xl border px-3 py-2 text-xs ${
            testResult.ok
              ? "border-emerald-200/80 dark:border-emerald-800/50 bg-emerald-50/80 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300"
              : "border-rose-200/80 dark:border-rose-800/50 bg-rose-50/80 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300"
          }`}
        >
          {testResult.ok ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          )}
          <span className="break-words">{testResult.message}</span>
        </div>
      )}

      {/* Actions */}
      <div className="mt-auto pt-3 border-t border-sky-100/80 dark:border-slate-800 flex flex-wrap items-center justify-end gap-2">
        <button
          type="button"
          onClick={onTest}
          disabled={testing || saving}
          className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200/90 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-slate-700 px-3.5 py-2 text-xs font-semibold text-teal-700 dark:text-teal-300 shadow-xs transition active:scale-[0.98] disabled:opacity-55"
        >
          {testing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Activity className="h-3.5 w-3.5" />
          )}
          ทดสอบการเชื่อมต่อ
        </button>

        <button
          type="button"
          onClick={onSave}
          disabled={saving || testing}
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 hover:from-sky-600 hover:via-cyan-600 hover:to-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-cyan-500/20 ring-1 ring-inset ring-white/25 transition active:scale-[0.98] disabled:opacity-55"
        >
          {saving ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Save className="h-3.5 w-3.5" />
          )}
          บันทึก {target.toUpperCase()} DB
        </button>
      </div>
    </div>
  );
}
