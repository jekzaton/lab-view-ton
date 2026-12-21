"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { api } from "@/lib/api";
import {
  AUTO_REFRESH_OPTIONS,
  DEFAULT_SYSTEM_SETTINGS,
  PAGE_SIZE_OPTIONS,
  type SystemSettingsForm,
} from "@/components/admin/settings/types";
import { useSystemSettings } from "@/components/providers/SettingsProvider";

const VALID_PAGE_SIZES = new Set<string>(PAGE_SIZE_OPTIONS);
const VALID_REFRESH_INTERVALS = new Set<string>(
  AUTO_REFRESH_OPTIONS.map((o) => o.value),
);

function getErrorMessage(err: unknown, fallback: string): string {
  return (
    (err as { response?: { data?: { error?: string } } })?.response?.data
      ?.error ?? fallback
  );
}

function normalizeSettings(
  raw?: Partial<Record<string, string>>,
): SystemSettingsForm {
  const pageSize = String(
    raw?.default_page_size ?? DEFAULT_SYSTEM_SETTINGS.default_page_size,
  );
  const refresh = String(
    raw?.auto_refresh_seconds ?? DEFAULT_SYSTEM_SETTINGS.auto_refresh_seconds,
  );
  const pdpa = raw?.pdpa_warning_enabled;

  return {
    hospital_name:
      raw?.hospital_name?.trim() || DEFAULT_SYSTEM_SETTINGS.hospital_name,
    app_title: raw?.app_title?.trim() || DEFAULT_SYSTEM_SETTINGS.app_title,
    default_page_size: VALID_PAGE_SIZES.has(pageSize)
      ? (pageSize as SystemSettingsForm["default_page_size"])
      : DEFAULT_SYSTEM_SETTINGS.default_page_size,
    log_retention_days:
      raw?.log_retention_days?.replace(/\D/g, "") ||
      DEFAULT_SYSTEM_SETTINGS.log_retention_days,
    auto_refresh_seconds: VALID_REFRESH_INTERVALS.has(refresh)
      ? (refresh as SystemSettingsForm["auto_refresh_seconds"])
      : DEFAULT_SYSTEM_SETTINGS.auto_refresh_seconds,
    pdpa_warning_enabled:
      pdpa === "false"
        ? "false"
        : pdpa === "true"
          ? "true"
          : DEFAULT_SYSTEM_SETTINGS.pdpa_warning_enabled,
  };
}

/** แปลง interface เป็น plain record เพื่อให้เข้ากับ applySettings() แบบ type-safe */
function toSettingsRecord(form: SystemSettingsForm): Record<string, string> {
  return {
    hospital_name: form.hospital_name,
    app_title: form.app_title,
    default_page_size: form.default_page_size,
    log_retention_days: form.log_retention_days,
    auto_refresh_seconds: form.auto_refresh_seconds,
    pdpa_warning_enabled: form.pdpa_warning_enabled,
  };
}

function validateSettings(form: SystemSettingsForm): string | null {
  if (!form.hospital_name.trim()) return "กรุณาระบุชื่อโรงพยาบาล";
  if (!form.app_title.trim()) return "กรุณาระบุชื่อระบบ (App Title)";

  const days = Number(form.log_retention_days);
  if (!Number.isInteger(days) || days < 7 || days > 365) {
    return "ระยะเวลาเก็บ Audit Log ต้องอยู่ระหว่าง 7 ถึง 365 วัน";
  }
  return null;
}

export function useAdminSettings() {
  const [form, setForm] = useState<SystemSettingsForm>(DEFAULT_SYSTEM_SETTINGS);
  const [savedSnapshot, setSavedSnapshot] = useState<SystemSettingsForm>(
    DEFAULT_SYSTEM_SETTINGS,
  );
  const [lastUpdatedAt, setLastUpdatedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const { applySettings } = useSystemSettings();

  const loadSettings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/admin/settings");
      const next = normalizeSettings(res.data?.data);
      setForm(next);
      setSavedSnapshot(next);
      setLastUpdatedAt(res.data?.lastUpdatedAt ?? null);
    } catch {
      toast.error("โหลดการตั้งค่าระบบไม่สำเร็จ", {
        toastId: "settings-load-error",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/admin/settings")
      .then((res) => {
        if (cancelled) return;
        const next = normalizeSettings(res.data?.data);
        setForm(next);
        setSavedSnapshot(next);
        setLastUpdatedAt(res.data?.lastUpdatedAt ?? null);
      })
      .catch(() => {
        if (!cancelled) {
          toast.error("โหลดการตั้งค่าระบบไม่สำเร็จ", {
            toastId: "settings-load-error",
          });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const isDirty = useMemo(
    () =>
      form.hospital_name !== savedSnapshot.hospital_name ||
      form.app_title !== savedSnapshot.app_title ||
      form.default_page_size !== savedSnapshot.default_page_size ||
      form.log_retention_days !== savedSnapshot.log_retention_days ||
      form.auto_refresh_seconds !== savedSnapshot.auto_refresh_seconds ||
      form.pdpa_warning_enabled !== savedSnapshot.pdpa_warning_enabled,
    [form, savedSnapshot],
  );

  const updateField = useCallback(
    <K extends keyof SystemSettingsForm>(
      key: K,
      value: SystemSettingsForm[K],
    ) => {
      setForm((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const resetToSaved = useCallback(() => {
    setForm(savedSnapshot);
  }, [savedSnapshot]);

  const resetToDefaults = useCallback(() => {
    setForm(DEFAULT_SYSTEM_SETTINGS);
    toast.info("คืนค่าเริ่มต้นในฟอร์มแล้ว กดบันทึกเพื่อนำไปใช้จริง", {
      toastId: "settings-reset-default",
    });
  }, []);

  const saveSettings = useCallback(async () => {
    const payload = normalizeSettings(form);
    const validationError = validateSettings(payload);
    if (validationError) {
      toast.warning(validationError, { toastId: "settings-validation-error" });
      return;
    }

    setSaving(true);
    try {
      const res = await api.put("/api/admin/settings", payload);
      const next = normalizeSettings(res.data?.data ?? payload);

      setForm(next);
      setSavedSnapshot(next);
      setLastUpdatedAt(res.data?.lastUpdatedAt ?? new Date().toISOString());
      applySettings(toSettingsRecord(next));

      toast.success("บันทึกการตั้งค่าระบบเรียบร้อย", {
        toastId: "settings-save-success",
      });
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "บันทึกการตั้งค่าระบบไม่สำเร็จ"), {
        toastId: "settings-save-error",
      });
    } finally {
      setSaving(false);
    }
  }, [form, applySettings]);

  return {
    form,
    loading,
    saving,
    isDirty,
    lastUpdatedAt,
    updateField,
    loadSettings,
    resetToSaved,
    resetToDefaults,
    saveSettings,
  };
}
