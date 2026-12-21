"use client";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface SettingSectionCardProps {
  icon: LucideIcon;
  title: string;
  subtitle: string;
  accent?: "sky" | "teal" | "emerald" | "amber";
  children: ReactNode;
}

const ACCENT_MAP = {
  sky: "from-sky-500/15 to-cyan-500/15 text-sky-600 dark:text-sky-300",
  teal: "from-cyan-500/15 to-teal-500/15 text-teal-600 dark:text-teal-300",
  emerald:
    "from-emerald-500/15 to-teal-500/15 text-emerald-600 dark:text-emerald-300",
  amber:
    "from-amber-500/15 to-orange-500/15 text-amber-600 dark:text-amber-300",
};

export function SettingSectionCard({
  icon: Icon,
  title,
  subtitle,
  accent = "sky",
  children,
}: SettingSectionCardProps) {
  return (
    <section className="glass-panel rounded-3xl overflow-hidden shadow-sm border border-sky-100/80 dark:border-slate-800/80">
      <div className="flex items-center gap-3.5 px-5 sm:px-6 py-4 border-b border-sky-100/80 dark:border-slate-800 bg-gradient-to-r from-sky-50/75 via-white/60 to-emerald-50/60 dark:from-slate-800/55 dark:to-slate-900/30">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${ACCENT_MAP[accent]} ring-1 ring-inset ring-white/60 dark:ring-white/10`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
            {title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
            {subtitle}
          </p>
        </div>
      </div>

      <div className="p-5 sm:p-6 space-y-5">{children}</div>
    </section>
  );
}
