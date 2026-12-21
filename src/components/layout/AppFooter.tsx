// src/components/layout/AppFooter.tsx
import { Building2 } from "lucide-react";
import { APP_CONTENT } from "@/lib/content";

export function AppFooter() {
  return (
    <footer className="mt-auto border-t border-sky-200/60 dark:border-slate-800/80 bg-white/60 dark:bg-slate-950/60 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Left: Hospital Copyright Lockup */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500/15 to-emerald-500/15 text-teal-700 dark:text-teal-300 ring-1 ring-inset ring-sky-200/70 dark:ring-teal-800/50">
            <Building2 className="h-3.5 w-3.5" />
          </div>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs leading-tight">
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              {APP_CONTENT.credit.copyright}
            </span>
            <span className="hidden sm:inline h-3.5 w-px bg-sky-200/80 dark:bg-slate-700" />
            <span className="font-medium bg-gradient-to-r from-sky-700 to-emerald-700 dark:from-sky-300 dark:to-emerald-300 bg-clip-text text-transparent">
              {APP_CONTENT.brand.name}
            </span>
          </div>
        </div>

        {/* Right: Author & Version Pill */}
        <div className="inline-flex items-center gap-2 rounded-full border border-sky-200/70 dark:border-sky-800/50 bg-white/75 dark:bg-slate-900/70 pl-3 pr-1.5 py-1 shadow-sm backdrop-blur-md shrink-0">
          <span className="text-[11px] font-semibold bg-gradient-to-r from-sky-700 via-cyan-600 to-emerald-600 dark:from-sky-300 dark:via-cyan-300 dark:to-emerald-300 bg-clip-text text-transparent">
            by {APP_CONTENT.credit.author}
          </span>
          <span className="inline-flex items-center rounded-full bg-gradient-to-r from-sky-500 to-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white tabular-nums shadow-sm">
            v{APP_CONTENT.credit.version}
          </span>
        </div>
      </div>
    </footer>
  );
}
