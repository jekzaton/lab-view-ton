"use client";
import {
  Building2,
  Clock,
  Loader2,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { SettingSectionCard } from "@/components/admin/settings/SettingSectionCard";
import { SettingToggleRow } from "@/components/admin/settings/SettingToggleRow";
import {
  AUTO_REFRESH_OPTIONS,
  PAGE_SIZE_OPTIONS,
} from "@/components/admin/settings/types";
import { useAdminSettings } from "@/components/admin/settings/useAdminSettings";

export function AdminSettingsClient() {
  const vm = useAdminSettings();

  const inputCls =
    "w-full rounded-xl border border-sky-200/80 dark:border-slate-700 bg-white/85 dark:bg-slate-800/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-sky-400/40 focus:border-sky-300 transition";
  const labelCls = "text-xs font-semibold text-slate-600 dark:text-slate-300";

  return (
    <div className="space-y-6 pb-20">
      <PageHero
        badge="Admin Only • System Configuration"
        title="ตั้งค่าระบบ (Settings)"
        subtitle="กำหนดค่าการแสดงผล การเก็บประวัติ Audit Log และความปลอดภัยตาม พ.ร.บ. ของระบบ LabView HIS"
        action={
          <div className="flex flex-col sm:items-end gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={vm.resetToDefaults}
                disabled={vm.loading || vm.saving}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-sky-200/90 dark:border-slate-700 bg-white/90 dark:bg-slate-900/80 hover:bg-sky-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 px-4 py-2.5 text-sm font-semibold shadow-sm transition active:scale-[0.98] disabled:opacity-60"
              >
                <RotateCcw className="h-4 w-4" />
                ค่าเริ่มต้น
              </button>

              <button
                type="button"
                onClick={vm.saveSettings}
                disabled={vm.loading || vm.saving || !vm.isDirty}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 hover:from-sky-600 hover:via-cyan-600 hover:to-emerald-600 text-white px-5 py-2.5 text-sm font-semibold shadow-md shadow-cyan-500/25 ring-1 ring-inset ring-white/25 transition active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {vm.saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                บันทึกการตั้งค่า
              </button>
            </div>

            {vm.lastUpdatedAt && (
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                <Sparkles className="h-3 w-3 text-emerald-500" />
                บันทึกล่าสุด{" "}
                {new Date(vm.lastUpdatedAt).toLocaleString("th-TH")}
              </span>
            )}
          </div>
        }
      />

      {vm.loading ? (
        <div className="glass-panel rounded-3xl py-20 text-center text-slate-500">
          <Loader2 className="h-7 w-7 animate-spin mx-auto mb-3 text-teal-500" />
          <p className="text-sm font-medium">กำลังโหลดการตั้งค่าระบบ...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column */}
          <div className="lg:col-span-7 space-y-6">
            <SettingSectionCard
              icon={Building2}
              title="ข้อมูลหน่วยงานและการแสดงผล"
              subtitle="ชื่อระบบและชื่อโรงพยาบาลที่แสดงบนหัวหน้าเว็บและเมนูด้านข้าง"
              accent="sky"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className={labelCls}>ชื่อโรงพยาบาล</label>
                  <input
                    type="text"
                    value={vm.form.hospital_name}
                    onChange={(e) =>
                      vm.updateField("hospital_name", e.target.value)
                    }
                    placeholder="เช่น โรงพยาบาลยางตลาด"
                    className={inputCls}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className={labelCls}>ชื่อระบบ (App Title)</label>
                  <input
                    type="text"
                    value={vm.form.app_title}
                    onChange={(e) =>
                      vm.updateField("app_title", e.target.value)
                    }
                    placeholder="เช่น LabView HIS"
                    className={inputCls}
                  />
                </div>
              </div>
            </SettingSectionCard>

            <SettingSectionCard
              icon={SlidersHorizontal}
              title="ตารางและการรีเฟรชข้อมูล"
              subtitle="กำหนดค่าเริ่มต้นของจำนวนรายการต่อหน้าและการดึงผล Lab อัตโนมัติ"
              accent="teal"
            >
              <div className="space-y-1.5">
                <label className={labelCls}>
                  จำนวนรายการต่อหน้าเริ่มต้น (Pagination)
                </label>
                <div
                  role="radiogroup"
                  aria-label="จำนวนรายการต่อหน้าเริ่มต้น"
                  className="grid grid-cols-4 gap-2 p-1 rounded-2xl border border-sky-200/70 dark:border-slate-700 bg-sky-50/70 dark:bg-slate-800/70"
                >
                  {PAGE_SIZE_OPTIONS.map((size) => {
                    const active = vm.form.default_page_size === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() =>
                          vm.updateField("default_page_size", size)
                        }
                        className={`rounded-xl py-2 text-xs sm:text-sm font-semibold tabular-nums transition-all ${
                          active
                            ? "bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 text-white shadow-sm"
                            : "text-slate-600 dark:text-slate-300 hover:bg-white/70 dark:hover:bg-slate-700/50"
                        }`}
                      >
                        {size} รายการ
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className={labelCls}>
                  ช่วงเวลารีเฟรชหน้าผล Lab อัตโนมัติ
                </label>
                <div className="relative">
                  <RefreshCw className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-500 pointer-events-none" />
                  <select
                    value={vm.form.auto_refresh_seconds}
                    onChange={(e) =>
                      vm.updateField(
                        "auto_refresh_seconds",
                        e.target.value as typeof vm.form.auto_refresh_seconds,
                      )
                    }
                    className={`${inputCls} pl-10`}
                  >
                    {AUTO_REFRESH_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </SettingSectionCard>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-5 space-y-6">
            <SettingSectionCard
              icon={ShieldCheck}
              title="ความปลอดภัยและ พ.ร.บ."
              subtitle="นโยบายการจัดเก็บ Log และการยืนยันก่อนแก้ไขข้อมูล"
              accent="emerald"
            >
              <SettingToggleRow
                title="แสดงคำเตือน พ.ร.บ. ก่อนแก้ไขข้อมูล"
                description="บังคับให้ผู้ดูแลระบบติ๊กยินยอมตามข้อกำหนด PDPA / พ.ร.บ.คอมพิวเตอร์ ทุกครั้งก่อนเปลี่ยนสิทธิ์หรือสถานะผู้ใช้"
                checked={vm.form.pdpa_warning_enabled === "true"}
                onChange={(checked) =>
                  vm.updateField(
                    "pdpa_warning_enabled",
                    checked ? "true" : "false",
                  )
                }
              />

              <div className="rounded-2xl border border-sky-100/90 dark:border-slate-800 bg-sky-50/40 dark:bg-slate-800/35 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                    <Clock className="h-3.5 w-3.5 text-sky-500" />
                    ระยะเวลาเก็บ Audit Log (วัน)
                  </label>
                  <span className="text-[11px] font-medium text-slate-400">
                    7–365 วัน
                  </span>
                </div>
                <input
                  type="number"
                  min={7}
                  max={365}
                  value={vm.form.log_retention_days}
                  onChange={(e) =>
                    vm.updateField(
                      "log_retention_days",
                      e.target.value.replace(/\D/g, ""),
                    )
                  }
                  className={`${inputCls} font-mono tabular-nums`}
                />
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Log ที่มีอายุเกินจำนวนวันที่กำหนดจะถูกลบออกอัตโนมัติ (แนะนำ 90
                  วัน)
                </p>
              </div>
            </SettingSectionCard>

            {/* Quick Summary Preview Card */}
            <div className="glass-panel rounded-3xl p-5 border border-sky-100/80 dark:border-slate-800 space-y-3">
              <p className="text-xs font-bold uppercase tracking-wide text-teal-700 dark:text-teal-300">
                สรุปค่าปัจจุบันที่จะนำไปใช้
              </p>
              <dl className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl bg-white/75 dark:bg-slate-800/50 p-3 border border-sky-100/70 dark:border-slate-700/60">
                  <dt className="text-slate-500">ชื่อระบบ</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white mt-0.5 truncate">
                    {vm.form.app_title || "-"}
                  </dd>
                </div>
                <div className="rounded-xl bg-white/75 dark:bg-slate-800/50 p-3 border border-sky-100/70 dark:border-slate-700/60">
                  <dt className="text-slate-500">เก็บ Audit Log</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                    {vm.form.log_retention_days || "90"} วัน
                  </dd>
                </div>
                <div className="rounded-xl bg-white/75 dark:bg-slate-800/50 p-3 border border-sky-100/70 dark:border-slate-700/60">
                  <dt className="text-slate-500">แถวต่อหน้าเริ่มต้น</dt>
                  <dd className="font-semibold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                    {vm.form.default_page_size} รายการ
                  </dd>
                </div>
                <div className="rounded-xl bg-white/75 dark:bg-slate-800/50 p-3 border border-sky-100/70 dark:border-slate-700/60">
                  <dt className="text-slate-500">เตือน พ.ร.บ.</dt>
                  <dd
                    className={`font-semibold mt-0.5 ${
                      vm.form.pdpa_warning_enabled === "true"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-rose-500"
                    }`}
                  >
                    {vm.form.pdpa_warning_enabled === "true"
                      ? "เปิดใช้งาน"
                      : "ปิดใช้งาน"}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}

      {/* Floating Unsaved Changes Bar */}
      {vm.isDirty && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-xl rounded-2xl border border-sky-200/90 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl px-4 py-3 shadow-[0_16px_40px_-10px_rgba(14,165,233,0.3)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-400 animate-pulse" />
            <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 truncate">
              มีการแก้ไขที่ยังไม่ได้บันทึก
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={vm.resetToSaved}
              disabled={vm.saving}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
            >
              ยกเลิก
            </button>
            <button
              type="button"
              onClick={vm.saveSettings}
              disabled={vm.saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition active:scale-[0.98] disabled:opacity-60"
            >
              {vm.saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              บันทึกเลย
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
