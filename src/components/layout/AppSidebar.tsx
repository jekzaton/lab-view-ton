"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Database,
  FlaskConical,
  History,
  LogOut,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { withBasePath } from "@/lib/api";
import { APP_CONTENT } from "@/lib/content";
import { useSystemSettings } from "@/components/providers/SettingsProvider";
import type { MeUser } from "@/components/layout/AppHeader";

interface NavSubItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  exact?: boolean;
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  adminOnly?: boolean;
  children?: NavSubItem[];
}

const NAV_ITEMS: NavItem[] = [
  { href: "/lab", label: "ผล Lab", icon: FlaskConical },
  { href: "/profile", label: "โปรไฟล์", icon: UserCircle },
  {
    href: "/admin/users",
    label: "จัดการผู้ใช้งาน",
    icon: Users,
    adminOnly: true,
  },
  {
    href: "/admin/logs",
    label: "Log การใช้งาน",
    icon: History,
    adminOnly: true,
  },
  {
    href: "/admin/settings",
    label: "ตั้งค่า",
    icon: Settings,
    adminOnly: true,
    children: [
      {
        href: "/admin/settings",
        label: "ตั้งค่าระบบ",
        icon: SlidersHorizontal,
        exact: true,
      },
      {
        href: "/admin/settings/database",
        label: "ตั้งค่าฐานข้อมูล",
        icon: Database,
      },
    ],
  },
];

interface AppSidebarProps {
  user: MeUser | null;
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
}

function getInitials(name?: string) {
  if (!name) return "U";
  const cleaned = name.replace(/^(นาย|นางสาว|นาง|นพ\.|พญ\.|ดร\.)/, "").trim();
  return (cleaned[0] ?? name[0] ?? "U").toUpperCase();
}

