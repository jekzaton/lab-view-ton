"use client";
import { RefreshCw, Sparkles, UserPlus } from "lucide-react";
import { PageHero } from "@/components/layout/PageHero";
import { LawWarningModal } from "@/components/LawWarningModal";
import { UserStatsGrid } from "@/components/admin/users/UserStatsGrid";
import { UserFilterBar } from "@/components/admin/users/UserFilterBar";
import { UserTable } from "@/components/admin/users/UserTable";
import { UserFormModal } from "@/components/admin/users/UserFormModal";
import { ResyncHisModal } from "@/components/admin/users/ResyncHisModal";
import { useAdminUsers } from "@/components/admin/users/useAdminUsers";
import { ConfirmDeleteModal } from "@/components/ui/ConfirmDeleteModal";

export default function AdminUsersPage() {
  const vm = useAdminUsers();

  return (
    <div className="space-y-6">
      <PageHero
        badge="Admin Only • User & Role Management"
        title="จัดการผู้ใช้งาน (Users)"
        subtitle="เพิ่ม แก้ไข ลบ และ Resync ข้อมูลบุคลากรจากตาราง doctor ใน HIS โดยอ้างอิงเลขบัตรประชาชน (CID) พร้อมบันทึก Audit Log"
        action={
          <div className="flex flex-col sm:items-end gap-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={vm.openCreateModal}
                disabled={vm.submitting}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-sky-200/90 dark:border-slate-700 bg-white/90 dark:bg-slate-900/80 hover:bg-sky-50 dark:hover:bg-slate-800 text-teal-700 dark:text-teal-300 px-4 py-2.5 text-sm font-semibold shadow-sm transition active:scale-[0.98] disabled:opacity-60"
              >
                <UserPlus className="h-4 w-4" />
                เพิ่มผู้ใช้งาน
              </button>

              <button
                type="button"
                onClick={() => vm.setResyncOpen(true)}
                disabled={vm.submitting || vm.loading}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 hover:from-sky-600 hover:via-cyan-600 hover:to-emerald-600 text-white px-5 py-2.5 text-sm font-semibold shadow-md shadow-cyan-500/25 ring-1 ring-inset ring-white/25 transition active:scale-[0.98] disabled:opacity-60"
              >
                <RefreshCw
                  className={`h-4 w-4 ${vm.loading ? "animate-spin" : ""}`}
                />
                Resync จาก HIS
              </button>
            </div>

            {vm.lastUpdated && (
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                <Sparkles className="h-3 w-3 text-emerald-500" />
                อัปเดตล่าสุด {vm.lastUpdated} น.
              </span>
            )}
          </div>
        }
      />

      <UserStatsGrid
        total={vm.stats.total}
        active={vm.stats.active}
        admins={vm.stats.admins}
        inactive={vm.stats.inactive}
      />

      <section className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-1 text-xs text-slate-500 dark:text-slate-400">
          <span>
            แสดงผลตามตัวกรอง{" "}
            <strong className="text-teal-600 dark:text-teal-400 tabular-nums">
              {vm.filteredCount.toLocaleString()}
            </strong>{" "}
            จากทั้งหมด{" "}
            <strong className="text-slate-900 dark:text-white tabular-nums">
              {vm.users.length.toLocaleString()}
            </strong>{" "}
            บัญชี
          </span>
          {vm.hasFilters && (
            <button
              type="button"
              onClick={vm.clearFilters}
              className="self-start sm:self-auto font-semibold text-sky-600 dark:text-sky-400 hover:underline"
            >
              ล้างตัวกรอง
            </button>
          )}
        </div>

        <UserFilterBar
          query={vm.query}
          roleFilter={vm.roleFilter}
          activeFilter={vm.activeFilter}
          onQueryChange={vm.handleQueryChange}
          onRoleFilterChange={vm.handleRoleFilterChange}
          onActiveFilterChange={vm.handleActiveFilterChange}
        />
      </section>

      <UserTable
        users={vm.paginatedUsers}
        loading={vm.loading}
        total={vm.filteredCount}
        page={vm.page}
        pageSize={vm.pageSize}
        onPageChange={vm.setPage}
        onPageSizeChange={vm.setPageSize}
        onToggleRole={(user) =>
          vm.setPending({
            type: "toggle",
            user,
            payload: { role: user.role === "admin" ? "user" : "admin" },
          })
        }
        onToggleActive={(user) =>
          vm.setPending({
            type: "toggle",
            user,
            payload: { active: user.active === "Y" ? "N" : "Y" },
          })
        }
        onEdit={vm.openEditModal}
        onDelete={(user) => vm.setPending({ type: "delete", user })}
      />

      <UserFormModal
        open={vm.formOpen}
        editingUser={vm.editingUser}
        submitting={vm.formSaving}
        onClose={vm.closeFormModal}
        onSubmit={vm.saveForm}
      />

      <ResyncHisModal
        open={vm.resyncOpen}
        onClose={() => vm.setResyncOpen(false)}
        onSuccess={vm.loadUsers}
      />

      {/* เตือน พ.ร.บ. เฉพาะตอนแก้ไข (Role / Active) */}
      <LawWarningModal
        open={vm.pending?.type === "toggle"}
        actionDetail={vm.actionDetail}
        loading={vm.submitting}
        onCancel={() => vm.setPending(null)}
        onConfirm={vm.executePendingAction}
      />

      {/* กดลบ: แสดงเฉพาะกล่องยืนยันการลบ ไม่มีคำเตือน พ.ร.บ. */}
      <ConfirmDeleteModal
        open={vm.pending?.type === "delete"}
        targetName={
          vm.pending?.type === "delete"
            ? `${vm.pending.user.pname}${vm.pending.user.fname} ${vm.pending.user.lname}`.trim()
            : ""
        }
        targetSubtext={
          vm.pending?.type === "delete"
            ? vm.pending.user.code ||
              (vm.pending.user.username
                ? `@${vm.pending.user.username}`
                : undefined)
            : undefined
        }
        loading={vm.submitting}
        onCancel={() => vm.setPending(null)}
        onConfirm={vm.executePendingAction}
      />
    </div>
  );
}
