"use client";
import { Search, X } from "lucide-react";

interface UserFilterBarProps {
  query: string;
  roleFilter: string;
  activeFilter: string;
  onQueryChange: (v: string) => void;
  onRoleFilterChange: (v: string) => void;
  onActiveFilterChange: (v: string) => void;
}

export function UserFilterBar({
  query,
  roleFilter,
  activeFilter,
  onQueryChange,
  onRoleFilterChange,
  onActiveFilterChange,
}: UserFilterBarProps) {
  const selectCls =
    "w-full rounded-xl border border-sky-200/80 dark:border-slate-700 bg-white/85 dark:bg-slate-800/70 px-3 py-2.5 text-sm text-slate-900 dark:text-white outline-none focus:bg-white dark:focus:bg-slate-800 focus:ring-2 transition";

  return (
    <div className="glass-panel rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 border border-sky-100/80 dark:border-slate-800/80 shadow-sm">
      {/* Search Input with Clear Button */}
      <div className="md:col-span-6 relative">
        <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-sky-500 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="ค้นหา Code, ชื่อ-นามสกุล, Username, เลขใบประกอบ..."
          className={`w-full rounded-xl border border-sky-200/80 dark:border-slate-700 bg-white/85 dark:bg-slate-800/70 pl-10 ${
            query ? "pr-20" : "pr-3"
          } py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-sky-400/40 focus:border-sky-300 transition`}
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange("")}
            aria-label="ล้างคำค้นหา"
            title="ล้างคำค้นหา"
            className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-lg border border-rose-200/80 dark:border-rose-900/60 bg-rose-50/90 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 px-2 py-1 text-[11px] font-semibold text-rose-600 dark:text-rose-300 transition active:scale-95"
          >
            <X className="h-3 w-3" />
            ล้าง
          </button>
        )}
      </div>

      {/* Role Filter */}
      <div className="md:col-span-3">
        <select
          value={roleFilter}
          onChange={(e) => onRoleFilterChange(e.target.value)}
          aria-label="กรองตามสิทธิ์การใช้งาน"
          className={`${selectCls} focus:ring-sky-400/40 focus:border-sky-300`}
        >
          <option value="ALL">ทุก Role</option>
          <option value="admin">Admin</option>
          <option value="user">User</option>
        </select>
      </div>

      {/* Active Status Filter */}
      <div className="md:col-span-3">
        <select
          value={activeFilter}
          onChange={(e) => onActiveFilterChange(e.target.value)}
          aria-label="กรองตามสถานะผู้ใช้งาน"
          className={`${selectCls} focus:ring-emerald-400/40 focus:border-emerald-300`}
        >
          <option value="ALL">ทุกสถานะ</option>
          <option value="Y">Active</option>
          <option value="N">Inactive</option>
        </select>
      </div>
    </div>
  );
}