export function AppSidebar({
  user,
  collapsed,
  mobileOpen,
  onCloseMobile,
  onLogout,
}: AppSidebarProps) {
  const pathname = usePathname();
  const { settings } = useSystemSettings();
  const isAdmin = user?.role === "admin";

  const brandName = settings.app_title || APP_CONTENT.brand.name;
  const hospitalName = settings.hospital_name || "โรงพยาบาลยางตลาด";

  // ตัด basePath ออกเพื่อเทียบเส้นทางให้แม่นยำทั้งแบบมีและไม่มี /lab-view-yth
  const normalizedPath =
    pathname.replace(/^\/lab-view-yth/, "").replace(/\/+$/, "") || "/";

  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>(() => ({
    "/admin/settings": normalizedPath.startsWith("/admin/settings"),
  }));

  // กางเมนูย่อยอัตโนมัติเมื่อเปิด URL ใต้กลุ่มนั้น
  const isInSettings = normalizedPath.startsWith("/admin/settings");
  const [prevInSettings, setPrevInSettings] = useState(isInSettings);
  if (isInSettings !== prevInSettings) {
    setPrevInSettings(isInSettings);
    if (isInSettings) {
      setOpenMenus((prev) => ({ ...prev, "/admin/settings": true }));
    }
  }

  // ปิด Mobile Drawer ด้วยปุ่ม Esc
  useEffect(() => {
    if (!mobileOpen) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onCloseMobile();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const isActive = (href: string, exact = false) => {
    if (href === "/lab") {
      return normalizedPath === "/lab" || normalizedPath === "/";
    }
    if (exact) {
      return normalizedPath === href;
    }
    return normalizedPath === href || normalizedPath.startsWith(`${href}/`);
  };

  const toggleMenu = (key: string) => {
    setOpenMenus((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const renderNav = (items: NavItem[]) =>
    items.map((item) => {
      const Icon = item.icon;
      const hasChildren = Boolean(item.children?.length);

      // กรณีมีเมนูย่อย (Submenu)
      if (hasChildren && item.children) {
        const groupActive = item.children.some((child) =>
          isActive(child.href, child.exact),
        );
        const isOpen = Boolean(openMenus[item.href]);

        // โหมด Sidebar ย่อ: แสดงเป็นลิงก์ไอคอนพร้อมไฮไลต์กลุ่ม
        if (collapsed) {
          return (
            <div key={item.href} className="space-y-1">
              <Link
                href={item.href}
                onClick={onCloseMobile}
                title={item.label}
                aria-current={groupActive ? "page" : undefined}
                className={`group relative flex items-center justify-center h-11 w-11 mx-auto rounded-xl transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 ${
                  groupActive
                    ? "bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 text-white shadow-[0_8px_20px_-6px_rgba(6,182,212,0.45)] ring-1 ring-inset ring-white/25"
                    : "text-slate-600 dark:text-slate-300 hover:bg-gradient-to-r hover:from-sky-50 hover:to-emerald-50/80 dark:hover:from-slate-800/80 dark:hover:to-slate-800/50"
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] shrink-0 transition-transform duration-150 ${
                    groupActive
                      ? "text-white"
                      : "text-teal-600 dark:text-teal-400 group-hover:scale-105"
                  }`}
                />
              </Link>
            </div>
          );
        }

        // โหมด Sidebar ขยาย: แสดงปุ่มกาง/พับพร้อมรายการย่อย
        return (
          <div key={item.href} className="space-y-1">
            <button
              type="button"
              onClick={() => toggleMenu(item.href)}
              aria-expanded={isOpen}
              className={`group w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 ${
                groupActive
                  ? "bg-gradient-to-r from-sky-500/12 via-cyan-500/10 to-emerald-500/12 text-teal-800 dark:text-teal-200 ring-1 ring-inset ring-sky-200/80 dark:ring-cyan-500/25"
                  : "text-slate-600 dark:text-slate-300 hover:bg-gradient-to-r hover:from-sky-50 hover:to-emerald-50/80 dark:hover:from-slate-800/80 dark:hover:to-slate-800/50 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              <Icon
                className={`h-[18px] w-[18px] shrink-0 transition-transform duration-150 ${
                  groupActive
                    ? "text-teal-600 dark:text-teal-300"
                    : "text-teal-600 dark:text-teal-400 group-hover:scale-105"
                }`}
              />
              <span className="truncate flex-1 text-left">{item.label}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${
                  isOpen ? "rotate-180 text-teal-600 dark:text-teal-400" : ""
                }`}
              />
            </button>

            {isOpen && (
              <div className="ml-5 pl-3 border-l border-sky-200/80 dark:border-slate-700/80 space-y-1 pt-0.5">
                {item.children.map((child) => {
                  const childActive = isActive(child.href, child.exact);
                  const ChildIcon = child.icon;
                  return (
                    <Link
                      key={child.href}
                      href={child.href}
                      onClick={onCloseMobile}
                      aria-current={childActive ? "page" : undefined}
                      className={`group flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 ${
                        childActive
                          ? "bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 text-white shadow-[0_6px_16px_-6px_rgba(6,182,212,0.5)] ring-1 ring-inset ring-white/25"
                          : "text-slate-600 dark:text-slate-400 hover:bg-gradient-to-r hover:from-sky-50 hover:to-emerald-50/80 dark:hover:from-slate-800/70 dark:hover:to-slate-800/40 hover:text-slate-900 dark:hover:text-white"
                      }`}
                    >
                      <ChildIcon
                        className={`h-4 w-4 shrink-0 ${
                          childActive
                            ? "text-white"
                            : "text-teal-600/80 dark:text-teal-400/80"
                        }`}
                      />
                      <span className="truncate flex-1">{child.label}</span>
                      {childActive && (
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 shrink-0 rounded-full bg-white/90 shadow-[0_0_8px_rgba(255,255,255,0.85)]"
                        />
                      )}
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        );
      }

      // กรณีเมนูปกติ (ไม่มีเมนูย่อย)
      const active = isActive(item.href);
      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={onCloseMobile}
          title={collapsed ? item.label : undefined}
          aria-current={active ? "page" : undefined}
          className={`group relative flex items-center rounded-xl text-sm font-medium transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 ${
            collapsed
              ? "justify-center h-11 w-11 mx-auto"
              : "gap-3 px-3.5 py-2.5"
          } ${
            active
              ? "bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 text-white shadow-[0_8px_20px_-6px_rgba(6,182,212,0.45)] ring-1 ring-inset ring-white/25"
              : "text-slate-600 dark:text-slate-300 hover:bg-gradient-to-r hover:from-sky-50 hover:to-emerald-50/80 dark:hover:from-slate-800/80 dark:hover:to-slate-800/50 hover:text-slate-900 dark:hover:text-white"
          }`}
        >
          <Icon
            className={`h-[18px] w-[18px] shrink-0 transition-transform duration-150 ${
              active
                ? "text-white"
                : "text-teal-600 dark:text-teal-400 group-hover:scale-105"
            }`}
          />
          {!collapsed && (
            <>
              <span className="truncate flex-1">{item.label}</span>
              {active && (
                <span
                  aria-hidden="true"
                  className="h-1.5 w-1.5 shrink-0 rounded-full bg-white/90 shadow-[0_0_8px_rgba(255,255,255,0.85)]"
                />
              )}
            </>
          )}
        </Link>
      );
    });

  const generalItems = NAV_ITEMS.filter((i) => !i.adminOnly);
  const adminItems = NAV_ITEMS.filter((i) => i.adminOnly);

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Top Brand Header */}
      <div
        className={`h-16 shrink-0 flex items-center border-b border-sky-200/60 dark:border-slate-800/80 px-4 ${
          collapsed ? "justify-center" : "justify-between gap-2"
        }`}
      >
        <Link
          href="/lab"
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 min-w-0 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50"
        >
          <div className="h-10 w-10 shrink-0 rounded-xl bg-white dark:bg-slate-900 border border-sky-200/80 dark:border-slate-700 p-1 shadow-sm ring-1 ring-inset ring-sky-100/80 dark:ring-white/5 flex items-center justify-center">
            <Image
              src={withBasePath(APP_CONTENT.brand.logo)}
              alt={brandName}
              width={32}
              height={32}
              priority
              unoptimized
              className="h-full w-full object-contain"
            />
          </div>
          {!collapsed && (
            <div className="min-w-0 leading-tight">
              <p className="text-sm font-bold bg-gradient-to-r from-sky-700 via-cyan-700 to-emerald-700 dark:from-sky-300 dark:via-cyan-300 dark:to-emerald-300 bg-clip-text text-transparent truncate">
                {brandName}
              </p>
              <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {hospitalName}
              </p>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden h-8 w-8 shrink-0 rounded-lg flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50"
          aria-label="ปิดเมนู"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation Groups */}
      <nav
        aria-label="เมนูนำทางหลัก"
        className="flex-1 overflow-y-auto px-3 py-5 space-y-6"
      >
        <div className="space-y-1.5">
          {!collapsed && (
            <p className="px-3.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              เมนูหลัก
            </p>
          )}
          {renderNav(generalItems)}
        </div>

        {isAdmin && (
          <div className="space-y-1.5">
            {!collapsed ? (
              <div className="px-3.5 flex items-center gap-1.5">
                <ShieldCheck className="h-3 w-3 text-teal-600/80 dark:text-teal-400/80 shrink-0" />
                <p className="text-[10px] font-bold uppercase tracking-wider text-teal-600/85 dark:text-teal-400/85">
                  ผู้ดูแลระบบ (Admin)
                </p>
              </div>
            ) : (
              <div className="mx-auto my-2 h-px w-8 bg-sky-200/70 dark:bg-slate-800" />
            )}
            {renderNav(adminItems)}
          </div>
        )}
      </nav>

      {/* Bottom User Card + Logout */}
      <div className="shrink-0 p-3 border-t border-sky-200/60 dark:border-slate-800/80 bg-gradient-to-t from-sky-50/55 via-transparent to-transparent dark:from-slate-900/50">
        {collapsed ? (
          <div className="flex flex-col items-center gap-2">
            <Link
              href="/profile"
              title={user ? `${user.name} (${user.role})` : "โปรไฟล์ผู้ใช้งาน"}
              className="h-10 w-10 rounded-xl bg-gradient-to-br from-sky-500 via-cyan-500 to-emerald-500 text-white text-sm font-bold flex items-center justify-center shadow-sm ring-1 ring-inset ring-white/25 transition hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50"
            >
              {getInitials(user?.name)}
            </Link>
            <button
              type="button"
              onClick={onLogout}
              title="ออกจากระบบ"
              aria-label="ออกจากระบบ"
              className="h-10 w-10 rounded-xl border border-rose-200/80 dark:border-rose-900/60 bg-rose-50/85 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/70 flex items-center justify-center transition focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/50 active:scale-95"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="rounded-2xl border border-sky-200/70 dark:border-slate-700/70 bg-white/85 dark:bg-slate-900/75 p-2.5 shadow-sm backdrop-blur-md space-y-2.5">
            <Link
              href="/profile"
              onClick={onCloseMobile}
              className="flex items-center gap-2.5 min-w-0 rounded-xl p-1 -m-1 hover:bg-sky-50/70 dark:hover:bg-slate-800/60 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50"
            >
              <div className="h-9 w-9 shrink-0 rounded-xl bg-gradient-to-br from-sky-500 via-cyan-500 to-emerald-500 text-white text-sm font-bold flex items-center justify-center shadow-sm ring-1 ring-inset ring-white/25 select-none">
                {getInitials(user?.name)}
              </div>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                  {user?.name ?? "กำลังโหลด..."}
                </p>
                <div className="mt-0.5 flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.65)]" />
                  <span className="text-[10px] font-bold uppercase tracking-wide text-teal-700 dark:text-teal-400">
                    {user?.role ?? "-"}
                  </span>
                </div>
              </div>
            </Link>

            <button
              type="button"
              onClick={onLogout}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200/80 dark:border-rose-900/60 bg-gradient-to-r from-rose-50 to-orange-50/60 dark:from-rose-950/40 dark:to-rose-950/20 hover:from-rose-100 hover:to-rose-50 dark:hover:from-rose-950/70 px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400/50 active:scale-[0.98]"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span>ออกจากระบบ</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 h-dvh sticky top-0 border-r border-sky-200/60 dark:border-slate-800/80 bg-white/75 dark:bg-slate-950/75 backdrop-blur-xl transition-all duration-200 ease-out ${
          collapsed ? "w-[76px]" : "w-64"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="เมนูนำทาง"
        >
          <div
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative w-64 max-w-[82vw] h-full border-r border-sky-200/60 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 backdrop-blur-xl shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
