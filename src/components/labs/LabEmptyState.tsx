"use client";
import { FlaskConical } from "lucide-react";

export function LabTableSkeleton() {
  return (
    <div className="glass-panel rounded-3xl overflow-hidden p-6 space-y-4">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="grid grid-cols-12 gap-4 items-center animate-pulse"
        >
          <div className="col-span-2 h-4 rounded-lg bg-sky-200/60 dark:bg-slate-800" />
          <div className="col-span-3 h-4 rounded-lg bg-cyan-200/50 dark:bg-slate-800" />
          <div className="col-span-2 h-4 rounded-lg bg-emerald-200/50 dark:bg-slate-800" />
          <div className="col-span-3 h-4 rounded-lg bg-sky-100/80 dark:bg-slate-800" />
          <div className="col-span-2 h-6 rounded-full bg-emerald-200/60 dark:bg-slate-800" />
        </div>
      ))}
    </div>
  );
}

export function LabEmptyState() {
  return (
    <div className="glass-panel rounded-3xl px-6 py-16 text-center flex flex-col items-center justify-center gap-3">
      <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-sky-500/15 to-emerald-500/15 text-teal-600 dark:text-teal-300 flex items-center justify-center">
        <FlaskConical className="h-7 w-7" />
      </div>
      <h3 className="text-base font-semibold text-slate-900 dark:text-white">
        ไม่พบรายการผล Lab ในช่วงวันที่เลือก
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm">
        ลองปรับช่วงวันที่ แผนก หรือคำค้นหา HN /
        เลขใบสั่งตรวจแล้วกดรีเฟรชอีกครั้ง
      </p>
    </div>
  );
}
