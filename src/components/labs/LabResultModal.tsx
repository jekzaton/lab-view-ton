"use client";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  FlaskConical,
  Hash,
  Loader2,
  UserCheck,
  UserRound,
} from "lucide-react";
import { api } from "@/lib/api";
import type { LabResultDetailResponse } from "@/components/labs/types";

interface LabResultModalProps {
  orderNumber: number | null;
  onClose: () => void;
}

function formatThaiDate(iso: string | null): string {
  if (!iso) return "-";
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("th-TH", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function LabResultModal({ orderNumber, onClose }: LabResultModalProps) {
  const [data, setData] = useState<LabResultDetailResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prevOrderNo, setPrevOrderNo] = useState<number | null>(null);

  // รีเซ็ต state เมื่อเปลี่ยนเลขใบสั่ง (เลี่ยง setState แบบ synchronous ใน useEffect)
  if (orderNumber !== prevOrderNo) {
    setPrevOrderNo(orderNumber);
    if (orderNumber) {
      setLoading(true);
      setError(null);
      setData(null);
    } else {
      setLoading(false);
      setError(null);
      setData(null);
    }
  }

  // ปิดด้วยปุ่ม Esc และล็อกการเลื่อนหน้าเว็บด้านหลังขณะเปิด Modal
  useEffect(() => {
    if (!orderNumber) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [orderNumber, onClose]);

  // โหลดผล Lab รายใบสั่งจาก HIS
  useEffect(() => {
    if (!orderNumber) return;
    let cancelled = false;

    api
      .get(`/api/labs/${orderNumber}`)
      .then((res) => {
        if (cancelled) return;
        setData(res.data?.data ?? null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const msg =
          (err as { response?: { data?: { error?: string } } })?.response?.data
            ?.error ?? "ไม่สามารถโหลดรายละเอียดผล Lab ได้";
        setError(msg);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [orderNumber]);

  if (!orderNumber) return null;

  const header = data?.header;
  const items = data?.items ?? [];
  const reportedCount = items.filter((i) => i.result.trim() !== "").length;
  const progressPercent =
    items.length > 0 ? Math.round((reportedCount / items.length) * 100) : 0;
  const isComplete = items.length > 0 && reportedCount === items.length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/45 backdrop-blur-sm print:static print:bg-white print:p-0"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lab-result-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl max-h-[90dvh] flex flex-col overflow-hidden rounded-[28px] border border-sky-200/75 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl shadow-[0_24px_64px_-16px_rgba(14,165,233,0.3)] ring-1 ring-inset ring-white/80 dark:ring-white/5 print:max-h-none print:rounded-none print:border-0 print:shadow-none">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-sky-100/90 dark:border-slate-800 bg-gradient-to-r from-sky-50/90 via-white/95 to-emerald-50/90 dark:from-slate-900 dark:to-slate-900">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 via-cyan-500 to-emerald-500 text-white shadow-md shadow-cyan-500/25 ring-1 ring-inset ring-white/25">
              <FlaskConical className="h-5 w-5" />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  id="lab-result-modal-title"
                  className="text-base font-bold text-slate-900 dark:text-white truncate"
                >
                  ผลตรวจทางห้องปฏิบัติการ
                </h3>
                <span className="inline-flex items-center gap-1 rounded-lg bg-teal-500/12 border border-teal-200/70 dark:border-teal-800/50 px-2 py-0.5 font-mono text-[11px] font-bold text-teal-700 dark:text-teal-300 tabular-nums">
                  <Hash className="h-3 w-3" />
                  {orderNumber}
                </span>
                {header && (
                  <span
                    className={`hidden sm:inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                      isComplete
                        ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 ring-emerald-200/80 dark:ring-emerald-500/25"
                        : "bg-amber-500/12 text-amber-700 dark:text-amber-300 ring-amber-200/80 dark:ring-amber-500/25"
                    }`}
                  >
                    {isComplete ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <Clock className="h-3 w-3" />
                    )}
                    {isComplete ? "รายงานครบแล้ว" : "รอรายงานบางรายการ"}
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {header?.formName || "กำลังโหลดข้อมูลใบสั่ง..."}
              </p>
            </div>
          </div>
        </div>

        {/* Body */}
        {loading ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 text-slate-500">
            <Loader2 className="h-7 w-7 animate-spin text-teal-500 mb-3" />
            <p className="text-sm font-medium">
              กำลังดึงผลตรวจจากเซิร์ฟเวอร์ HIS...
            </p>
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 px-6 text-center">
            <div className="h-12 w-12 rounded-2xl bg-rose-500/12 text-rose-500 flex items-center justify-center mb-3">
              <AlertCircle className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
              {error}
            </p>
          </div>
        ) : header ? (
          <>
            {/* Patient & Timing Info Strip */}
            <div className="shrink-0 p-4 sm:px-6 border-b border-sky-100/80 dark:border-slate-800 bg-sky-50/35 dark:bg-slate-900/50 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="rounded-2xl border border-sky-100 dark:border-slate-800 bg-white/90 dark:bg-slate-800/60 p-3 space-y-0.5 shadow-2xs">
                  <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                    <UserRound className="h-3 w-3 text-sky-500" />
                    ผู้ป่วย / HN
                  </p>
                  <p className="font-bold text-slate-900 dark:text-white truncate">
                    {header.fullName}
                  </p>
                  <p className="font-mono text-[11px] text-teal-700 dark:text-teal-300 tabular-nums">
                    HN: {header.hn}
                  </p>
                </div>

                <div className="rounded-2xl border border-sky-100 dark:border-slate-800 bg-white/90 dark:bg-slate-800/60 p-3 space-y-0.5 shadow-2xs">
                  <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                    <Calendar className="h-3 w-3 text-sky-500" />
                    วันที่ / เวลาสั่ง
                  </p>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {formatThaiDate(header.orderDate)}
                  </p>
                  <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                    {header.orderTime || "-"}
                  </p>
                </div>

                <div className="rounded-2xl border border-sky-100 dark:border-slate-800 bg-white/90 dark:bg-slate-800/60 p-3 space-y-0.5 shadow-2xs">
                  <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                    <Clock className="h-3 w-3 text-emerald-500" />
                    วันที่ / เวลารายงาน
                  </p>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {formatThaiDate(header.reportDate)}
                  </p>
                  <p className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400 tabular-nums">
                    {header.reportTime || "รอรายงานผล"}
                  </p>
                </div>

                <div className="rounded-2xl border border-sky-100 dark:border-slate-800 bg-white/90 dark:bg-slate-800/60 p-3 space-y-0.5 shadow-2xs">
                  <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                    <UserCheck className="h-3 w-3 text-teal-500" />
                    ผู้รายงานผล
                  </p>
                  <p className="font-semibold text-slate-900 dark:text-white truncate">
                    {header.reportName || "-"}
                  </p>
                  <p className="text-[11px] text-slate-500 tabular-nums">
                    รายงานแล้ว {reportedCount}/{items.length} รายการ
                  </p>
                </div>
              </div>

              {/* Subtle Progress Bar */}
              <div className="flex items-center gap-3 print:hidden">
                <div className="h-1.5 flex-1 rounded-full bg-sky-100/90 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <span className="shrink-0 text-[11px] font-semibold text-teal-700 dark:text-teal-300 tabular-nums">
                  {progressPercent}%
                </span>
              </div>
            </div>

            {/* Scrollable Lab Results Table */}
            <div className="flex-1 overflow-auto min-h-[240px]">
              <table className="w-full text-sm text-left">
                <thead className="sticky top-0 z-10 bg-sky-50/95 dark:bg-slate-800/95 backdrop-blur-md text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300 border-b border-sky-100 dark:border-slate-700">
                  <tr>
                    <th className="w-12 px-4 py-3 text-center">#</th>
                    <th className="px-4 py-3">รายการตรวจ (Test Item)</th>
                    <th className="px-4 py-3 text-right whitespace-nowrap">
                      ค่าที่รายงาน
                    </th>
                    <th className="px-4 py-3 whitespace-nowrap">หน่วย</th>
                    <th className="px-4 py-3 whitespace-nowrap">
                      ค่าอ้างอิงปกติ
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-sky-100/75 dark:divide-slate-800">
                  {items.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-4 py-12 text-center text-sm text-slate-500"
                      >
                        ไม่พบรายการตรวจในใบสั่งนี้
                      </td>
                    </tr>
                  ) : (
                    items.map((item) => {
                      const hasResult = item.result.trim() !== "";
                      return (
                        <tr
                          key={`${item.seq}-${item.name}`}
                          className="hover:bg-gradient-to-r hover:from-sky-50/55 hover:to-emerald-50/40 dark:hover:from-slate-800/50 dark:hover:to-slate-800/30 transition-colors"
                        >
                          <td className="px-4 py-3 text-center font-mono text-xs text-slate-400 tabular-nums">
                            {item.seq}
                          </td>
                          <td className="px-4 py-3 font-medium text-slate-900 dark:text-white">
                            {item.name}
                          </td>
                          <td className="px-4 py-3 text-right whitespace-nowrap">
                            {hasResult ? (
                              <span className="inline-flex rounded-lg bg-sky-500/10 dark:bg-sky-500/15 border border-sky-200/60 dark:border-sky-800/40 px-2.5 py-1 font-mono text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                                {item.result}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-[11px] font-medium text-slate-400">
                                <Clock className="h-3 w-3" />
                                รอผล
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            {item.unit || "-"}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {item.normalValue || "-"}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </>
        ) : null}

        {/* Footer */}
        <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 sm:px-6 py-3.5 border-t border-sky-100/90 dark:border-slate-800 bg-gradient-to-r from-sky-50/50 via-white/90 to-emerald-50/50 dark:from-slate-900 dark:to-slate-900 print:hidden">
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            ข้อมูลดึงตรงจากฐานข้อมูล HIS (Read-Only)
            และบันทึกประวัติการเข้าดูเรียบร้อย
          </p>
          <button
            type="button"
            onClick={onClose}
            className="self-end sm:self-auto rounded-xl bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 hover:from-sky-600 hover:via-cyan-600 hover:to-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm ring-1 ring-inset ring-white/25 transition active:scale-[0.98]"
          >
            ปิดหน้าต่าง
          </button>
        </div>
      </div>
    </div>
  );
}
