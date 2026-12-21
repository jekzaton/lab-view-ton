"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FlaskConical,
  RefreshCw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "react-toastify";
import { api } from "@/lib/api";
import { todayIso } from "@/lib/utils";
import { PageHero } from "@/components/layout/PageHero";
import { useSystemSettings } from "@/components/providers/SettingsProvider";
import { LabTable } from "@/components/labs/LabTable";
import { LabResultModal } from "@/components/labs/LabResultModal";
import type { LabOrderSummary } from "@/components/labs/types";

function formatNowTime(): string {
  return new Date().toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function LabDashboardClient() {
  const { settings } = useSystemSettings();

  const [startDate, setStartDate] = useState(() => todayIso());
  const [endDate, setEndDate] = useState(() => todayIso());
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [department, setDepartment] = useState("ALL");

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(settings.default_page_size || 20);
  const [prevDefaultPageSize, setPrevDefaultPageSize] = useState(
    settings.default_page_size,
  );

  // Sync default pageSize เมื่อค่าจาก SettingsProvider เปลี่ยน (เลี่ยง setState ใน useEffect)
  if (settings.default_page_size !== prevDefaultPageSize) {
    setPrevDefaultPageSize(settings.default_page_size);
    if (settings.default_page_size) {
      setPageSize(settings.default_page_size);
    }
  }

  const [rows, setRows] = useState<LabOrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [selectedOrderNo, setSelectedOrderNo] = useState<number | null>(null);

  // Debounce คำค้นหา 300ms
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  // สำหรับปุ่มรีเฟรชและ Auto-refresh
  const fetchLabs = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const res = await api.get("/api/labs", {
          params: {
            startDate,
            endDate,
            q: debouncedQuery,
            department,
          },
        });
        setRows(res.data?.data ?? []);
        setLastUpdated(formatNowTime());
      } catch {
        toast.error("ไม่สามารถดึงข้อมูลผล Lab จาก HIS ได้", {
          toastId: "labs-load-error",
        });
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [startDate, endDate, debouncedQuery, department],
  );

  // โหลดข้อมูลอัตโนมัติเมื่อเงื่อนไขเปลี่ยน (ใช้ cancelled flag กัน race condition)
  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/labs", {
        params: {
          startDate,
          endDate,
          q: debouncedQuery,
          department,
        },
      })
      .then((res) => {
        if (cancelled) return;
        setRows(res.data?.data ?? []);
        setLastUpdated(formatNowTime());
      })
      .catch(() => {
        if (!cancelled) {
          toast.error("ไม่สามารถดึงข้อมูลผล Lab จาก HIS ได้", {
            toastId: "labs-load-error",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [startDate, endDate, debouncedQuery, department]);

  // Auto-refresh ตามค่าที่แอดมินตั้งใน /admin/settings
  useEffect(() => {
    const sec = settings.auto_refresh_seconds;
    if (!sec || sec <= 0) return;
    const interval = setInterval(() => {
      void fetchLabs(true);
    }, sec * 1000);
    return () => clearInterval(interval);
  }, [settings.auto_refresh_seconds, fetchLabs]);

  // รายชื่อแผนกทั้งหมดจากข้อมูลที่ดึงมา
  const departmentOptions = useMemo(() => {
    const set = new Set<string>();
    for (const r of rows) {
      if (r.department?.trim()) set.add(r.department.trim());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, "th"));
  }, [rows]);

  // กรองฝั่ง client เพิ่มเติมกรณีเลือกแผนก
  const filteredRows = useMemo(() => {
    if (department === "ALL") return rows;
    return rows.filter((r) => (r.department ?? "").trim() === department);
  }, [rows, department]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, safePage, pageSize]);

  const stats = useMemo(() => {
    const total = filteredRows.length;
    const received = filteredRows.filter((r) =>
      Boolean(r.service13 ?? r.receive_time),
    ).length;
    const reported = filteredRows.filter((r) =>
      Boolean(r.service14 ?? r.report_time),
    ).length;
    const confirmed = filteredRows.filter(
      (r) =>
        r.confirm_report === "Y" ||
        r.confirmed === true ||
        String(r.lab_perform_status_name ?? r.status_label ?? "").includes(
          "ยืนยัน",
        ),
    ).length;
    return { total, received, reported, confirmed };
  }, [filteredRows]);

  const today = todayIso();
  const hasFilters =
    query.trim().length > 0 ||
    department !== "ALL" ||
    startDate !== today ||
    endDate !== today;

  function clearFilters() {
    const t = todayIso();
    setStartDate(t);
    setEndDate(t);
    setQuery("");
    setDepartment("ALL");
    setPage(1);
  }

  const inputCls =
    "w-full rounded-xl border border-sky-200/80 dark:border-slate-700 bg-white/85 dark:bg-slate-800/70 px-3 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-sky-400/40 focus:border-sky-300 transition";

  const kpiCards = [
    {
      label: "รายการ Lab ทั้งหมด",
      value: stats.total,
      icon: FlaskConical,
      accent: "from-sky-500/15 to-cyan-500/15 text-sky-600 dark:text-sky-300",
      border: "hover:border-sky-300/80 dark:hover:border-sky-700/70",
    },
    {
      label: "รับสิ่งส่งตรวจ (S13)",
      value: stats.received,
      icon: Clock,
      accent:
        "from-cyan-500/15 to-teal-500/15 text-cyan-600 dark:text-cyan-300",
      border: "hover:border-cyan-300/80 dark:hover:border-cyan-700/70",
    },
    {
      label: "รายงานผล (S14)",
      value: stats.reported,
      icon: ClipboardCheck,
      accent:
        "from-amber-500/15 to-orange-500/15 text-amber-600 dark:text-amber-300",
      border: "hover:border-amber-300/80 dark:hover:border-amber-700/70",
    },
    {
      label: "ยืนยันผลแล้ว",
      value: stats.confirmed,
      icon: CheckCircle2,
      accent:
        "from-emerald-500/15 to-teal-500/15 text-emerald-600 dark:text-emerald-300",
      border: "hover:border-emerald-300/80 dark:hover:border-emerald-700/70",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <PageHero
        badge={`${settings.app_title} • Live HIS Read-Only`}
        title="รายการผลห้องปฏิบัติการ (HIS)"
        subtitle="ติดตามสถานะใบสั่ง Lab ตั้งแต่สั่งตรวจ รับสิ่งส่งตรวจ (Service 13) รายงานผล (Service 14) และยืนยันผลได้ในหน้าเดียว"
        action={
          <div className="flex flex-col sm:items-end gap-2">
            <button
              type="button"
              onClick={() => void fetchLabs()}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 hover:from-sky-600 hover:via-cyan-600 hover:to-emerald-600 text-white px-5 py-2.5 text-sm font-semibold shadow-md shadow-cyan-500/25 ring-1 ring-inset ring-white/25 transition active:scale-[0.98] disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
              />
              รีเฟรชข้อมูล
            </button>

            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {settings.auto_refresh_seconds > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-800/50 px-2 py-0.5 font-medium text-emerald-700 dark:text-emerald-300">
                  <Activity className="h-3 w-3" />
                  Auto {settings.auto_refresh_seconds}s
                </span>
              )}
              {lastUpdated && (
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-emerald-500" />
                  อัปเดตล่าสุด {lastUpdated} น.
                </span>
              )}
            </div>
          </div>
        }
      />

      {/* KPI Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className={`glass-panel rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3 border border-sky-100/80 dark:border-slate-800/80 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${c.border}`}
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                  {c.label}
                </p>
                <p className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-1 tabular-nums">
                  {c.value.toLocaleString()}
                </p>
              </div>
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${c.accent} ring-1 ring-inset ring-white/60 dark:ring-white/10`}
              >
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </section>

      {/* Filter Bar */}
      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-1 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Calendar className="h-3.5 w-3.5 text-sky-500 shrink-0" />
            ช่วงวันที่แสดงผล:{" "}
            <strong className="text-slate-700 dark:text-slate-200">
              {startDate}
            </strong>{" "}
            ถึง{" "}
            <strong className="text-slate-700 dark:text-slate-200">
              {endDate}
            </strong>
          </span>

          <div className="flex items-center gap-3">
            <span>
              พบทั้งหมด{" "}
              <strong className="text-teal-600 dark:text-teal-400 tabular-nums">
                {filteredRows.length.toLocaleString()}
              </strong>{" "}
              รายการ
            </span>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="font-semibold text-sky-600 dark:text-sky-400 hover:underline"
              >
                ล้างตัวกรอง
              </button>
            )}
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-4 grid grid-cols-1 md:grid-cols-12 gap-3 shadow-sm border border-sky-100/80 dark:border-slate-800/80">
          <div className="md:col-span-2 relative">
            <Calendar className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-sky-500 pointer-events-none" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
              aria-label="วันที่เริ่มต้น"
              title="วันที่เริ่มต้น"
              className={`${inputCls} pl-9 text-xs`}
            />
          </div>

          <div className="md:col-span-2 relative">
            <Calendar className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-emerald-500 pointer-events-none" />
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
              aria-label="วันที่สิ้นสุด"
              title="วันที่สิ้นสุด"
              className={`${inputCls} pl-9 text-xs`}
            />
          </div>

          <div className="md:col-span-5 relative">
            <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-sky-500 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาเลขใบสั่ง Lab, HN, เลขบัตรประชาชน (CID), ชื่อผู้ป่วย, แพทย์..."
              className={`${inputCls} pl-10 ${query ? "pr-20" : "pr-3"}`}
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setDebouncedQuery("");
                  setPage(1);
                }}
                aria-label="ล้างคำค้นหา"
                title="ล้างคำค้นหา"
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 rounded-lg border border-rose-200/80 dark:border-rose-900/60 bg-rose-50/90 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 px-2 py-1 text-[11px] font-semibold text-rose-600 dark:text-rose-300 transition active:scale-95"
              >
                <X className="h-3 w-3" />
                ล้าง
              </button>
            )}
          </div>

          <div className="md:col-span-3">
            <select
              value={department}
              onChange={(e) => {
                setDepartment(e.target.value);
                setPage(1);
              }}
              aria-label="กรองตามแผนก"
              className={inputCls}
            >
              <option value="ALL">ทุกแผนก</option>
              {departmentOptions.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Table */}
      <LabTable
        rows={paginatedRows}
        loading={loading}
        total={filteredRows.length}
        page={safePage}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={(size) => {
          setPageSize(size);
          setPage(1);
        }}
        onSelectOrder={setSelectedOrderNo}
      />

      {/* Result Modal */}
      <LabResultModal
        orderNumber={selectedOrderNo}
        onClose={() => setSelectedOrderNo(null)}
      />
    </div>
  );
}
