"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  History,
  LogOut,
  Settings,
  ShieldCheck,
  UserCircle,
  Users,
} from "lucide-react";
import type { MeUser } from "@/components/layout/AppHeader";

interface TopbarUserMenuProps {
  user: MeUser | null;
  onLogout: () => void;
}

function getInitials(name?: string) {
  if (!name) return "U";
  const cleaned = name.replace(/^(นาย|นางสาว|นาง|นพ\.|พญ\.|ดร\.)/, "").trim();
  return (cleaned[0] ?? name[0] ?? "U").toUpperCase();
}

export function TopbarUserMenu({ user, onLogout }: TopbarUserMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  if (!user) return null;

  const isAdmin = user.role === "admin";

  return (
    <div ref={menuRef} className="relative">
      {/* Trigger Pill */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="group inline-flex items-center gap-2.5 rounded-2xl border border-sky-200/80 dark:border-slate-700/80 bg-white/80 dark:bg-slate-900/80 hover:bg-gradient-to-r hover:from-sky-50/90 hover:to-emerald-50/90 dark:hover:from-slate-800 dark:hover:to-slate-800 pl-1.5 pr-3 py-1.5 shadow-sm transition-all active:scale-[0.98]"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        {/* Avatar + Online Dot */}
        <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 via-cyan-500 to-emerald-500 text-white text-xs font-bold shadow-sm">
          {getInitials(user.name)}
          <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-white dark:ring-slate-900" />
        </span>

        {/* Name + Role */}
        <span className="hidden sm:flex flex-col text-left leading-tight min-w-0">
          <span className="text-xs font-semibold text-slate-900 dark:text-white truncate max-w-[140px]">
            {user.name}
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide text-teal-700 dark:text-teal-400">
            <ShieldCheck className="h-3 w-3" />
            {user.role}
          </span>
        </span>

        <ChevronDown
          className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
            open ? "rotate-180 text-teal-600 dark:text-teal-400" : ""
          }`}
        />
      </button>

      {/* Dropdown Panel */}
      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 rounded-2xl border border-sky-200/70 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl shadow-[0_16px_40px_-12px_rgba(14,165,233,0.22)] p-2 z-50"
        >
          {/* Header Info */}
          <div className="px-3 py-2.5 mb-1 rounded-xl bg-gradient-to-r from-sky-50/90 to-emerald-50/90 dark:from-slate-800/80 dark:to-slate-800/40">
            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
              {user.name}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
              รหัส: {user.code}
            </p>
          </div>

          {/* Menu Links */}
          <div className="space-y-0.5">
            <Link
              href="/profile"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-slate-800 transition"
            >
              <UserCircle className="h-4 w-4 text-sky-500" />
              โปรไฟล์ส่วนตัว
            </Link>

            {isAdmin && (
              <>
                <Link
                  href="/admin/users"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-slate-800 transition"
                >
                  <Users className="h-4 w-4 text-cyan-500" />
                  จัดการผู้ใช้งาน
                </Link>
                <Link
                  href="/admin/logs"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-slate-800 transition"
                >
                  <History className="h-4 w-4 text-teal-500" />
                  Log การใช้งาน (90 วัน)
                </Link>
                <Link
                  href="/admin/settings"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-sky-50 dark:hover:bg-slate-800 transition"
                >
                  <Settings className="h-4 w-4 text-emerald-500" />
                  ตั้งค่าระบบ
                </Link>
              </>
            )}
          </div>

          {/* Logout */}
          <div className="mt-1.5 pt-1.5 border-t border-sky-100 dark:border-slate-800">
            <button
              onClick={() => {
                setOpen(false);
                onLogout();
              }}
              className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
            >
              <LogOut className="h-4 w-4" />
              ออกจากระบบ
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
