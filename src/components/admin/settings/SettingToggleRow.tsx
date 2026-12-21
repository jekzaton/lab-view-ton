"use client";

interface SettingToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  activeLabel?: string;
  inactiveLabel?: string;
}

export function SettingToggleRow({
  title,
  description,
  checked,
  onChange,
  activeLabel = "เปิดใช้งาน",
  inactiveLabel = "ปิดใช้งาน",
}: SettingToggleRowProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-sky-100/90 dark:border-slate-800 bg-white/65 dark:bg-slate-800/35 p-4">
      <div className="min-w-0 space-y-0.5">
        <p className="text-sm font-semibold text-slate-900 dark:text-white">
          {title}
        </p>
        <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`shrink-0 inline-flex items-center gap-2.5 rounded-xl border px-3 py-1.5 transition-all focus:outline-none focus:ring-2 active:scale-[0.98] ${
          checked
            ? "border-emerald-300/90 dark:border-emerald-700/80 bg-emerald-50/80 dark:bg-emerald-950/40 focus:ring-emerald-400/40"
            : "border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 focus:ring-slate-400/30"
        }`}
      >
        <span
          className={`text-xs font-semibold ${
            checked
              ? "text-emerald-700 dark:text-emerald-300"
              : "text-slate-500 dark:text-slate-400"
          }`}
        >
          {checked ? activeLabel : inactiveLabel}
        </span>
        <span
          aria-hidden="true"
          className={`relative inline-flex h-5 w-10 items-center rounded-full p-0.5 transition-all duration-200 ${
            checked
              ? "bg-gradient-to-r from-sky-500 via-teal-500 to-emerald-500 shadow-inner"
              : "bg-slate-300 dark:bg-slate-700"
          }`}
        >
          <span
            className={`h-4 w-4 rounded-full bg-white shadow-sm ring-1 ring-black/5 transition-transform duration-200 ease-out ${
              checked ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </span>
      </button>
    </div>
  );
}
