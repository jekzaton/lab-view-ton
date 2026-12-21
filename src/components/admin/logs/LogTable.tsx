"use client";
import { Eye, FileText, Shield, UserCheck } from "lucide-react";
import { Pagination } from "@/components/ui/Pagination";
import {
  getActionStyle,
  type AuditLogRow,
} from "@/components/admin/logs/types";
import { IpBadge } from "./IpBadge";

interface LogTableProps {
  logs: AuditLogRow[];
  loading: boolean;
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSelectLog: (log: AuditLogRow) => void;
}

export function LogTable({
  logs,
  loading,
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onSelectLog,
}: LogTableProps) {
  return (
    <div className="glass-panel rounded-2xl overflow-hidden shadow-sm border border-sky-100/80 dark:border-slate-800/80">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gradient-to-r from-sky-50/90 via-cyan-50/70 to-emerald-50/90 dark:from-slate-800/85 dark:to-slate-800/55 text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300 border-b border-sky-100/80 dark:border-slate-700/70">
            <tr>
              <th className="w-14 px-4 py-3.5 text-center">#</th>
              <th className="px-4 py-3.5 whitespace-nowrap">วัน-เวลา</th>
              <th className="px-4 py-3.5 whitespace-nowrap">ผู้ใช้งาน</th>
              <th className="px-4 py-3.5 whitespace-nowrap">กิจกรรม</th>
              <th className="px-4 py-3.5">รายละเอียด</th>
              <th className="px-4 py-3.5 whitespace-nowrap">IP Address</th>
              <th className="px-4 py-3.5 text-right whitespace-nowrap">
                ดูข้อมูล
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-sky-100/75 dark:divide-slate-800/80">
            {logs.length === 0 ? (
              <tr>
                <td
                  colSpan={7}
                  className="px-4 py-14 text-center text-slate-500"
                >
                  <div className="inline-flex flex-col items-center gap-2">
                    <FileText className="h-7 w-7 text-slate-300 dark:text-slate-600" />
                    <span className="text-sm font-medium">
                      {loading
                        ? "กำลังโหลดข้อมูล..."
                        : "ไม่พบประวัติการใช้งานตามเงื่อนไข"}
                    </span>
                  </div>
                </td>
              </tr>
            ) : (
              logs.map((l, idx) => {
                const rowNumber = (page - 1) * pageSize + idx + 1;
                const style = getActionStyle(l.action);

                return (
                  <tr
                    key={l.id}
                    onClick={() => onSelectLog(l)}
                    className="group cursor-pointer hover:bg-gradient-to-r hover:from-sky-50/60 hover:via-white/60 hover:to-emerald-50/50 dark:hover:from-slate-800/50 dark:hover:to-slate-800/30 transition-colors"
                  >
                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-sky-500/10 dark:bg-sky-400/10 px-1.5 font-mono text-xs font-semibold text-sky-700 dark:text-sky-300 tabular-nums ring-1 ring-inset ring-sky-200/70 dark:ring-sky-500/20">
                        {rowNumber}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-xs text-slate-700 dark:text-slate-200 tabular-nums whitespace-nowrap">
                      {new Date(l.createdAt).toLocaleString("th-TH")}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="font-semibold text-slate-900 dark:text-white">
                        {l.userName || "-"}
                      </div>
                      {l.userRole && (
                        <div className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                          {l.userRole === "admin" ? (
                            <Shield className="h-2.5 w-2.5 text-sky-500" />
                          ) : (
                            <UserCheck className="h-2.5 w-2.5 text-teal-500" />
                          )}
                          {l.userRole}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ring-inset ${style.badge}`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${style.dot}`}
                        />
                        {l.action}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 max-w-xs">
                      <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                        {l.detail || l.target || "-"}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <IpBadge ip={l.ipAddress} />
                    </td>

                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectLog(l);
                        }}
                        title="ดูรายละเอียด"
                        aria-label="ดูรายละเอียด"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-200/80 dark:border-slate-700 bg-white/85 dark:bg-slate-800/80 text-sky-600 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/50 transition"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={page}
        pageSize={pageSize}
        total={total}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
}
