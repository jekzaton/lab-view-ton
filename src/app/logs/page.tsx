"use client";
import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { RefreshCw, Search, Trash2 } from "lucide-react";
import { api } from "@/lib/api";
import { AppShell } from "@/components/layout/AppShell";
import { PageHero } from "@/components/layout/PageHero";
import { Pagination } from "@/components/ui/Pagination";
import { StatusBadge } from "@/components/ui/StatusBadge";

interface AuditLogRow {
  id: number;
  userName: string | null;
  userRole: string | null;
  action: string;
  target: string | null;
  detail: string | null;
  ipAddress: string | null;
  createdAt: string;
}

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<AuditLogRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [query, setQuery] = useState("");
  const [action, setAction] = useState("ALL");
  const [loading, setLoading] = useState(false);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/admin/logs", {
        params: { page, pageSize, q: query, action },
      });
      setLogs(res.data?.data ?? []);
      setTotal(res.data?.total ?? 0);
    } catch {
      toast.error("โหลด Log ไม่สำเร็จ");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize, query, action]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  async function handleManualPrune() {
    const res = await api.delete("/api/admin/logs");
    toast.success(
      `ล้าง Log ที่เกิน 90 วันเรียบร้อย (${res.data?.deleted ?? 0} รายการ)`,
    );
    loadLogs();
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHero
          badge="Admin Only • Retention 90 วัน"
          title="Log การใช้งานระบบ"
          subtitle="บันทึกประวัติการเข้าสู่ระบบและแก้ไขข้อมูล ระบบจะลบ Log ที่อายุเกิน 90 วันให้อัตโนมัติ"
          action={
            <div className="flex gap-2">
              <button
                onClick={handleManualPrune}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/80 dark:bg-rose-950/40 px-3.5 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-100 transition"
              >
                <Trash2 className="h-3.5 w-3.5" />
                ล้าง &gt; 90 วันทันที
              </button>
              <button
                onClick={loadLogs}
                disabled={loading}
                className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 text-white px-4 py-2 text-xs font-semibold shadow-sm transition disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                />
                รีเฟรช
              </button>
            </div>
          }
        />

        <div className="glass-panel rounded-2xl p-4 grid sm:grid-cols-12 gap-3">
          <div className="sm:col-span-8 relative">
            <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="ค้นหาชื่อผู้ใช้, รายละเอียด, IP Address..."
              className="w-full rounded-xl border border-sky-200/80 dark:border-slate-700 bg-white/80 dark:bg-slate-800/60 pl-9 pr-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-400/40"
            />
          </div>
          <div className="sm:col-span-4">
            <select
              value={action}
              onChange={(e) => {
                setAction(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-sky-200/80 dark:border-slate-700 bg-white/80 dark:bg-slate-800/60 px-3 py-2 text-sm outline-none"
            >
              <option value="ALL">ทุกกิจกรรม</option>
              <option value="LOGIN">LOGIN</option>
              <option value="UPDATE_USER">UPDATE_USER</option>
              <option value="RESYNC_HIS">RESYNC_HIS</option>
              <option value="UPDATE_SETTING">UPDATE_SETTING</option>
              <option value="CHANGE_PASSWORD">CHANGE_PASSWORD</option>
            </select>
          </div>
        </div>

        <div className="glass-panel rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gradient-to-r from-sky-50/90 to-emerald-50/90 dark:from-slate-800/80 dark:to-slate-800/50 text-xs uppercase text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3">เวลา</th>
                  <th className="px-4 py-3">ผู้ใช้งาน</th>
                  <th className="px-4 py-3">กิจกรรม</th>
                  <th className="px-4 py-3">รายละเอียด</th>
                  <th className="px-4 py-3">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-100/80 dark:divide-slate-800">
                {logs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-12 text-center text-slate-500"
                    >
                      {loading ? "กำลังโหลดข้อมูล..." : "ไม่พบประวัติการใช้งาน"}
                    </td>
                  </tr>
                ) : (
                  logs.map((l) => (
                    <tr
                      key={l.id}
                      className="hover:bg-sky-50/50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3 text-xs tabular-nums whitespace-nowrap">
                        {new Date(l.createdAt).toLocaleString("th-TH")}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-medium">{l.userName ?? "-"}</div>
                        <div className="text-[10px] uppercase text-slate-500">
                          {l.userRole ?? ""}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge tone="sky">{l.action}</StatusBadge>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300">
                        {l.detail ?? l.target ?? "-"}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">
                        {l.ipAddress ?? "-"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            page={page}
            pageSize={pageSize}
            total={total}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </div>
      </div>
    </AppShell>
  );
}
