"use client";
import { Calendar, Search, X } from "lucide-react";
import { ACTION_OPTIONS } from "@/components/admin/logs/types";

interface LogFilterBarProps {
  query: string;
  action: string;
  startDate: string;
  endDate: string;
  onQueryChange: (v: string) => void;
  onActionChange: (v: string) => void;
  onStartDateChange: (v: string) => void;
  onEndDateChange: (v: string) => void;
}

export function LogFilterBar({
  query,
  action,
  startDate,
  endDate,
  onQueryChange,
  onActionChange,
  onStartDateChange,
  onEndDateChange,
}: LogFilterBarProps) {
  const inputCls =
    "w-full rounded-xl border border-sky-200/80 dark:border-slate-700 bg-white/85 dark:bg-slate-800/60 px-3 py-2 text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-sky-400/40 focus:border-sky-300 transition";

  return (
    <div className="glass-panel rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 shadow-sm">
      <div className="md:col-span-4 relative">
        <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="ค้นหาชื่อผู้ใช้, รายละเอียด, IP..."
          className={`${inputCls} pl-10 pr-9`}
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            aria-label="ล้างคำค้นหา"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 h-6 w-6 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div className="md:col-span-4">
        <select
          value={action}
          onChange={(e) => onActionChange(e.target.value)}
          className={inputCls}
        >
          {ACTION_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="md:col-span-2 relative">
        <Calendar className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-sky-500 pointer-events-none" />
        <input
          type="date"
          value={startDate}
          onChange={(e) => onStartDateChange(e.target.value)}
          title="วันที่เริ่มต้น"
          className={`${inputCls} pl-9 text-xs`}
        />
      </div>

      <div className="md:col-span-2 relative">
        <Calendar className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500 pointer-events-none" />
        <input
          type="date"
          value={endDate}
          onChange={(e) => onEndDateChange(e.target.value)}
          title="วันที่สิ้นสุด"
          className={`${inputCls} pl-9 text-xs`}
        />
      </div>
    </div>
  );
}
