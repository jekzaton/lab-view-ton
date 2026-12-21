"use client";
import {
  CheckCircle2,
  Clock,
  Eye,
  FlaskConical,
  Stethoscope,
} from "lucide-react";
import { Pagination } from "@/components/ui/Pagination";
import type { LabOrderSummary } from "@/components/labs/types";

interface LabTableProps {
  rows?: LabOrderSummary[];
  loading?: boolean;
  total?: number;
  page?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  onSelectOrder?: (orderNumber: number) => void;
}

function getPatientName(row: LabOrderSummary): string {
  const name = (row.ptname ?? row.patient_name ?? "").trim();
  return name || "-";
}

function getReceiveTime(row: LabOrderSummary): string | null {
  return (row.service13 ?? row.receive_time ?? null)?.trim() || null;
}

function getReportTime(row: LabOrderSummary): string | null {
  return (row.service14 ?? row.report_time ?? null)?.trim() || null;
}

function StatusPill({ row }: { row: LabOrderSummary }) {
  const statusText = (
    row.lab_perform_status_name ??
    row.status_label ??
    ""
  ).trim();
  const isConfirmed =
    row.confirm_report === "Y" ||
    row.confirmed === true ||
    statusText.includes("ยืนยัน");
  const isReported =
    Boolean(getReportTime(row)) || statusText.includes("รายงาน");
  const isReceived = Boolean(getReceiveTime(row));

  if (isConfirmed) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 ring-1 ring-inset ring-emerald-200/80 dark:ring-emerald-500/25 whitespace-nowrap">
        <CheckCircle2 className="h-3 w-3 shrink-0" />
        ยืนยันแล้ว
      </span>
    );
  }
  if (isReported) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/12 px-2.5 py-1 text-[11px] font-semibold text-amber-700 dark:text-amber-300 ring-1 ring-inset ring-amber-200/80 dark:ring-amber-500/25 whitespace-nowrap">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
        รายงานผลแล้ว
      </span>
    );
  }
  if (isReceived) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/12 px-2.5 py-1 text-[11px] font-semibold text-sky-700 dark:text-sky-300 ring-1 ring-inset ring-sky-200/80 dark:ring-sky-500/25 whitespace-nowrap">
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sky-500" />
        รับตรวจแล้ว
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-500/10 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 ring-1 ring-inset ring-slate-200/80 dark:ring-slate-600/40 whitespace-nowrap">
      <Clock className="h-3 w-3 shrink-0" />
      รอผล
    </span>
  );
}

function formatShortThaiDate(iso?: string | null): string | null {
  if (!iso) return null;
  const clean = String(iso).trim().slice(0, 10);
  const d = new Date(`${clean}T00:00:00`);
  if (Number.isNaN(d.getTime())) return clean;
  return d.toLocaleDateString("th-TH", {
    day: "2-digit",
    month: "short",
    year: "2-digit",
  });
}

