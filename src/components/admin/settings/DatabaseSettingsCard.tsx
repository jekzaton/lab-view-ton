"use client";
import { Database, Loader2, ShieldCheck } from "lucide-react";
import { DbConnectionForm } from "@/components/admin/settings/DbConnectionForm";
import { useDatabaseSettings } from "@/components/admin/settings/useDatabaseSettings";

export function DatabaseSettingsCard() {
  const vm = useDatabaseSettings();

  return (
    <section className="glass-panel rounded-3xl overflow-hidden border border-sky-100/80 dark:border-slate-800/80 shadow-sm">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 sm:px-6 py-4 border-b border-sky-100/80 dark:border-slate-800 bg-gradient-to-r from-sky-50/80 via-white/70 to-emerald-50/70 dark:from-slate-800/55 dark:to-slate-900/35">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500/15 to-emerald-500/15 text-teal-600 dark:text-teal-300 ring-1 ring-inset ring-white/60 dark:ring-white/10">
            <Database className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
              การเชื่อมต่อฐานข้อมูล (HIS &amp; Web Database)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              จัดการค่าการเชื่อมต่อและทดสอบสถานะฐานข้อมูลทั้งสองฝั่ง
              บันทึกลงตาราง system_settings
            </p>
          </div>
        </div>

        <span className="shrink-0 self-start sm:self-center inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-800/50 px-3 py-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" />
          รหัสผ่านเข้ารหัส AES-256-GCM
        </span>
      </div>

      {/* Body */}
      <div className="p-5 sm:p-6">
        {vm.loading ? (
          <div className="py-12 flex flex-col items-center justify-center text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin text-teal-500 mb-2" />
            <span className="text-xs font-medium">
              กำลังโหลดการตั้งค่าฐานข้อมูล...
            </span>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-stretch">
            <DbConnectionForm
              target="his"
              title="ฐานข้อมูล HIS (HOSxP)"
              subtitle="ใช้ดึงรายการสั่งตรวจและผลห้องปฏิบัติการแบบ Read-Only"
              badgeText="Read-Only"
              config={vm.his}
              saving={vm.savingTarget === "his"}
              testing={vm.testingTarget === "his"}
              testResult={vm.testResults.his}
              note="แนะนำใช้บัญชี MySQL ที่มีสิทธิ์ SELECT เฉพาะตาราง Lab/Patient เพื่อความปลอดภัยตามมาตรฐาน PDPA"
              onChange={(key, val) => vm.updateField("his", key, val)}
              onTest={() => void vm.testConnection("his")}
              onSave={() => void vm.saveConnection("his")}
            />

            <DbConnectionForm
              target="web"
              title="ฐานข้อมูล Web (Application)"
              subtitle="ใช้เก็บข้อมูลผู้ใช้งาน, Audit Log และ System Settings"
              badgeText="Primary"
              config={vm.web}
              saving={vm.savingTarget === "web"}
              testing={vm.testingTarget === "web"}
              testResult={vm.testResults.web}
              note="หมายเหตุ: ระบบใช้ DATABASE_URL ในไฟล์ .env เพื่อเริ่มต้นเชื่อมต่อตอนเปิดเซิร์ฟเวอร์ ค่านี้ใช้เป็นข้อมูลกลางและตรวจสอบสถานะการเชื่อมต่อ"
              onChange={(key, val) => vm.updateField("web", key, val)}
              onTest={() => void vm.testConnection("web")}
              onSave={() => void vm.saveConnection("web")}
            />
          </div>
        )}
      </div>
    </section>
  );
}
