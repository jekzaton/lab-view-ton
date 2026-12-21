"use client";
import { Shield, UserCheck, Users, UserX } from "lucide-react";

interface UserStatsGridProps {
  total: number;
  active: number;
  admins: number;
  inactive: number;
}

export function UserStatsGrid({
  total,
  active,
  admins,
  inactive,
}: UserStatsGridProps) {
  const cards = [
    {
      label: "ผู้ใช้งานทั้งหมด",
      value: total,
      icon: Users,
      accent: "from-sky-500/15 to-cyan-500/15 text-sky-600 dark:text-sky-300",
    },
    {
      label: "เปิดใช้งาน (Active)",
      value: active,
      icon: UserCheck,
      accent:
        "from-emerald-500/15 to-teal-500/15 text-emerald-600 dark:text-emerald-300",
    },
    {
      label: "ผู้ดูแลระบบ (Admin)",
      value: admins,
      icon: Shield,
      accent: "from-cyan-500/15 to-sky-500/15 text-cyan-600 dark:text-cyan-300",
    },
    {
      label: "ปิดใช้งาน (Inactive)",
      value: inactive,
      icon: UserX,
      accent:
        "from-rose-500/15 to-orange-500/15 text-rose-600 dark:text-rose-300",
    },
  ];

  return (
    <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((c) => {
        const Icon = c.icon;
        return (
          <div
            key={c.label}
            className="glass-panel rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3 shadow-sm"
          >
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                {c.label}
              </p>
              <p className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-1 tabular-nums">
                {c.value.toLocaleString()}
              </p>
            </div>
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${c.accent} ring-1 ring-inset ring-white/60 dark:ring-white/10`}
            >
              <Icon className="h-5 w-5" />
            </div>
          </div>
        );
      })}
    </section>
  );
}
