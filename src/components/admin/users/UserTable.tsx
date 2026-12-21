"use client";
import { Pencil, Shield, Trash2, UserCheck, Users } from "lucide-react";
import { maskFormattedCid } from "@/lib/cid";
import { Pagination } from "@/components/ui/Pagination";
import type { UserRow } from "@/components/admin/users/types";

interface UserTableProps {
  users: UserRow[];
  loading: boolean;
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onToggleRole: (user: UserRow) => void;
  onToggleActive: (user: UserRow) => void;
  onEdit: (user: UserRow) => void;
  onDelete: (user: UserRow) => void;
}

export function UserTable({
  users,
  loading,
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onToggleRole,
  onToggleActive,
  onEdit,
  onDelete,
}: UserTableProps) {
  return (
    <div className="glass-panel rounded-2xl overflow-hidden shadow-sm border border-sky-100/80 dark:border-slate-800/80">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gradient-to-r from-sky-50/90 via-cyan-50/70 to-emerald-50/90 dark:from-slate-800/85 dark:to-slate-800/55 text-[11px] font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300 border-b border-sky-100/80 dark:border-slate-700/70">
            <tr>
              <th className="w-14 px-4 py-3.5 text-center">#</th>
              <th className="px-4 py-3.5 whitespace-nowrap">Code</th>
              <th className="px-4 py-3.5 whitespace-nowrap">ชื่อ-นามสกุล</th>
              <th className="px-4 py-3.5 whitespace-nowrap">License No.</th>
              <th className="px-4 py-3.5 whitespace-nowrap">CID</th>
              <th className="px-4 py-3.5 whitespace-nowrap">Role</th>
              <th className="px-4 py-3.5 whitespace-nowrap">สถานะ</th>
              <th className="px-4 py-3.5 text-right whitespace-nowrap">
                จัดการ
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-sky-100/75 dark:divide-slate-800/80">
            {users.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-14 text-center text-slate-500"
                >
                  <div className="inline-flex flex-col items-center gap-2">
                    <Users className="h-7 w-7 text-slate-300 dark:text-slate-600" />
                    <span className="text-sm font-medium">
                      {loading
                        ? "กำลังโหลดข้อมูล..."
                        : "ไม่พบข้อมูลผู้ใช้งานตามเงื่อนไข"}
                    </span>
                  </div>
                </td>
              </tr>
            ) : (
              users.map((u, idx) => {
                const rowNumber = (page - 1) * pageSize + idx + 1;

                return (
                  <tr
                    key={u.id}
                    className="group hover:bg-gradient-to-r hover:from-sky-50/60 hover:via-white/60 hover:to-emerald-50/50 dark:hover:from-slate-800/50 dark:hover:to-slate-800/30 transition-colors"
                  >
                    {/* ลำดับที่ # */}
                    <td className="px-4 py-3.5 text-center">
                      <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-sky-500/10 dark:bg-sky-400/10 px-1.5 font-mono text-xs font-semibold text-sky-700 dark:text-sky-300 tabular-nums ring-1 ring-inset ring-sky-200/70 dark:ring-sky-500/20 group-hover:bg-gradient-to-br group-hover:from-sky-500/20 group-hover:to-emerald-500/20 transition">
                        {rowNumber}
                      </span>
                    </td>

                    {/* Code */}
                    <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                      {u.code || (
                        <span className="text-slate-400 font-normal">-</span>
                      )}
                    </td>

                    {/* ชื่อ-นามสกุล + Avatar ย่อชื่อ */}
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 dark:text-white truncate">
                            {u.pname}
                            {u.fname} {u.lname}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate">
                            {u.username ? `@${u.username}` : "Provider ID"}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* License No. */}
                    <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {u.licenseno || <span className="text-slate-400">-</span>}
                    </td>

                    {/* CID */}
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {maskFormattedCid(u.cid)}
                    </td>

                    {/* Role */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onToggleRole(u)}
                        title="คลิกเพื่อสลับ Role"
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset transition active:scale-[0.97] ${
                          u.role === "admin"
                            ? "bg-sky-500/12 text-sky-700 dark:text-sky-300 ring-sky-200/80 dark:ring-sky-500/25 hover:bg-sky-500/20"
                            : "bg-slate-500/10 text-slate-700 dark:text-slate-300 ring-slate-200/80 dark:ring-slate-600/40 hover:bg-slate-500/20"
                        }`}
                      >
                        {u.role === "admin" ? (
                          <Shield className="h-3 w-3" />
                        ) : (
                          <UserCheck className="h-3 w-3" />
                        )}
                        {u.role}
                      </button>
                    </td>

                    {/* สถานะ */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onToggleActive(u)}
                        title="คลิกเพื่อสลับสถานะ"
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset transition active:scale-[0.97] ${
                          u.active === "Y"
                            ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 ring-emerald-200/80 dark:ring-emerald-500/25 hover:bg-emerald-500/20"
                            : "bg-rose-500/12 text-rose-700 dark:text-rose-300 ring-rose-200/80 dark:ring-rose-500/25 hover:bg-rose-500/20"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            u.active === "Y" ? "bg-emerald-500" : "bg-rose-500"
                          }`}
                        />
                        {u.active === "Y" ? "Active" : "Inactive"}
                      </button>
                    </td>

                    {/* จัดการ */}
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onEdit(u)}
                          title="แก้ไขผู้ใช้งาน"
                          aria-label="แก้ไขผู้ใช้งาน"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-sky-200/80 dark:border-slate-700 bg-white/85 dark:bg-slate-800/80 text-sky-600 dark:text-sky-300 hover:bg-sky-50 dark:hover:bg-sky-950/50 transition active:scale-[0.96]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(u)}
                          title="ลบผู้ใช้งาน"
                          aria-label="ลบผู้ใช้งาน"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200/80 dark:border-rose-900/60 bg-rose-50/80 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950/70 transition active:scale-[0.96]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <Pagination
        page={page}
        pageSize={pageSize}
        total={total}
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
    </div>
  );
}
