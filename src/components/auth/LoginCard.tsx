"use client";
import Image from "next/image";
import { ArrowRight, Loader2, Lock, LogIn, User } from "lucide-react";
import { withBasePath } from "@/lib/api";
import { APP_CONTENT } from "@/lib/content";

interface LoginCardProps {
  username: string;
  password: string;
  loading: boolean;
  onUsernameChange: (v: string) => void;
  onPasswordChange: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function LoginCard({
  username,
  password,
  loading,
  onUsernameChange,
  onPasswordChange,
  onSubmit,
}: LoginCardProps) {
  return (
    <div className="w-full max-w-md rounded-[28px] bg-white/65 dark:bg-slate-900/60 backdrop-blur-2xl p-8 sm:p-9 shadow-[0_24px_64px_-20px_rgba(14,165,233,0.18)] ring-1 ring-white/85 dark:ring-sky-700/30 border border-sky-200/50 dark:border-slate-700/60">
      {/* Mobile Logo Header */}
      <div className="flex lg:hidden items-center gap-3 mb-6">
        <div className="h-12 w-12 rounded-2xl bg-white/90 dark:bg-slate-800/90 border border-sky-200/70 dark:border-slate-700 p-1.5 flex items-center justify-center shadow-sm">
          <Image
            src={withBasePath(APP_CONTENT.brand.logo)}
            alt={APP_CONTENT.brand.name}
            width={40}
            height={40}
            priority
            unoptimized
            className="h-full w-full object-contain"
          />
        </div>
        <div>
          <p className="font-bold text-base bg-gradient-to-r from-sky-700 to-emerald-700 dark:from-sky-300 dark:to-emerald-300 bg-clip-text text-transparent">
            {APP_CONTENT.brand.name}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            {APP_CONTENT.brand.tagline}
          </p>
        </div>
      </div>

      {/* Heading */}
      <div className="mb-7">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {APP_CONTENT.auth.title}
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          {APP_CONTENT.auth.subtitle}
        </p>
      </div>

      {/* Provider ID Button — โปร่ง นุ่ม โลโก้ใหญ่คมชัด */}
      <a
        href={withBasePath("/api/auth/provider-id/login")}
        className="group relative w-full inline-flex items-center justify-between gap-3.5 rounded-2xl bg-gradient-to-r from-sky-500/12 via-cyan-500/12 to-emerald-500/12 hover:from-sky-500/20 hover:via-cyan-500/20 hover:to-emerald-500/20 dark:from-sky-400/15 dark:to-emerald-400/15 dark:hover:from-sky-400/25 dark:hover:to-emerald-400/25 backdrop-blur-md p-2 pr-4 border border-sky-300/70 dark:border-cyan-500/35 shadow-[0_8px_24px_-12px_rgba(6,182,212,0.35)] hover:shadow-[0_12px_28px_-10px_rgba(16,185,129,0.4)] transition-all duration-200 active:scale-[0.99]"
      >
        <span className="flex items-center gap-3.5 min-w-0">
          {/* ขยายกล่องโลโก้ให้ใหญ่ขึ้นและลด padding เพื่อให้รูปเด่นเต็มตา */}
          <span className="h-12 w-12 rounded-xl bg-white/95 dark:bg-white/90 p-0.5 flex items-center justify-center shrink-0 shadow-sm ring-1 ring-sky-200/60 overflow-hidden">
            <Image
              src={withBasePath(APP_CONTENT.brand.providerLogo)}
              alt="Provider ID"
              width={44}
              height={44}
              priority
              unoptimized
              className="h-full w-full object-contain scale-110"
            />
          </span>
          <span className="flex flex-col text-left leading-tight min-w-0">
            <span className="text-sm font-bold bg-gradient-to-r from-sky-700 via-cyan-700 to-emerald-700 dark:from-sky-200 dark:to-emerald-200 bg-clip-text text-transparent truncate">
              {APP_CONTENT.auth.providerBtn}
            </span>
            <span className="text-[11px] font-medium text-slate-600/85 dark:text-slate-300/80 mt-0.5">
              ยืนยันตัวตนบุคลากรกระทรวงสาธารณสุข
            </span>
          </span>
        </span>

        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 text-white shadow-sm transition-transform duration-200 group-hover:translate-x-0.5">
          <ArrowRight className="h-4 w-4" />
        </span>
      </a>

      {/* Divider */}
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-sky-200/70 dark:border-slate-700/80" />
        </div>
        <div className="relative flex justify-center text-[11px] font-medium uppercase tracking-wide">
          <span className="bg-white/75 dark:bg-slate-900/75 backdrop-blur-sm px-3 py-0.5 rounded-full text-slate-400">
            {APP_CONTENT.auth.divider}
          </span>
        </div>
      </div>

      {/* Local Account Form */}
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
            {APP_CONTENT.auth.usernameLabel}
          </label>
          <div className="relative mt-1.5">
            <User className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-sky-500" />
            <input
              type="text"
              value={username}
              onChange={(e) => onUsernameChange(e.target.value)}
              placeholder="ชื่อผู้ใช้งาน..."
              required
              autoComplete="username"
              className="w-full rounded-xl border border-sky-200/80 dark:border-slate-700 bg-white/70 dark:bg-slate-800/50 pl-10 pr-4 py-2.5 text-sm outline-none focus:bg-white dark:focus:bg-slate-800/80 focus:ring-2 focus:ring-sky-400/40 focus:border-sky-300 transition"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
            {APP_CONTENT.auth.passwordLabel}
          </label>
          <div className="relative mt-1.5">
            <Lock className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-500" />
            <input
              type="password"
              value={password}
              onChange={(e) => onPasswordChange(e.target.value)}
              placeholder="••••••••"
              required
              autoComplete="current-password"
              className="w-full rounded-xl border border-sky-200/80 dark:border-slate-700 bg-white/70 dark:bg-slate-800/50 pl-10 pr-4 py-2.5 text-sm outline-none focus:bg-white dark:focus:bg-slate-800/80 focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-300 transition"
            />
          </div>
        </div>

        {/* Submit Button — กลมกลืนกับโทนฟ้า → เขียว ไม่ทึบแข็ง */}
        <button
          type="submit"
          disabled={loading}
          className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 hover:from-sky-600 hover:via-cyan-600 hover:to-emerald-600 text-white font-semibold py-3 text-sm transition-all duration-200 shadow-[0_10px_24px_-8px_rgba(6,182,212,0.5)] hover:shadow-[0_14px_28px_-8px_rgba(16,185,129,0.55)] ring-1 ring-inset ring-white/25 active:scale-[0.99] disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogIn className="h-4 w-4" />
          )}
          {APP_CONTENT.auth.submitBtn}
        </button>
      </form>

      {/* Mobile Credit Pill */}
      <div className="lg:hidden mt-6 pt-4 border-t border-sky-200/50 dark:border-slate-800 flex items-center justify-center gap-2">
        <span className="text-[11px] font-semibold bg-gradient-to-r from-sky-600 to-emerald-600 dark:from-sky-300 dark:to-emerald-300 bg-clip-text text-transparent">
          by {APP_CONTENT.credit.author}
        </span>
        <span className="rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white tabular-nums">
          v{APP_CONTENT.credit.version}
        </span>
      </div>
    </div>
  );
}
