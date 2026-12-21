"use client";
import Image from "next/image";
import { Building2, Database, ShieldCheck, Zap } from "lucide-react";
import { withBasePath } from "@/lib/api";
import { APP_CONTENT } from "@/lib/content";

export function LoginHeroPanel() {
  const highlights = [
    { icon: Zap, label: "Real-time Status" },
    { icon: Database, label: "HIS Read-Only" },
    { icon: ShieldCheck, label: "PDPA Protected" },
  ];

  return (
    <aside className="hidden lg:flex lg:col-span-6 relative overflow-hidden bg-gradient-to-br from-sky-200/90 via-cyan-100/80 to-emerald-200/90 dark:from-sky-950 dark:via-cyan-950 dark:to-emerald-950 p-12 xl:p-14 flex-col justify-between border-r border-sky-200/70 dark:border-slate-800/70">
      {/* Ambient Mesh Glow */}
      <div className="pointer-events-none absolute -top-28 -right-24 h-96 w-96 rounded-full bg-sky-400/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-28 -left-24 h-96 w-96 rounded-full bg-emerald-400/25 blur-3xl" />
      <div className="pointer-events-none absolute top-1/2 left-1/3 h-64 w-64 rounded-full bg-cyan-300/20 blur-3xl" />

      {/* 1. Top Brand Lockup — Premium Layered Glass */}
      <div className="relative flex items-center gap-4">
        <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/95 dark:bg-slate-900/90 p-2 shadow-[0_8px_24px_-6px_rgba(14,165,233,0.28)] ring-1 ring-white/90 dark:ring-sky-700/40 backdrop-blur-md">
          <Image
            src={withBasePath(APP_CONTENT.brand.logo)}
            alt={APP_CONTENT.brand.hospitalName}
            width={52}
            height={52}
            priority
            unoptimized
            className="h-full w-full object-contain"
          />
        </div>

        <div className="flex flex-col gap-0.5 min-w-0">
          <div className="flex items-center gap-2">
            <p className="text-xl font-bold tracking-tight text-slate-900 dark:text-white leading-none">
              {APP_CONTENT.brand.name}
            </p>
            <span className="inline-flex items-center rounded-md bg-gradient-to-r from-sky-500/15 to-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300 ring-1 ring-inset ring-teal-500/20">
              YTH
            </span>
          </div>
          <p className="text-sm font-semibold bg-gradient-to-r from-sky-700 via-cyan-700 to-emerald-700 dark:from-sky-300 dark:to-emerald-300 bg-clip-text text-transparent">
            {APP_CONTENT.brand.hospitalName}
          </p>
        </div>
      </div>

      {/* Middle Hero Content */}
      <div className="relative space-y-5 max-w-md">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/80 dark:border-sky-800/60 bg-white/70 dark:bg-slate-900/60 px-3.5 py-1.5 text-xs font-medium text-sky-900 dark:text-sky-200 backdrop-blur-md shadow-sm">
          <span className="h-2 w-2 rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 animate-pulse" />
          {APP_CONTENT.brand.hospitalLabel}
        </span>

        <h1 className="text-4xl xl:text-[42px] font-bold leading-[1.18] tracking-tight text-slate-900 dark:text-white">
          ระบบดูผล Lab จาก HIS
          <span className="block mt-1 bg-gradient-to-r from-sky-600 via-cyan-600 to-emerald-600 dark:from-sky-300 dark:via-cyan-300 dark:to-emerald-300 bg-clip-text text-transparent">
            สะอาดตา รวดเร็ว ปลอดภัย
          </span>
        </h1>

        <p className="text-sm text-slate-700/90 dark:text-slate-300 leading-relaxed">
          {APP_CONTENT.brand.description}
        </p>

        <div className="flex flex-wrap gap-2 pt-1">
          {highlights.map((item) => (
            <div
              key={item.label}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/60 dark:bg-slate-900/45 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 ring-1 ring-inset ring-white/80 dark:ring-slate-700/70 backdrop-blur-md shadow-sm"
            >
              <item.icon className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              {item.label}
            </div>
          ))}
        </div>
      </div>

      {/* 3. Bottom Footer Credit Bar — Glass Pill สะอาด ไม่เบียด Next.js badge */}
      <div className="relative flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-white/60 dark:border-slate-800/70">
        <div className="flex items-center gap-2.5 rounded-2xl bg-white/55 dark:bg-slate-900/50 px-3.5 py-2 ring-1 ring-inset ring-white/80 dark:ring-slate-700/60 backdrop-blur-md shadow-sm">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500/15 to-emerald-500/15 text-teal-700 dark:text-teal-300">
            <Building2 className="h-3.5 w-3.5" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-100">
              {APP_CONTENT.credit.copyright}
            </span>
            <span className="text-[10px] text-slate-600 dark:text-slate-400">
              {APP_CONTENT.credit.engNameHos}
            </span>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full bg-white/75 dark:bg-slate-900/65 px-3.5 py-1.5 ring-1 ring-inset ring-white/90 dark:ring-sky-800/50 backdrop-blur-md shadow-sm shrink-0">
          <span className="text-xs font-semibold bg-gradient-to-r from-sky-700 via-cyan-600 to-emerald-600 dark:from-sky-300 dark:to-emerald-300 bg-clip-text text-transparent">
            by {APP_CONTENT.credit.author}
          </span>
          <span className="rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white tabular-nums shadow-sm">
            v{APP_CONTENT.credit.version}
          </span>
        </div>
      </div>
    </aside>
  );
}
