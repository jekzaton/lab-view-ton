"use client";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { Save } from "lucide-react";
import { api } from "@/lib/api";
import { AppShell } from "@/components/layout/AppShell";
import { PageHero } from "@/components/layout/PageHero";
import { LawWarningModal } from "@/components/LawWarningModal";

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({
    hospital_name: "โรงพยาบาลยางตลาด",
    app_title: "LabView HIS",
    default_page_size: "20",
    log_retention_days: "90",
    auto_refresh_seconds: "0",
    pdpa_warning_enabled: "true",
  });
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get("/api/admin/settings").then((res) => {
      if (res.data?.data) setSettings(res.data.data);
    });
  }, []);

  async function handleSave() {
    setSaving(true);
    try {
      await api.put("/api/admin/settings", settings);
      toast.success("บันทึกการตั้งค่าระบบเรียบร้อย");
      setConfirmOpen(false);
    } catch {
      toast.error("บันทึกการตั้งค่าไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  }

  const inputCls =
    "mt-1 w-full rounded-xl border border-sky-200/80 dark:border-slate-700 bg-white/80 dark:bg-slate-800/60 px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-sky-400/40";

  return (
    <AppShell>
      <div className="space-y-6">
        <PageHero
          badge="Admin Only • System Configuration"
          title="ตั้งค่าระบบ"
          subtitle="กำหนดชื่อหน่วยงาน ค่าเริ่มต้นการแสดงผลตาราง และนโยบายการจัดเก็บ Log (90 วัน)"
          action={
            <button
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-600 hover:to-emerald-600 text-white px-5 py-2.5 text-sm font-medium shadow-md shadow-cyan-500/20 transition"
            >
              <Save className="h-4 w-4" />
              บันทึกการตั้งค่า
            </button>
          }
        />

        <div className="glass-panel rounded-3xl p-6 grid sm:grid-cols-2 gap-5">
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
              ชื่อโรงพยาบาล
            </label>
            <input
              value={settings.hospital_name ?? ""}
              onChange={(e) =>
                setSettings((s) => ({ ...s, hospital_name: e.target.value }))
              }
              className={inputCls}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
              ชื่อระบบ
            </label>
            <input
              value={settings.app_title ?? ""}
              onChange={(e) =>
                setSettings((s) => ({ ...s, app_title: e.target.value }))
              }
              className={inputCls}
            />
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
              จำนวนรายการต่อหน้าเริ่มต้น
            </label>
            <select
              value={settings.default_page_size ?? "20"}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  default_page_size: e.target.value,
                }))
              }
              className={inputCls}
            >
              {[10, 20, 50, 100].map((n) => (
                <option key={n} value={String(n)}>
                  {n} รายการ
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
              ระยะเวลาเก็บ Log การใช้งาน (วัน)
            </label>
            <input
              type="number"
              min={30}
              max={365}
              value={settings.log_retention_days ?? "90"}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  log_retention_days: e.target.value,
                }))
              }
              className={inputCls}
            />
          </div>
        </div>

        <LawWarningModal
          open={confirmOpen}
          actionDetail="แก้ไขค่าการตั้งค่าระบบ LabView HIS"
          loading={saving}
          onCancel={() => setConfirmOpen(false)}
          onConfirm={handleSave}
        />
      </div>
    </AppShell>
  );
}
