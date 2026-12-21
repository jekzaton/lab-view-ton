export type SystemSettingsForm = {
  hospital_name: string;
  app_title: string;
  default_page_size: "10" | "20" | "50" | "100";
  log_retention_days: string;
  auto_refresh_seconds: "0" | "30" | "60" | "120" | "300";
  pdpa_warning_enabled: "true" | "false";
};

export const DEFAULT_SYSTEM_SETTINGS: SystemSettingsForm = {
  hospital_name: "โรงพยาบาลยางตลาด",
  app_title: "LabView HIS",
  default_page_size: "20",
  log_retention_days: "90",
  auto_refresh_seconds: "0",
  pdpa_warning_enabled: "true",
};

export const PAGE_SIZE_OPTIONS = ["10", "20", "50", "100"] as const;

export const AUTO_REFRESH_OPTIONS = [
  { value: "0", label: "ปิด (รีเฟรชเอง)" },
  { value: "30", label: "ทุก 30 วินาที" },
  { value: "60", label: "ทุก 1 นาที" },
  { value: "120", label: "ทุก 2 นาที" },
  { value: "300", label: "ทุก 5 นาที" },
] as const;
