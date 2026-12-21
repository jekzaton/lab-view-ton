"use client";
import { RefreshCw, Sparkles, Trash2 } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { LogStatsGrid } from "@/components/admin/logs/LogStatsGrid";
import { LogFilterBar } from "@/components/admin/logs/LogFilterBar";
import { LogTable } from "@/components/admin/logs/LogTable";
import { LogDetailModal } from "@/components/admin/logs/LogDetailModal";
import { useAdminLogs } from "@/components/admin/logs/useAdminLogs";

export function AdminLogsClient() {
  const vm = useAdminLogs();

  return (
    <div className="space-y-6">
      <PageHero
        badge={`Admin Only • Audit Retention ${vm.retentionDays} วัน`}
        title="Log การใช้งานระบบ"
        subtitle={`บันทึกประวัติการเข้าสู่ระบบและแก้ไขข้อมูล ระบบจะลบ Log ที่อายุเกิน ${vm.retentionDays} วันให้อัตโนมัติ`}
        action={
          <div className="flex flex-col sm:items-end gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={vm.handleManualPrune}
                disabled={vm.pruning || vm.loading}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-rose-200/90 dark:border-rose-900/60 bg-rose-50/90 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/70 text-rose-600 dark:text-rose-400 px-4 py-2.5 text-sm font-semibold shadow-sm transition active:scale-[0.98] disabled:opacity-60"
              >
                <Trash2 className="h-4 w-4" />
                ล้าง &gt; {vm.retentionDays} วัน
              </button>

              <button
                type="button"
                onClick={vm.loadLogs}
                disabled={vm.loading}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 hover:from-sky-600 hover:via-cyan-600 hover:to-emerald-600 text-white px-5 py-2.5 text-sm font-semibold shadow-md shadow-cyan-500/25 ring-1 ring-inset ring-white/25 transition active:scale-[0.98] disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-4 w-4 ${vm.loading ? "animate-spin" : ""}`}
                />
                รีเฟรช
              </button>
            </div>

            {vm.lastUpdated && (
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                <Sparkles className="h-3 w-3 text-emerald-500" />
                อัปเดตล่าสุด {vm.lastUpdated} น.
              </span>
            )}
          </div>
        }
      />

      <LogStatsGrid stats={vm.stats} />

      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-1 text-xs text-slate-500 dark:text-slate-400">
          <span>
            พบประวัติที่ตรงเงื่อนไข{" "}
            <strong className="text-teal-600 dark:text-teal-400 tabular-nums">
              {vm.total.toLocaleString()}
            </strong>{" "}
            รายการ
          </span>
          {vm.hasFilters && (
            <button
              type="button"
              onClick={vm.clearFilters}
              className="self-start sm:self-auto font-semibold text-sky-600 dark:text-sky-400 hover:underline"
            >
              ล้างตัวกรอง
            </button>
          )}
        </div>

        <LogFilterBar
          query={vm.query}
          action={vm.action}
          startDate={vm.startDate}
          endDate={vm.endDate}
          onQueryChange={vm.handleQueryChange}
          onActionChange={vm.handleActionChange}
          onStartDateChange={vm.handleStartDateChange}
          onEndDateChange={vm.handleEndDateChange}
        />
      </section>

      <LogTable
        logs={vm.logs}
        loading={vm.loading}
        total={vm.total}
        page={vm.page}
        pageSize={vm.pageSize}
        onPageChange={vm.setPage}
        onPageSizeChange={vm.setPageSize}
        onSelectLog={vm.setSelectedLog}
      />

      <LogDetailModal
        log={vm.selectedLog}
        onClose={() => vm.setSelectedLog(null)}
      />
    </div>
  );
}
