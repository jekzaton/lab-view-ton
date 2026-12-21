// src/components/providers/SettingsProvider.tsx
"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { api } from "@/lib/api";

export interface PublicSystemSettings {
  hospital_name: string;
  app_title: string;
  default_page_size: number;
  log_retention_days: number;
  auto_refresh_seconds: number;
  pdpa_warning_enabled: boolean;
}

const DEFAULT_SETTINGS: PublicSystemSettings = {
  hospital_name: "โรงพยาบาลยางตลาด",
  app_title: "LabView HIS",
  default_page_size: 20,
  log_retention_days: 90,
  auto_refresh_seconds: 0,
  pdpa_warning_enabled: true,
};

interface SettingsContextValue {
  settings: PublicSystemSettings;
  refreshSettings: () => Promise<void>;
  applySettings: (raw: Partial<Record<string, string>>) => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

function parseSettings(
  raw?: Partial<Record<string, string>>,
): PublicSystemSettings {
  const pageSize = Number(raw?.default_page_size ?? 20);
  const retention = Number(raw?.log_retention_days ?? 90);
  const autoRefresh = Number(raw?.auto_refresh_seconds ?? 0);

  return {
    hospital_name: raw?.hospital_name?.trim() || DEFAULT_SETTINGS.hospital_name,
    app_title: raw?.app_title?.trim() || DEFAULT_SETTINGS.app_title,
    default_page_size: [10, 20, 50, 100].includes(pageSize) ? pageSize : 20,
    log_retention_days:
      Number.isFinite(retention) && retention >= 7 ? retention : 90,
    auto_refresh_seconds: Number.isFinite(autoRefresh) ? autoRefresh : 0,
    pdpa_warning_enabled: (raw?.pdpa_warning_enabled ?? "true") === "true",
  };
}

export function SettingsProvider({
  initialSettings,
  children,
}: {
  initialSettings?: Partial<Record<string, string>>;
  children: ReactNode;
}) {
  const [settings, setSettings] = useState<PublicSystemSettings>(() =>
    parseSettings(initialSettings),
  );

  // อัปเดตชื่อแท็บเบราว์เซอร์ทุกครั้งที่ค่าเปลี่ยน
  useEffect(() => {
    document.title = `${settings.app_title} • ${settings.hospital_name}`;
  }, [settings.app_title, settings.hospital_name]);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await api.get("/api/settings/public", {
        params: { _t: Date.now() },
      });
      setSettings(parseSettings(res.data?.data));
    } catch (err) {
      console.error("Failed to refresh public settings:", err);
    }
  }, []);

  const applySettings = useCallback((raw: Partial<Record<string, string>>) => {
    setSettings(parseSettings(raw));
  }, []);

  useEffect(() => {
    if (initialSettings) return;
    let cancelled = false;
    api
      .get("/api/settings/public", { params: { _t: Date.now() } })
      .then((res) => {
        if (!cancelled) setSettings(parseSettings(res.data?.data));
      })
      .catch((err) => {
        console.error("Failed to load public settings:", err);
      });

    return () => {
      cancelled = true;
    };
  }, [initialSettings]);

  return (
    <SettingsContext.Provider
      value={{ settings, refreshSettings, applySettings }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSystemSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    // แจ้งเตือนทันทีใน dev ถ้าลืมครอบ <SettingsProvider> ใน layout.tsx
    throw new Error(
      "useSystemSettings() ต้องถูกเรียกใช้งานภายใน <SettingsProvider>",
    );
  }
  return ctx;
}
