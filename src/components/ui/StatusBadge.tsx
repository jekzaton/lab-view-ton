"use client";

type Tone = "emerald" | "amber" | "sky" | "rose" | "slate";

const TONE_MAP: Record<Tone, string> = {
  emerald:
    "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/20",
  amber:
    "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/20",
  sky: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/20",
  rose: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/20",
  slate:
    "bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/20",
};

export function StatusBadge({
  tone = "slate",
  children,
}: {
  tone?: Tone;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${TONE_MAP[tone]}`}
    >
      {children}
    </span>
  );
}
