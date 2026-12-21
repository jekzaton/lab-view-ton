"use client";
import { useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import type { PasswordFormValues } from "@/components/profile/types";

interface ChangePasswordCardProps {
  saving: boolean;
  onSubmit: (values: PasswordFormValues) => Promise<boolean>;
}

export function ChangePasswordCard({
  saving,
  onSubmit,
}: ChangePasswordCardProps) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const hasMinLength = newPassword.length >= 6;
  const hasMatch =
    newPassword.length > 0 &&
    confirmPassword.length > 0 &&
    newPassword === confirmPassword;
  const isMismatch =
    confirmPassword.length > 0 && newPassword !== confirmPassword;
  const canSubmit = hasMinLength && hasMatch && !saving;

  const inputCls =
    "w-full rounded-xl border bg-white/85 dark:bg-slate-800/70 pl-10 pr-10 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:bg-white dark:focus:bg-slate-800 focus:ring-2 transition";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!canSubmit) return;

    const ok = await onSubmit({ newPassword, confirmPassword });
    if (ok) {
      setNewPassword("");
      setConfirmPassword("");
      setShowNew(false);
      setShowConfirm(false);
    }
  }

  return (
    <section className="glass-panel h-full flex flex-col rounded-3xl overflow-hidden shadow-sm border border-sky-100/80 dark:border-slate-800/80">
      <div className="flex items-center gap-3.5 px-5 sm:px-6 py-4 border-b border-sky-100/80 dark:border-slate-800 bg-gradient-to-r from-emerald-50/75 via-white/60 to-sky-50/60 dark:from-slate-800/55 dark:to-slate-900/30">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/15 to-teal-500/15 text-emerald-600 dark:text-emerald-300 ring-1 ring-inset ring-white/60 dark:ring-white/10">
          <KeyRound className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
            ตั้งรหัสผ่านใหม่
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
            กรอกรหัสผ่านใหม่และยืนยันอีกครั้ง (ไม่ต้องใส่รหัสผ่านปัจจุบัน)
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        autoComplete="off"
        className="flex-1 flex flex-col p-5 sm:p-6 gap-4"
      >
        {/* New Password */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            รหัสผ่านใหม่ <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <Lock className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-500 pointer-events-none" />
            <input
              type={showNew ? "text" : "password"}
              required
              minLength={6}
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="กรอกรหัสผ่านใหม่อย่างน้อย 6 ตัวอักษร"
              className={`${inputCls} border-sky-200/80 dark:border-slate-700 focus:ring-sky-400/40 focus:border-sky-300`}
            />
            <button
              type="button"
              onClick={() => setShowNew((s) => !s)}
              aria-label={showNew ? "ซ่อนรหัสผ่านใหม่" : "แสดงรหัสผ่านใหม่"}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 transition"
            >
              {showNew ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Confirm New Password */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            ยืนยันรหัสผ่านใหม่ <span className="text-rose-500">*</span>
          </label>
          <div className="relative">
            <ShieldCheck
              className={`h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none ${
                hasMatch
                  ? "text-emerald-500"
                  : isMismatch
                    ? "text-rose-500"
                    : "text-slate-400"
              }`}
            />
            <input
              type={showConfirm ? "text" : "password"}
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="กรอกรหัสผ่านใหม่อีกครั้งให้ตรงกัน"
              className={`${inputCls} ${
                isMismatch
                  ? "border-rose-300 dark:border-rose-700 focus:ring-rose-400/40"
                  : hasMatch
                    ? "border-emerald-300 dark:border-emerald-700 focus:ring-emerald-400/40"
                    : "border-sky-200/80 dark:border-slate-700 focus:ring-sky-400/40 focus:border-sky-300"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((s) => !s)}
              aria-label={
                showConfirm
                  ? "ซ่อนยืนยันรหัสผ่านใหม่"
                  : "แสดงยืนยันรหัสผ่านใหม่"
              }
              className="absolute right-2.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 transition"
            >
              {showConfirm ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Live Validation Checklist */}
        <div className="rounded-2xl border border-sky-100/90 dark:border-slate-800 bg-sky-50/45 dark:bg-slate-800/35 p-3.5 space-y-1.5 text-xs">
          <div
            className={`flex items-center gap-2 ${
              hasMinLength
                ? "text-emerald-700 dark:text-emerald-300 font-medium"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            {hasMinLength ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            ) : (
              <span className="h-3.5 w-3.5 rounded-full border border-slate-300 dark:border-slate-600 shrink-0" />
            )}
            ความยาวอย่างน้อย 6 ตัวอักษร
          </div>

          <div
            className={`flex items-center gap-2 ${
              hasMatch
                ? "text-emerald-700 dark:text-emerald-300 font-medium"
                : isMismatch
                  ? "text-rose-600 dark:text-rose-400 font-medium"
                  : "text-slate-500 dark:text-slate-400"
            }`}
          >
            {hasMatch ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
            ) : isMismatch ? (
              <XCircle className="h-3.5 w-3.5 text-rose-500 shrink-0" />
            ) : (
              <span className="h-3.5 w-3.5 rounded-full border border-slate-300 dark:border-slate-600 shrink-0" />
            )}
            {isMismatch
              ? "รหัสผ่านใหม่และการยืนยันยังไม่ตรงกัน"
              : "รหัสผ่านใหม่และยืนยันรหัสผ่านตรงกัน"}
          </div>
        </div>

        {/* Submit */}
        <div className="mt-auto pt-4 border-t border-sky-100/80 dark:border-slate-800">
          <button
            type="submit"
            disabled={!canSubmit}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 hover:from-sky-600 hover:via-cyan-600 hover:to-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-cyan-500/25 ring-1 ring-inset ring-white/25 transition active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <KeyRound className="h-4 w-4" />
            )}
            บันทึกรหัสผ่านใหม่
          </button>
        </div>
      </form>
    </section>
  );
}
