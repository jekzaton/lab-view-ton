"use client";
import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  CheckSquare,
  Database,
  Loader2,
  RefreshCw,
  Search,
  Square,
  Stethoscope,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import { api } from "@/lib/api";
import { maskFormattedCid } from "@/lib/cid";

interface HisDoctorItem {
  code: string;
  licenseno: string;
  cid: string | null;
  rawCid: string;
  pname: string;
  fname: string;
  lname: string;
  positionId: string;
  existsInApp: boolean;
  duplicateInHis?: boolean;
  validCid: boolean;
}

interface ResyncHisModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

type ResyncMode = "position1" | "all";

function isSelectable(d: HisDoctorItem): boolean {
  return d.validCid && Boolean(d.cid) && !d.existsInApp && !d.duplicateInHis;
}

export function ResyncHisModal({
  open,
  onClose,
  onSuccess,
}: ResyncHisModalProps) {
  const [mode, setMode] = useState<ResyncMode>("position1");
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<HisDoctorItem[]>([]);
  const [selectedCids, setSelectedCids] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);

  // ปิดด้วยปุ่ม Esc
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !importing) onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, importing, onClose]);

  // ดึงรายชื่อพรีวิวจาก HIS เมื่อเปิด Modal หรือสลับแท็บโหมด
  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    async function fetchPreview() {
      setLoading(true);
      try {
        const res = await api.get("/api/admin/users/resync", {
          params: { mode },
        });
        if (cancelled) return;
        const rows: HisDoctorItem[] = res.data?.data ?? [];
        setItems(rows);

        // โหมด position_id = 1 ติ๊กเลือกเฉพาะรายการใหม่ที่ CID ถูกต้องและไม่ซ้ำ
        if (mode === "position1") {
          const valid = rows.filter(isSelectable).map((r) => r.cid as string);
          setSelectedCids(new Set(valid));
        } else {
          setSelectedCids(new Set());
        }
      } catch {
        if (!cancelled) {
          toast.error("ดึงรายชื่อจาก HIS ไม่สำเร็จ", {
            toastId: "his-preview-error",
          });
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchPreview();
    return () => {
      cancelled = true;
    };
  }, [open, mode]);

  const summary = useMemo(() => {
    let newCount = 0;
    let existsCount = 0;
    let dupCount = 0;
    let invalidCount = 0;

    for (const d of items) {
      if (!d.validCid) invalidCount += 1;
      else if (d.duplicateInHis) dupCount += 1;
      else if (d.existsInApp) existsCount += 1;
      else newCount += 1;
    }

    return { newCount, existsCount, dupCount, invalidCount };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    const digitsOnly = q.replace(/\D/g, "");
    return items.filter((d) => {
      const fullName = `${d.pname}${d.fname} ${d.lname}`.toLowerCase();
      return (
        d.code.toLowerCase().includes(q) ||
        fullName.includes(q) ||
        d.licenseno.toLowerCase().includes(q) ||
        d.rawCid.toLowerCase().includes(q) ||
        (digitsOnly.length > 0 && (d.cid ?? "").includes(digitsOnly))
      );
    });
  }, [items, query]);

  const selectableFiltered = useMemo(
    () => filteredItems.filter(isSelectable),
    [filteredItems],
  );

  const allFilteredSelected =
    selectableFiltered.length > 0 &&
    selectableFiltered.every((d) => d.cid && selectedCids.has(d.cid));

  function handleModeChange(nextMode: ResyncMode) {
    if (nextMode === mode) return;
    setMode(nextMode);
    setQuery("");
  }

  function toggleOne(d: HisDoctorItem) {
    if (!isSelectable(d) || !d.cid) return;
    const cid = d.cid;
    setSelectedCids((prev) => {
      const next = new Set(prev);
      if (next.has(cid)) next.delete(cid);
      else next.add(cid);
      return next;
    });
  }

  function toggleSelectAllFiltered() {
    setSelectedCids((prev) => {
      const next = new Set(prev);
      if (allFilteredSelected) {
        for (const d of selectableFiltered) {
          if (d.cid) next.delete(d.cid);
        }
      } else {
        for (const d of selectableFiltered) {
          if (d.cid) next.add(d.cid);
        }
      }
      return next;
    });
  }

  async function handleImport() {
    if (selectedCids.size === 0) {
      toast.warning("กรุณาเลือกบุคลากรรายการใหม่อย่างน้อย 1 รายการ");
      return;
    }

    setImporting(true);
    try {
      const res = await api.post("/api/admin/users/resync", {
        mode,
        cids: Array.from(selectedCids),
      });
      const {
        count = 0,
        skippedExisting = 0,
        skippedDuplicateInHis = 0,
      } = res.data ?? {};
      const skippedTotal = skippedExisting + skippedDuplicateInHis;
      const skipNote =
        skippedTotal > 0 ? ` (ข้ามรายการซ้ำ ${skippedTotal} รายการ)` : "";

      toast.success(`นำเข้าข้อมูลใหม่สำเร็จ ${count} รายการ${skipNote}`);
      onSuccess();
      onClose();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data
          ?.error ?? "นำเข้าข้อมูลจาก HIS ไม่สำเร็จ";
      toast.error(msg);
    } finally {
      setImporting(false);
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resync-his-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !importing) onClose();
      }}
    >
      <div className="w-full max-w-5xl max-h-[90dvh] flex flex-col overflow-hidden rounded-[28px] border border-sky-200/70 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl shadow-[0_24px_64px_-16px_rgba(14,165,233,0.28)] ring-1 ring-inset ring-white/80 dark:ring-white/5">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-sky-100/90 dark:border-slate-800 bg-gradient-to-r from-sky-50/90 via-white/90 to-emerald-50/90 dark:from-slate-900 dark:via-slate-900 dark:to-slate-900">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 via-cyan-500 to-emerald-500 text-white shadow-md shadow-cyan-500/25 ring-1 ring-inset ring-white/25">
              <Database className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3
                id="resync-his-modal-title"
                className="text-base font-bold text-slate-900 dark:text-white truncate"
              >
                Resync ข้อมูลบุคลากรจาก HIS (ตาราง doctor)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                นำเข้าเฉพาะรายการใหม่ที่ CID ครบ 13 หลักและไม่ซ้ำกับข้อมูลในระบบ
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={importing}
            className="h-9 w-9 shrink-0 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition disabled:opacity-40"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Controls & Quick Stats */}
        <div className="shrink-0 p-4 sm:px-6 border-b border-sky-100/80 dark:border-slate-800 space-y-3 bg-gradient-to-b from-sky-50/40 to-white/40 dark:from-slate-900/60 dark:to-slate-900/30">
          {/* Mode Segmented Tabs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-1 rounded-2xl border border-sky-200/70 dark:border-slate-700 bg-white/80 dark:bg-slate-800/60">
            <button
              type="button"
              onClick={() => handleModeChange("position1")}
              disabled={loading || importing}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all duration-200 ${
                mode === "position1"
                  ? "bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 text-white shadow-sm shadow-cyan-500/20 ring-1 ring-inset ring-white/25"
                  : "text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-slate-700/50"
              }`}
            >
              <Stethoscope className="h-4 w-4 shrink-0" />
              <span>เฉพาะ position_id = 1</span>
            </button>

            <button
              type="button"
              onClick={() => handleModeChange("all")}
              disabled={loading || importing}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all duration-200 ${
                mode === "all"
                  ? "bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 text-white shadow-sm shadow-cyan-500/20 ring-1 ring-inset ring-white/25"
                  : "text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-slate-700/50"
              }`}
            >
              <Users className="h-4 w-4 shrink-0" />
              <span>ทั้งหมดที่ Active (เลือกนำเข้าเอง)</span>
            </button>
          </div>

          {/* Search & Select All */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative flex-1">
              <Search className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ค้นหาชื่อ-นามสกุล, รหัส Code, เลขใบประกอบ, CID..."
                className="w-full rounded-xl border border-sky-200/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800/80 pl-10 pr-9 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-sky-400/40 focus:border-sky-300 transition"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 h-6 w-6 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                  aria-label="ล้างคำค้นหา"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={toggleSelectAllFiltered}
              disabled={selectableFiltered.length === 0 || loading || importing}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-sky-200/80 dark:border-slate-700 bg-white/90 dark:bg-slate-800 px-3.5 py-2 text-xs font-semibold text-teal-700 dark:text-teal-300 hover:bg-sky-50 dark:hover:bg-slate-700 transition disabled:opacity-50 shrink-0"
            >
              {allFilteredSelected ? (
                <CheckSquare className="h-4 w-4 text-emerald-500" />
              ) : (
                <Square className="h-4 w-4" />
              )}
              {allFilteredSelected
                ? "ยกเลิกที่เลือกทั้งหมด"
                : `เลือกใหม่ทั้งหมด (${selectableFiltered.length})`}
            </button>
          </div>

          {/* Summary Badges */}
          {!loading && items.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tabular-nums">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/12 border border-emerald-200/70 dark:border-emerald-800/50 px-2.5 py-1 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                รายการใหม่ {summary.newCount}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-500/10 border border-slate-200/80 dark:border-slate-700 px-2.5 py-1 text-slate-600 dark:text-slate-300">
                มีในระบบแล้ว {summary.existsCount}
              </span>
              {summary.dupCount > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/12 border border-amber-200/70 dark:border-amber-800/50 px-2.5 py-1 text-amber-700 dark:text-amber-300">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  CID ซ้ำใน HIS {summary.dupCount}
                </span>
              )}
              {summary.invalidCount > 0 && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/12 border border-rose-200/70 dark:border-rose-900/60 px-2.5 py-1 text-rose-600 dark:text-rose-400">
                  <XCircle className="h-3.5 w-3.5" />
                  CID ไม่ครบ {summary.invalidCount}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Scrollable Table */}
        <div className="flex-1 overflow-auto min-h-[260px]">
          <table className="w-full text-sm text-left">
            <thead className="sticky top-0 z-10 bg-sky-50/95 dark:bg-slate-800/95 backdrop-blur-md text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300 border-b border-sky-100 dark:border-slate-700">
              <tr>
                <th className="w-12 px-4 py-3 text-center">เลือก</th>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">ชื่อ-นามสกุล</th>
                <th className="px-4 py-3">เลขใบประกอบ</th>
                <th className="px-4 py-3">CID</th>
                <th className="px-4 py-3">สถานะ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sky-100/80 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-20 text-center text-slate-500"
                  >
                    <div className="inline-flex flex-col items-center gap-2.5">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/15 to-emerald-500/15 text-teal-600 dark:text-teal-300">
                        <Loader2 className="h-6 w-6 animate-spin" />
                      </div>
                      <span className="text-sm font-medium">
                        กำลังดึงรายชื่อจากเซิร์ฟเวอร์ HIS...
                      </span>
                    </div>
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-16 text-center text-slate-500"
                  >
                    <Database className="h-7 w-7 mx-auto mb-2 text-slate-300 dark:text-slate-600" />
                    <p className="text-sm font-medium">
                      ไม่พบรายชื่อบุคลากรตามเงื่อนไข
                    </p>
                  </td>
                </tr>
              ) : (
                filteredItems.map((d, idx) => {
                  const selectable = isSelectable(d);
                  const checked = Boolean(
                    selectable && d.cid && selectedCids.has(d.cid),
                  );
                  return (
                    <tr
                      key={`${d.code || "nocode"}-${d.rawCid || idx}`}
                      onClick={() => selectable && toggleOne(d)}
                      className={`transition-colors ${
                        !selectable
                          ? "opacity-60 bg-slate-50/40 dark:bg-slate-900/40 cursor-not-allowed"
                          : checked
                            ? "bg-gradient-to-r from-sky-50/90 to-emerald-50/60 dark:from-sky-950/35 dark:to-emerald-950/20 cursor-pointer"
                            : "hover:bg-sky-50/40 dark:hover:bg-slate-800/40 cursor-pointer"
                      }`}
                    >
                      <td className="px-4 py-3 text-center">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={checked}
                          aria-disabled={!selectable}
                          disabled={!selectable}
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleOne(d);
                          }}
                          className={`mx-auto flex h-5 w-5 items-center justify-center rounded-md border transition-all ${
                            !selectable
                              ? "border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 cursor-not-allowed"
                              : checked
                                ? "border-transparent bg-gradient-to-br from-sky-500 to-emerald-500 text-white shadow-sm"
                                : "border-sky-300/90 dark:border-slate-600 bg-white dark:bg-slate-800 hover:border-teal-400"
                          }`}
                        >
                          {checked && (
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {d.code || "-"}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                        {d.pname}
                        {d.fname} {d.lname}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {d.licenseno || "-"}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {d.validCid ? maskFormattedCid(d.cid) : d.rawCid || "-"}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {!d.validCid ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                            CID ไม่ครบ 13 หลัก
                          </span>
                        ) : d.duplicateInHis ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 dark:text-amber-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                            CID ซ้ำใน HIS (ข้าม)
                          </span>
                        ) : d.existsInApp ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                            มีในระบบแล้ว (ข้าม)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            รายการใหม่
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="shrink-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 sm:px-6 py-4 border-t border-sky-100/90 dark:border-slate-800 bg-gradient-to-r from-sky-50/50 via-white/85 to-emerald-50/50 dark:from-slate-900 dark:to-slate-900">
          <div className="text-xs text-slate-600 dark:text-slate-300 tabular-nums">
            แสดง{" "}
            <strong className="text-slate-900 dark:text-white">
              {filteredItems.length}
            </strong>{" "}
            จาก{" "}
            <strong className="text-slate-900 dark:text-white">
              {items.length}
            </strong>{" "}
            รายการ • เลือกนำเข้า{" "}
            <strong className="text-teal-600 dark:text-teal-400">
              {selectedCids.size}
            </strong>{" "}
            รายการ
          </div>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={importing}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition disabled:opacity-50"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={handleImport}
              disabled={importing || loading || selectedCids.size === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 hover:from-sky-600 hover:via-cyan-600 hover:to-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-cyan-500/25 ring-1 ring-inset ring-white/25 transition active:scale-[0.98] disabled:opacity-60"
            >
              {importing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              นำเข้าที่เลือก ({selectedCids.size})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
