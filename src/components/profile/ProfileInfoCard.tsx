"use client";
import {
  BadgeCheck,
  CreditCard,
  Hash,
  Loader2,
  RotateCcw,
  Save,
  UserRound,
} from "lucide-react";
import { maskFormattedCid } from "@/lib/cid";
import type { ProfileInfoForm, ProfileUser } from "@/components/profile/types";

interface ProfileInfoCardProps {
  profile: ProfileUser;
  form: ProfileInfoForm;
  isDirty: boolean;
  saving: boolean;
  onChange: <K extends keyof ProfileInfoForm>(
    key: K,
    value: ProfileInfoForm[K],
  ) => void;
  onReset: () => void;
  onSubmit: () => void;
}

export function ProfileInfoCard({
  profile,
  form,
  isDirty,
  saving,
  onChange,
  onReset,
  onSubmit,
}: ProfileInfoCardProps) {
  const inputCls =
    "w-full rounded-xl border border-sky-200/80 dark:border-slate-700 bg-white/85 dark:bg-slate-800/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-sky-400/40 focus:border-sky-300 transition";
  const readonlyCls =
    "w-full rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-slate-100/75 dark:bg-slate-800/40 pl-10 pr-3.5 py-2.5 text-sm font-mono text-slate-500 dark:text-slate-400 cursor-not-allowed";
  const labelCls = "text-xs font-semibold text-slate-600 dark:text-slate-300";

  function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isDirty || saving) return;
    onSubmit();
  }

  return (
    <section className="glass-panel h-full flex flex-col rounded-3xl overflow-hidden shadow-sm border border-sky-100/80 dark:border-slate-800/80">
      <div className="flex items-center gap-3.5 px-5 sm:px-6 py-4 border-b border-sky-100/80 dark:border-slate-800 bg-gradient-to-r from-sky-50/75 via-white/60 to-emerald-50/60 dark:from-slate-800/55 dark:to-slate-900/30">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/15 to-cyan-500/15 text-sky-600 dark:text-sky-300 ring-1 ring-inset ring-white/60 dark:ring-white/10">
          <UserRound className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
            ข้อมูลส่วนตัว (Personal Information)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
            แก้ไขชื่อ-นามสกุล และเลขใบประกอบวิชาชีพของคุณ
          </p>
        </div>
      </div>

      <form
        onSubmit={handleFormSubmit}
        className="flex-1 flex flex-col p-5 sm:p-6 gap-5"
      >
        {/* Read-only System References */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className={labelCls}>รหัสอ้างอิง HIS (Code)</label>
            <div className="relative">
              <Hash className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                readOnly
                value={profile.code || "-"}
                className={readonlyCls}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className={labelCls}>เลขบัตรประชาชน (ผูก Provider ID)</label>
            <div className="relative">
              <CreditCard className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-500/70 pointer-events-none" />
              <input
                type="text"
                readOnly
                value={maskFormattedCid(profile.cid)}
                className={readonlyCls}
              />
            </div>
          </div>
        </div>

        {/* Editable Name */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
          <div className="sm:col-span-3 space-y-1.5">
            <label className={labelCls}>คำนำหน้า</label>
            <input
              type="text"
              value={form.pname}
              onChange={(e) => onChange("pname", e.target.value)}
              placeholder="นาย/นพ."
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-4 space-y-1.5">
            <label className={labelCls}>
              ชื่อ <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.fname}
              onChange={(e) => onChange("fname", e.target.value)}
              placeholder="ชื่อจริง"
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-5 space-y-1.5">
            <label className={labelCls}>
              นามสกุล <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.lname}
              onChange={(e) => onChange("lname", e.target.value)}
              placeholder="นามสกุล"
              className={inputCls}
            />
          </div>
        </div>

        {/* License No */}
        <div className="space-y-1.5">
          <label className={labelCls}>เลขใบประกอบวิชาชีพ</label>
          <div className="relative">
            <BadgeCheck className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-500 pointer-events-none" />
            <input
              type="text"
              value={form.licenseno}
              onChange={(e) => onChange("licenseno", e.target.value)}
              placeholder="เช่น ว.12345 (เว้นว่างได้)"
              className={`${inputCls} pl-10`}
            />
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-auto flex items-center justify-end gap-2.5 pt-4 border-t border-sky-100/80 dark:border-slate-800">
          <button
            type="button"
            onClick={onReset}
            disabled={!isDirty || saving}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition disabled:opacity-45"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            คืนค่าเดิม
          </button>

          <button
            type="submit"
            disabled={!isDirty || saving}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 hover:from-sky-600 hover:via-cyan-600 hover:to-emerald-600 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-md shadow-cyan-500/25 ring-1 ring-inset ring-white/25 transition active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            บันทึกข้อมูล
          </button>
        </div>
      </form>
    </section>
  );
}
