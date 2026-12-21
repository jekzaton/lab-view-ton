"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { Menu, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { toast } from "react-toastify";
import { api } from "@/lib/api";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { AppFooter } from "@/components/layout/AppFooter";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { TopbarUserMenu } from "@/components/layout/TopbarUserMenu";
import { useSystemSettings } from "@/components/providers/SettingsProvider";
import type { MeUser } from "@/components/layout/AppHeader";

const SIDEBAR_STORAGE_KEY = "labview_sidebar_collapsed";
const SIDEBAR_EVENT = "labview-sidebar-change";

function subscribeSidebar(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(SIDEBAR_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SIDEBAR_EVENT, callback);
  };
}

function getSidebarSnapshot(): boolean {
  try {
    return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function getSidebarServerSnapshot(): boolean {
  return false;
}

export function AppShell({
  initialUser,
  children,
}: {
  initialUser?: MeUser | null;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { settings } = useSystemSettings();
  const [user, setUser] = useState<MeUser | null>(initialUser ?? null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const collapsed = useSyncExternalStore(
    subscribeSidebar,
    getSidebarSnapshot,
    getSidebarServerSnapshot,
  );

  useEffect(() => {
    if (initialUser) return;
    let cancelled = false;
    api
      .get("/api/auth/me")
      .then((res) => {
        if (!cancelled) setUser(res.data?.user ?? null);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      });
    return () => {
      cancelled = true;
    };
  }, [initialUser]);

  function toggleCollapse() {
    const next = !collapsed;
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      window.dispatchEvent(new Event(SIDEBAR_EVENT));
    } catch {
      // ignore storage error
    }
  }

  async function handleLogout() {
    try {
      await api.post("/api/auth/logout");
      toast.info("ออกจากระบบเรียบร้อย", { toastId: "logout-success" });
      router.push("/login");
      router.refresh();
    } catch {
      toast.error("ออกจากระบบไม่สำเร็จ", { toastId: "logout-error" });
    }
  }

  return (
    <div className="relative min-h-dvh flex bg-slate-50/60 dark:bg-slate-950 overflow-x-clip">
      {/* Ambient Background Glow (Sky-to-Mint) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,rgba(14,165,233,0.09),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(16,185,129,0.08),transparent_50%)] dark:bg-[radial-gradient(ellipse_at_top_left,rgba(14,165,233,0.08),transparent_50%),radial-gradient(ellipse_at_bottom_right,rgba(16,185,129,0.06),transparent_50%)]"
      />

      {/* Skip Link for Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-teal-700 focus:shadow-lg focus:ring-2 focus:ring-sky-400"
      >
        ข้ามไปยังเนื้อหาหลัก
      </a>

      <AppSidebar
        user={user}
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onLogout={handleLogout}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Glassmorphic Topbar */}
        <header className="sticky top-0 z-30 h-16 shrink-0 border-b border-sky-200/60 dark:border-slate-800/80 bg-white/75 dark:bg-slate-950/75 backdrop-blur-xl px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 shadow-[0_1px_12px_-4px_rgba(14,165,233,0.1)]">
          <div className="flex items-center gap-3 min-w-0">
            {/* Mobile Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden h-9 w-9 shrink-0 rounded-xl border border-sky-200/80 dark:border-slate-700 bg-white/85 dark:bg-slate-900 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-sky-50 dark:hover:bg-slate-800 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 active:scale-95"
              aria-label="เปิดเมนู"
            >
              <Menu className="h-4 w-4" />
            </button>

            {/* Desktop Sidebar Collapse Toggle */}
            <button
              type="button"
              onClick={toggleCollapse}
              title={collapsed ? "ขยายเมนู" : "ย่อเมนู"}
              aria-label={collapsed ? "ขยายเมนู" : "ย่อเมนู"}
              className="hidden lg:inline-flex h-9 w-9 shrink-0 rounded-xl border border-sky-200/80 dark:border-slate-700 bg-white/85 dark:bg-slate-900/85 items-center justify-center text-teal-600 dark:text-teal-400 hover:bg-gradient-to-r hover:from-sky-50 hover:to-emerald-50 dark:hover:from-slate-800 dark:hover:to-slate-800 hover:border-sky-300 dark:hover:border-slate-600 shadow-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 active:scale-95"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-[18px] w-[18px]" />
              ) : (
                <PanelLeftClose className="h-[18px] w-[18px]" />
              )}
            </button>

            <div className="h-5 w-px bg-sky-200/70 dark:bg-slate-800 hidden sm:block shrink-0" />

            {/* Dynamic App Title & Hospital Context */}
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="hidden md:inline-flex shrink-0 items-center rounded-lg bg-gradient-to-r from-sky-500/10 to-emerald-500/10 border border-sky-200/60 dark:border-sky-800/50 px-2 py-0.5 text-[11px] font-bold text-teal-700 dark:text-teal-300">
                {settings.app_title}
              </span>
              <span className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 truncate">
                ระบบดูผลห้องปฏิบัติการ • {settings.hospital_name}
              </span>
            </div>
          </div>

          {/* Right Action Rail */}
          <div className="flex items-center gap-2.5 shrink-0">
            <ThemeToggle />
            <div className="h-6 w-px bg-sky-200/70 dark:bg-slate-800 hidden sm:block" />
            <TopbarUserMenu user={user} onLogout={handleLogout} />
          </div>
        </header>

        {/* Main Content Workspace */}
        <main
          id="main-content"
          className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-7 min-w-0"
        >
          {children}
        </main>

        <AppFooter />
      </div>
    </div>
  );
}
