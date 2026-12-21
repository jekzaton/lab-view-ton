"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FlaskConical, LogOut, Users } from "lucide-react";
import { APP_CONTENT } from "@/lib/content";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import Image from "next/image";
import { withBasePath } from "@/lib/api";

export interface MeUser {
  id: number;
  code: string;
  name: string;
  role: "admin" | "user";
}

export function AppHeader({
  user,
  onLogout,
}: {
  user: MeUser | null;
  onLogout: () => void;
}) {
  const pathname = usePathname();
  const isLabActive = pathname === "/" || pathname === "/lab-view-yth";
  const isAdminActive = pathname.includes("/admin");

  return (
    <header className="sticky top-0 z-30 border-b border-sky-200/60 dark:border-slate-800/80 bg-gradient-to-r from-sky-100/85 via-white/85 to-emerald-100/85 dark:from-sky-950/85 dark:via-slate-950/85 dark:to-emerald-950/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="h-10 w-10 rounded-xl bg-white/90 dark:bg-slate-900/90 border border-sky-200/70 dark:border-slate-700 p-1 flex items-center justify-center shadow-sm">
              <Image
                src={withBasePath(APP_CONTENT.brand.logo)}
                alt={APP_CONTENT.brand.name}
                width={36}
                height={36}
                priority
                unoptimized
                className="h-full w-full object-contain"
              />
            </div>
            <span className="hidden sm:inline bg-gradient-to-r from-sky-700 to-emerald-700 dark:from-sky-300 dark:to-emerald-300 bg-clip-text text-transparent font-bold tracking-tight">
              {APP_CONTENT.brand.name}
            </span>
          </Link>

          <nav className="flex items-center gap-1">
            <Link
              href="/"
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium transition ${
                isLabActive
                  ? "bg-gradient-to-r from-sky-500/15 to-emerald-500/15 text-sky-800 dark:text-sky-200"
                  : "text-slate-600 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-slate-800"
              }`}
            >
              <FlaskConical className="h-4 w-4" />
              ผล Lab
            </Link>
            {user?.role === "admin" && (
              <Link
                href="/admin/users"
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-medium transition ${
                  isAdminActive
                    ? "bg-gradient-to-r from-sky-500/15 to-emerald-500/15 text-sky-800 dark:text-sky-200"
                    : "text-slate-600 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-slate-800"
                }`}
              >
                <Users className="h-4 w-4" />
                จัดการผู้ใช้
              </Link>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {user && (
            <div className="hidden md:flex flex-col text-right mr-1">
              <span className="text-xs font-medium truncate max-w-[180px]">
                {user.name}
              </span>
              <span className="text-[11px] uppercase font-semibold text-emerald-700 dark:text-emerald-400">
                {user.role}
              </span>
            </div>
          )}
          <ThemeToggle />
          <button
            onClick={onLogout}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-sky-200/80 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 px-3 text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">ออก</span>
          </button>
        </div>
      </div>
    </header>
  );
}
