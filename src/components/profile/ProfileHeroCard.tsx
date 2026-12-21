"use client";
import {
  BadgeCheck,
  Clock,
  CreditCard,
  Hash,
  RefreshCw,
  Shield,
  UserCheck,
} from "lucide-react";
import { maskFormattedCid } from "@/lib/cid";
import type { ProfileUser } from "@/components/profile/types";

interface ProfileHeroCardProps {
  profile: ProfileUser;
  loading?: boolean;
  onRefresh: () => void;
}

function getInitials(fname: string, lname: string): string {
  const f = fname.trim().charAt(0);
  const l = lname.trim().charAt(0);
  return `${f}${l}` || "U";
}

function hasValue(v: string | null | undefined): v is string {
  return Boolean(v && v.trim() !== "" && v.trim() !== "-");
}

export function ProfileHeroCard({
  profile,
  loading = false,
  onRefresh,
}: ProfileHeroCardProps) {
  const fullName = `${profile.pname}${profile.fname} ${profile.lname}`.trim();

  return (
    <section className="relative overflow-hidden rounded-3xl border border-sky-200/70 dark:border-slate-700/80 bg-gradient-to-br from-white/95 via-sky-50/45 to-emerald-50/50 dark:from-slate-900/90 dark:via-slate-900/80 dark:to-teal-950/25 backdrop-blur-xl shadow-[0_8px_32px_-12px_rgba(14,165,233,0.14)] ring-1 ring-inset ring-white/80 dark:ring-white/5 px-5 sm:px-7 py-5 sm:py-6">
      {/* Subtle Ambient Corner Glow (เบาบางเข้ากับทุกหน้าในระบบ) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-gradient-to-br from-sky-300/20 via-cyan-200/15 to-emerald-300/20 dark:from-sky-500/10 dark:to-emerald-500/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 left-1/4 h-40 w-40 rounded-full bg-emerald-200/15 dark:bg-emerald-500/5 blur-3xl"
      />

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        {/* Left: Avatar + Identity */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5 min-w-0">
          {/* Avatar Squircle */}
          <div className="relative h-16 w-16 sm:h-[72px] sm:w-[72px] shrink-0 rounded-2xl bg-gradient-to-br from-sky-500 via-cyan-500 to-emerald-500 text-white text-xl sm:text-2xl font-bold flex items-center justify-center shadow-[0_10px_24px_-8px_rgba(6,182,212,0.5)] ring-4 ring-white/90 dark:ring-slate-800 select-none">
            <span className="leading-none tracking-wide">
              {getInitials(profile.fname, profile.lname)}
            </span>
            <span
              aria-hidden="true"
              className={`absolute -bottom-0.5 -right-0.5 h-4 w-4 rounded-full ring-2 ring-white dark:ring-slate-900 ${
                profile.active === "Y" ? "bg-emerald-500" : "bg-rose-500"
              }`}
            />
          </div>

          {/* Text Info */}
          <div className="min-w-0 space-y-2">
            {/* Eyebrow */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-teal-700 dark:text-teal-300">
                <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-sky-500 to-emerald-500" />
                My Account • โปรไฟล์ส่วนตัว
              </span>
            </div>

            {/* Name + Status Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight truncate">
                {fullName || "ผู้ใช้งาน"}
              </h1>

              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                  profile.role === "admin"
                    ? "bg-sky-500/10 text-sky-700 dark:text-sky-300 ring-sky-300/60 dark:ring-sky-500/30"
                    : "bg-slate-500/10 text-slate-700 dark:text-slate-300 ring-slate-300/60 dark:ring-slate-600/40"
                }`}
              >
                {profile.role === "admin" ? (
                  <Shield className="h-3 w-3" />
                ) : (
                  <UserCheck className="h-3 w-3" />
                )}
                {profile.role.toUpperCase()}
              </span>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                  profile.active === "Y"
                    ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 ring-emerald-300/60 dark:ring-emerald-500/30"
                    : "bg-rose-500/10 text-rose-700 dark:text-rose-300 ring-rose-300/60 dark:ring-rose-500/30"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    profile.active === "Y" ? "bg-emerald-500" : "bg-rose-500"
                  }`}
                />
                {profile.active === "Y" ? "Active" : "Inactive"}
              </span>
            </div>

            {/* Meta Chips */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {hasValue(profile.username) && (
                <span className="inline-flex items-center rounded-lg bg-white/80 dark:bg-slate-800/80 border border-sky-200/70 dark:border-slate-700 px-2.5 py-1 font-mono font-semibold text-teal-700 dark:text-teal-300 shadow-xs">
                  @{profile.username}
                </span>
              )}
              {hasValue(profile.code) && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-white/80 dark:bg-slate-800/80 border border-sky-200/70 dark:border-slate-700 px-2.5 py-1 font-mono font-medium text-sky-700 dark:text-sky-300 shadow-xs">
                  <Hash className="h-3 w-3 text-sky-500" />
                  HIS: {profile.code}
                </span>
              )}
              {hasValue(profile.licenseno) && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-white/80 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 px-2.5 py-1 font-medium text-slate-600 dark:text-slate-300 shadow-xs">
                  <BadgeCheck className="h-3.5 w-3.5 text-teal-500" />
                  {profile.licenseno}
                </span>
              )}
              {hasValue(profile.cid) && (
                <span className="inline-flex items-center gap-1 rounded-lg bg-white/80 dark:bg-slate-800/80 border border-emerald-200/70 dark:border-emerald-900/50 px-2.5 py-1 font-mono font-medium text-emerald-700 dark:text-emerald-300 shadow-xs">
                  <CreditCard className="h-3 w-3 text-emerald-500" />
                  {maskFormattedCid(profile.cid)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right: Refresh Action + Last Login */}
        <div className="flex flex-wrap lg:flex-col items-center lg:items-end justify-between lg:justify-center gap-2.5 shrink-0 pt-3 lg:pt-0 border-t lg:border-t-0 border-sky-100/80 dark:border-slate-800">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-sky-200/90 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 hover:bg-sky-50 dark:hover:bg-slate-700/80 text-teal-700 dark:text-teal-300 px-4 py-2 text-xs sm:text-sm font-semibold shadow-sm transition active:scale-[0.98] disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            รีเฟรชข้อมูล
          </button>

          <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <Clock className="h-3.5 w-3.5 text-sky-500 shrink-0" />
            <span>
              เข้าใช้ล่าสุด{" "}
              <strong className="font-semibold text-slate-700 dark:text-slate-200">
                {profile.lastLoginAt
                  ? new Date(profile.lastLoginAt).toLocaleString("th-TH")
                  : "-"}
              </strong>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
