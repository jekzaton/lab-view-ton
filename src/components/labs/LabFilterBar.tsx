"use client";
import { Calendar, Search } from "lucide-react";

interface LabFilterBarProps {
  startDate: string;
  endDate: string;
  query: string;
  department: string;
  onStartDateChange: (v: string) => void;
  onEndDateChange: (v: string) => void;
  onQueryChange: (v: string) => void;
  onDepartmentChange: (v: string) => void;
}

export function LabFilterBar({
  startDate,
  endDate,
  query,
  department,
  onStartDateChange,
  onEndDateChange,
  onQueryChange,
  onDepartmentChange,
}: LabFilterBarProps) {
  const inputCls =
    "w-full rounded-xl border border-sky-200/80 dark:border-slate-700 bg-white/80 dark:bg-slate-800/60 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-400/40";

  return (
    <div className="glass-panel rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 shadow-sm">
      <div className="md:col-span-3 relative">
        <Calendar className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-sky-500" />
        <input
          type="date"
          value={startDate}
          onChange={(e) => onStartDateChange(e.target.value)}
          className={`${inputCls} pl-9 pr-3`}
        />
      </div>
      <div className="md:col-span-3 relative">
        <Calendar className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500" />
        <input
          type="date"
          value={endDate}
          onChange={(e) => onEndDateChange(e.target.value)}
          className={`${inputCls} pl-9 pr-3`}
        />
      </div>
      <div className="md:col-span-4 relative">
        <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="ค้นหา HN, ชื่อผู้ป่วย, Lab Order No."
          className={`${inputCls} pl-9 pr-3`}
        />
      </div>
      <div className="md:col-span-2">
        <select
          value={department}
          onChange={(e) => onDepartmentChange(e.target.value)}
          className={`${inputCls} px-3`}
        >
          <option value="ALL">ทุกแผนก</option>
          <option value="OPD">OPD</option>
          <option value="IPD">IPD</option>
        </select>
      </div>
    </div>
  );
}
