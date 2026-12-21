"use client";
import { CheckCircle2, Clock, FlaskConical } from "lucide-react";

interface LabKpiGridProps {
  total: number;
  received: number;
  reported: number;
  confirmed: number;
}

export function LabKpiGrid({
  total,
  received,
  reported,
  confirmed,
}: LabKpiGridProps) {
  const cards = [
    {
      label: "รายการ Lab ทั้งหมด",
      value: total,
      icon: FlaskConical,
      gradient: "from-sky-500/15 to-cyan-500/15 text-sky-600 dark:text-sky-300",
    },
    {
      label: "รับสิ่งส่งตรวจ (S13)",
      value: received,
      icon: Clock,
      gradient:
        "from-cyan-500/15 to-teal-500/15 text-cyan-600 dark:text-cyan-300",
    },
    {
      label: "รายงานผล (S14)",
      value: reported,
      icon: CheckCircle2,
      gradient:
        "from-amber-500/15 to-orange-500/10 text-amber-600 dark:text-amber-300",
    },
    {
      label: "ยืนยันผลแล้ว",
      value: confirmed,
      icon: CheckCircle2,
      gradient:
        "from-emerald-500/15 to-teal-500/15 text-emerald-600 dark:text-emerald-300",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((kpi) => (
        <div
          key={kpi.label}
          className="glass-panel rounded-2xl p-5 flex items-center justify-between shadow-sm hover:shadow-md transition"
        >
          <div className="min-w-0">
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {kpi.label}
            </p>
            <p className="text-2xl sm:text-3xl font-bold tabular-nums mt-1 tracking-tight">
              {kpi.value}
            </p>
          </div>
          <div
            className={`h-11 w-11 rounded-2xl bg-gradient-to-br flex items-center justify-center shrink-0 ${kpi.gradient}`}
          >
            <kpi.icon className="h-5 w-5" />
          </div>
        </div>
      ))}
    </div>
  );
}