function TimeTimeline({
  orderDate,
  orderTime,
  receiveTime,
  reportDate,
  reportTime,
}: {
  orderDate?: string | null;
  orderTime?: string | null;
  receiveTime?: string | null;
  reportDate?: string | null;
  reportTime?: string | null;
}) {
  const steps = [
    {
      label: "สั่ง",
      date: formatShortThaiDate(orderDate),
      time: orderTime?.trim(),
      dot: "bg-sky-500",
    },
    {
      label: "รับ",
      date: null,
      time: receiveTime?.trim(),
      dot: "bg-amber-500",
    },
    {
      label: "รายงาน",
      date: formatShortThaiDate(reportDate),
      time: reportTime?.trim(),
      dot: "bg-emerald-500",
    },
  ];

  return (
    <div className="relative inline-flex flex-col gap-1.5 rounded-xl border border-sky-100/90 dark:border-slate-800 bg-white/75 dark:bg-slate-800/45 px-2.5 py-2 shadow-[0_1px_2px_rgba(14,165,233,0.05)]">
      {/* เส้นเชื่อมจุดแนวตั้ง */}
      <span
        aria-hidden="true"
        className="absolute left-[13px] top-3.5 bottom-3.5 w-px bg-sky-200/75 dark:bg-slate-700"
      />
      {steps.map((step) => {
        const hasValue = Boolean(step.date || step.time);
        return (
          <div
            key={step.label}
            className="relative z-10 flex items-center gap-2 text-[11px] leading-snug tabular-nums"
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 shrink-0 rounded-full ring-2 ring-white dark:ring-slate-800 ${
                hasValue ? step.dot : "bg-slate-300 dark:bg-slate-600"
              }`}
            />
            <span className="w-11 shrink-0 text-slate-400 dark:text-slate-500 font-medium">
              {step.label}
            </span>
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              {step.date ? (
                <span className="rounded bg-slate-100/90 dark:bg-slate-700/70 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:text-slate-300">
                  {step.date}
                </span>
              ) : null}
              <span
                className={`font-mono ${
                  step.time
                    ? "font-semibold text-slate-700 dark:text-slate-200"
                    : "text-slate-400 dark:text-slate-500"
                }`}
              >
                {step.time || "-"}
              </span>
            </span>
          </div>
        );
      })}
    </div>
  );
}

function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, i) => (
        <tr key={i} className="animate-pulse">
          <td className="px-4 py-4 text-center">
            <div className="mx-auto h-7 w-7 rounded-lg bg-sky-100/80 dark:bg-slate-800" />
          </td>
          <td className="px-4 py-4">
            <div className="h-3.5 w-20 rounded bg-sky-100/80 dark:bg-slate-800" />
            <div className="mt-1.5 h-3 w-16 rounded bg-slate-100 dark:bg-slate-800/70" />
          </td>
          <td className="px-4 py-4">
            <div className="h-3.5 w-32 rounded bg-sky-100/80 dark:bg-slate-800" />
            <div className="mt-1.5 h-3 w-24 rounded bg-slate-100 dark:bg-slate-800/70" />
          </td>
          <td className="px-4 py-4">
            <div className="h-6 w-20 rounded-lg bg-sky-100/70 dark:bg-slate-800" />
          </td>
          <td className="px-4 py-4">
            <div className="h-3.5 w-28 rounded bg-sky-100/70 dark:bg-slate-800" />
            <div className="mt-1.5 h-3 w-20 rounded bg-slate-100 dark:bg-slate-800/70" />
          </td>
          <td className="px-4 py-4">
            <div className="h-14 w-32 rounded-xl bg-sky-50 dark:bg-slate-800/70" />
          </td>
          <td className="px-4 py-4">
            <div className="h-6 w-20 rounded-full bg-sky-100/70 dark:bg-slate-800" />
          </td>
          <td className="px-4 py-4 text-right">
            <div className="ml-auto h-8 w-20 rounded-xl bg-sky-100/70 dark:bg-slate-800" />
          </td>
        </tr>
      ))}
    </>
  );
}

export function LabTable({
  rows = [],
  loading = false,
  total,
  page = 1,
  pageSize = 20,
  onPageChange = () => {},
  onPageSizeChange = () => {},
  onSelectOrder,
}: LabTableProps) {
  const safeRows = Array.isArray(rows) ? rows : [];
  const safeTotal = total ?? safeRows.length;

  return (
    <div className="glass-panel rounded-2xl overflow-hidden shadow-[0_4px_24px_-8px_rgba(14,165,233,0.12)] border border-sky-100/80 dark:border-slate-800/80">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gradient-to-r from-sky-50/95 via-cyan-50/75 to-emerald-50/95 dark:from-slate-800/90 dark:to-slate-800/60 text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300 border-b border-sky-100/90 dark:border-slate-700/70">
            <tr>
              <th className="w-14 px-4 py-3.5 text-center">#</th>
              <th className="px-4 py-3.5 whitespace-nowrap">Order / HN</th>
              <th className="px-4 py-3.5 whitespace-nowrap">ผู้ป่วย / แพทย์</th>
              <th className="px-4 py-3.5 whitespace-nowrap">ฟอร์ม Lab</th>
              <th className="px-4 py-3.5 whitespace-nowrap">
                แผนก / หอผู้ป่วย
              </th>
              <th className="px-4 py-3.5 whitespace-nowrap">
                วันเวลา (สั่ง / รับ / รายงาน)
              </th>

              <th className="px-4 py-3.5 whitespace-nowrap">สถานะ</th>
              <th className="px-4 py-3.5 text-right whitespace-nowrap">
                ผลตรวจ
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-sky-100/75 dark:divide-slate-800/80">
            {loading && safeRows.length === 0 ? (
              <SkeletonRows />
            ) : safeRows.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-16 text-center text-slate-500 dark:text-slate-400"
                >
                  <div className="inline-flex flex-col items-center gap-2.5">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/10 to-emerald-500/10 text-teal-600/70 dark:text-teal-400/70">
                      <FlaskConical className="h-6 w-6" />
                    </div>
                    <span className="text-sm font-medium">
                      ไม่พบรายการผล Lab ตามเงื่อนไข
                    </span>
                    <span className="text-xs text-slate-400">
                      ลองปรับช่วงวันที่ แผนก หรือคำค้นหาใหม่อีกครั้ง
                    </span>
                  </div>
                </td>
              </tr>
            ) : (
              safeRows.map((row, idx) => {
                const rowNumber = (page - 1) * pageSize + idx + 1;
                const patientName = getPatientName(row);
                const receiveTime = getReceiveTime(row);
                const reportTime = getReportTime(row);

                return (
                  <tr
                    key={`${row.lab_order_number}-${idx}`}
                    onClick={() => onSelectOrder?.(row.lab_order_number)}
                    className={`group cursor-pointer hover:bg-gradient-to-r hover:from-sky-50/70 hover:via-white/70 hover:to-emerald-50/60 dark:hover:from-slate-800/55 dark:hover:to-slate-800/35 transition-colors ${
                      loading ? "opacity-70" : ""
                    }`}
                  >
                    <td className="px-4 py-3.5 text-center align-middle">
                      <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-sky-500/10 dark:bg-sky-400/10 px-1.5 font-mono text-xs font-semibold text-sky-700 dark:text-sky-300 tabular-nums ring-1 ring-inset ring-sky-200/70 dark:ring-sky-500/20">
                        {rowNumber}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap align-middle">
                      <div className="font-mono text-xs font-bold text-teal-700 dark:text-teal-300">
                        #{row.lab_order_number}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                        HN: {row.hn || "-"}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-middle">
                      <div className="min-w-0 space-y-1">
                        {/* ชื่อผู้ป่วย */}
                        <div className="font-semibold text-sm text-slate-900 dark:text-white whitespace-nowrap leading-snug">
                          {patientName}
                        </div>

                        {/* ชื่อแพทย์พร้อมไอคอน */}
                        {row.doctor_name && (
                          <div className="inline-flex items-center gap-1.5 max-w-full rounded-lg bg-sky-50/70 dark:bg-slate-800/70 border border-sky-100/80 dark:border-slate-700/70 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            <Stethoscope className="h-3 w-3 shrink-0 text-teal-600 dark:text-teal-400" />
                            <span className="truncate">{row.doctor_name}</span>
                          </div>
                        )}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap align-middle">
                      <span className="inline-flex rounded-lg bg-sky-500/8 dark:bg-sky-500/12 border border-sky-200/70 dark:border-sky-800/50 px-2.5 py-1 text-xs font-semibold text-sky-800 dark:text-sky-200">
                        {row.form_name || "-"}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 align-middle">
                      <div className="text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap">
                        {row.department_name || row.department || "-"}
                      </div>
                      {row.ward_name && (
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 whitespace-nowrap">
                          {row.ward_name}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3 whitespace-nowrap align-middle">
                      <TimeTimeline
                        orderDate={row.order_date}
                        orderTime={row.order_time}
                        receiveTime={receiveTime}
                        reportDate={row.report_date}
                        reportTime={reportTime}
                      />
                    </td>

                    <td className="px-4 py-3.5 whitespace-nowrap align-middle">
                      <StatusPill row={row} />
                    </td>

                    <td className="px-4 py-3.5 text-right whitespace-nowrap align-middle">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectOrder?.(row.lab_order_number);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200/85 dark:border-slate-700 bg-white/90 dark:bg-slate-800/90 px-3 py-1.5 text-xs font-semibold text-teal-700 dark:text-teal-300 hover:bg-gradient-to-r hover:from-sky-500 hover:to-emerald-500 hover:text-white hover:border-transparent shadow-xs transition active:scale-[0.97]"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        ดูผล Lab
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
        total={safeTotal}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
}
