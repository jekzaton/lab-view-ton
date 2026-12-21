export interface AuditLogRow {
  id: number;
  userId: number | null;
  userName: string | null;
  userRole: string | null;
  action: string;
  target: string | null;
  detail: string | null;
  ipAddress: string | null;
  createdAt: string;
}

export interface LogStats {
  total: number;
  today: number;
  logins: number;
  alerts: number;
}

export const ACTION_OPTIONS = [
  { value: "ALL", label: "ทุกกิจกรรม" },
  { value: "LOGIN", label: "LOGIN (เข้าสู่ระบบ)" },
  { value: "LOGOUT", label: "LOGOUT (ออกจากระบบ)" },
  { value: "LOGIN_FAILED", label: "LOGIN_FAILED (เข้าสู่ระบบไม่สำเร็จ)" },
  { value: "VIEW_LAB", label: "VIEW_LAB (ดูผล Lab)" },
  { value: "CREATE_USER", label: "CREATE_USER (เพิ่มผู้ใช้)" },
  { value: "UPDATE_USER", label: "UPDATE_USER (แก้ไขผู้ใช้)" },
  { value: "DELETE_USER", label: "DELETE_USER (ลบผู้ใช้)" },
  { value: "RESYNC_HIS", label: "RESYNC_HIS (นำเข้าจาก HIS)" },
  { value: "RESYNC_HIS_FAILED", label: "RESYNC_HIS_FAILED (Resync ไม่สำเร็จ)" },
  { value: "UPDATE_SETTING", label: "UPDATE_SETTING (ตั้งค่าระบบ)" },
  { value: "CHANGE_PASSWORD", label: "CHANGE_PASSWORD (เปลี่ยนรหัสผ่าน)" },
] as const;

export function getActionStyle(action: string): {
  badge: string;
  dot: string;
} {
  if (action.includes("FAIL")) {
    return {
      badge:
        "bg-rose-500/12 text-rose-700 dark:text-rose-300 ring-rose-200/80 dark:ring-rose-500/25",
      dot: "bg-rose-500",
    };
  }
  if (action.startsWith("DELETE")) {
    return {
      badge:
        "bg-orange-500/12 text-orange-700 dark:text-orange-300 ring-orange-200/80 dark:ring-orange-500/25",
      dot: "bg-orange-500",
    };
  }
  if (action === "LOGIN" || action.startsWith("CREATE")) {
    return {
      badge:
        "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 ring-emerald-200/80 dark:ring-emerald-500/25",
      dot: "bg-emerald-500",
    };
  }
  if (action.startsWith("RESYNC") || action.startsWith("UPDATE")) {
    return {
      badge:
        "bg-amber-500/12 text-amber-700 dark:text-amber-300 ring-amber-200/80 dark:ring-amber-500/25",
      dot: "bg-amber-500",
    };
  }
  if (action === "LOGOUT") {
    return {
      badge:
        "bg-slate-500/10 text-slate-700 dark:text-slate-300 ring-slate-200/80 dark:ring-slate-600/40",
      dot: "bg-slate-400",
    };
  }
  return {
    badge:
      "bg-sky-500/12 text-sky-700 dark:text-sky-300 ring-sky-200/80 dark:ring-sky-500/25",
    dot: "bg-sky-500",
  };
}
