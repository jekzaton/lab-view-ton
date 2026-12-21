"use client";
import type { ReactNode } from "react";

interface PageHeroProps {
  badge?: string;
  title: string;
  subtitle: string;
  action?: ReactNode;
}

export function PageHero({ badge, title, subtitle, action }: PageHeroProps) {
  return (
    <section className="glass-panel relative overflow-hidden rounded-3xl p-6 sm:p-8">
      {/* Ambient gradient orbs */}
      <div className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-gradient-to-br from-sky-400/25 to-emerald-400/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-gradient-to-tr from-cyan-400/20 to-teal-400/20 blur-3xl" />

      <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1.5 max-w-2xl">
          {badge && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-200/80 dark:border-sky-800/60 bg-white/70 dark:bg-slate-900/70 px-3 py-0.5 text-xs font-medium text-sky-700 dark:text-sky-300">
              <span className="h-1.5 w-1.5 rounded-full bg-gradient-to-r from-sky-500 to-emerald-500" />
              {badge}
            </span>
          )}
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-sky-700 via-cyan-600 to-emerald-600 dark:from-sky-300 dark:via-cyan-300 dark:to-emerald-300 bg-clip-text text-transparent">
            {title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {subtitle}
          </p>
        </div>

        {action && <div className="shrink-0">{action}</div>}
      </div>
    </section>
  );
}
