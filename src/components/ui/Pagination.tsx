// src/components/ui/Pagination.tsx
"use client";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function Pagination({
  page,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const startItem = total === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endItem = Math.min(safePage * pageSize, total);

  const btnCls =
    "inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-200/70 dark:border-slate-700 bg-white/80 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition";

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-3 border-t border-sky-100/80 dark:border-slate-800 bg-gradient-to-r from-sky-50/50 via-white/40 to-emerald-50/50 dark:from-slate-900/60 dark:to-slate-900/40 text-xs">
      <div className="flex flex-wrap items-center gap-3 text-slate-600 dark:text-slate-400">
        <span className="tabular-nums">
          แสดง{" "}
          <strong className="text-slate-900 dark:text-white">
            {startItem}–{endItem}
          </strong>{" "}
          จากทั้งหมด{" "}
          <strong className="text-teal-600 dark:text-teal-400">
            {total.toLocaleString()}
          </strong>{" "}
          รายการ
        </span>

        <label className="inline-flex items-center gap-1.5">
          <span>ต่อหน้า</span>
          <select
            value={pageSize}
            onChange={(e) => {
              onPageSizeChange(Number(e.target.value));
              onPageChange(1);
            }}
            className="rounded-lg border border-sky-200/80 dark:border-slate-700 bg-white dark:bg-slate-800 px-2 py-1 text-xs font-medium text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-sky-400/40"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size} รายการ
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          onClick={() => onPageChange(1)}
          disabled={safePage <= 1}
          className={btnCls}
          aria-label="หน้าแรก"
        >
          <ChevronsLeft className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={() => onPageChange(safePage - 1)}
          disabled={safePage <= 1}
          className={btnCls}
          aria-label="หน้าก่อนหน้า"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        <span className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-sky-500/10 to-emerald-500/10 text-teal-800 dark:text-teal-200 font-semibold tabular-nums">
          หน้า {safePage} / {totalPages}
        </span>

        <button
          onClick={() => onPageChange(safePage + 1)}
          disabled={safePage >= totalPages}
          className={btnCls}
          aria-label="หน้าถัดไป"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
        <button
          onClick={() => onPageChange(totalPages)}
          disabled={safePage >= totalPages}
          className={btnCls}
          aria-label="หน้าสุดท้าย"
        >
          <ChevronsRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
