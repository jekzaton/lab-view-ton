"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { api } from "@/lib/api";
import type { UserFormValues, UserRow } from "@/components/admin/users/types";

export type PendingUserAction =
  | {
      type: "toggle";
      user: UserRow;
      payload: Partial<Pick<UserRow, "role" | "active">>;
    }
  | { type: "delete"; user: UserRow };

function getErrorMessage(err: unknown, fallback: string): string {
  return (
    (err as { response?: { data?: { error?: string } } })?.response?.data
      ?.error ?? fallback
  );
}

function formatNowTime(): string {
  return new Date().toLocaleTimeString("th-TH", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function useAdminUsers() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  // Filter & Pagination
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRow | null>(null);
  const [formSaving, setFormSaving] = useState(false);
  const [resyncOpen, setResyncOpen] = useState(false);
  const [pending, setPending] = useState<PendingUserAction | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/api/admin/users");
      setUsers(res.data?.data ?? []);
      setLastUpdated(formatNowTime());
    } catch {
      toast.error("โหลดรายชื่อผู้ใช้ไม่สำเร็จ", {
        toastId: "users-load-error",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/api/admin/users")
      .then((res) => {
        if (cancelled) return;
        setUsers(res.data?.data ?? []);
        setLastUpdated(formatNowTime());
      })
      .catch(() => {
        if (cancelled) return;
        toast.error("โหลดรายชื่อผู้ใช้ไม่สำเร็จ", {
          toastId: "users-load-error",
        });
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(
    () => ({
      total: users.length,
      active: users.filter((u) => u.active === "Y").length,
      admins: users.filter((u) => u.role === "admin").length,
      inactive: users.filter((u) => u.active === "N").length,
    }),
    [users],
  );

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    const digitsOnly = q.replace(/\D/g, "");

    return users.filter((u) => {
      if (roleFilter !== "ALL" && u.role !== roleFilter) return false;
      if (activeFilter !== "ALL" && u.active !== activeFilter) return false;
      if (!q) return true;

      const fullName = `${u.pname}${u.fname} ${u.lname}`.toLowerCase();
      return (
        (u.code ?? "").toLowerCase().includes(q) ||
        fullName.includes(q) ||
        (u.username ?? "").toLowerCase().includes(q) ||
        (u.licenseno ?? "").toLowerCase().includes(q) ||
        (digitsOnly.length > 0 && (u.cid ?? "").includes(digitsOnly))
      );
    });
  }, [users, query, roleFilter, activeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedUsers = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, safePage, pageSize]);

  const hasFilters =
    query.trim().length > 0 || roleFilter !== "ALL" || activeFilter !== "ALL";

  function handleQueryChange(value: string) {
    setQuery(value);
    setPage(1);
  }

  function handleRoleFilterChange(value: string) {
    setRoleFilter(value);
    setPage(1);
  }

  function handleActiveFilterChange(value: string) {
    setActiveFilter(value);
    setPage(1);
  }

  function clearFilters() {
    setQuery("");
    setRoleFilter("ALL");
    setActiveFilter("ALL");
    setPage(1);
  }

  function openCreateModal() {
    setEditingUser(null);
    setFormOpen(true);
  }

  function openEditModal(user: UserRow) {
    setEditingUser(user);
    setFormOpen(true);
  }

  function closeFormModal() {
    setFormOpen(false);
    setEditingUser(null);
  }

  async function saveForm(values: UserFormValues) {
    setFormSaving(true);
    try {
      if (editingUser) {
        await api.patch(`/api/admin/users/${editingUser.id}`, values);
        toast.success("อัปเดตข้อมูลผู้ใช้งานเรียบร้อย");
      } else {
        await api.post("/api/admin/users", values);
        toast.success("เพิ่มผู้ใช้งานใหม่เรียบร้อย");
      }
      closeFormModal();
      await loadUsers();
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "บันทึกข้อมูลไม่สำเร็จ"));
    } finally {
      setFormSaving(false);
    }
  }

  async function executePendingAction() {
    if (!pending) return;
    setSubmitting(true);
    try {
      if (pending.type === "toggle") {
        await api.patch(`/api/admin/users/${pending.user.id}`, pending.payload);
        toast.success("อัปเดตสิทธิ์ผู้ใช้งานเรียบร้อย");
      } else if (pending.type === "delete") {
        await api.delete(`/api/admin/users/${pending.user.id}`);
        toast.success("ลบผู้ใช้งานเรียบร้อย");
      }
      setPending(null);
      await loadUsers();
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, "ดำเนินการไม่สำเร็จ กรุณาลองใหม่"));
    } finally {
      setSubmitting(false);
    }
  }

  const actionDetail = useMemo(() => {
    if (!pending) return "";
    const targetName =
      `${pending.user.pname}${pending.user.fname} ${pending.user.lname}`.trim();
    const refLabel =
      pending.user.code || pending.user.username || `ID ${pending.user.id}`;

    if (pending.type === "delete") {
      return `ลบบัญชีผู้ใช้งาน ${targetName} (${refLabel}) ออกจากระบบอย่างถาวร`;
    }

    const changeDesc = pending.payload.role
      ? `เปลี่ยน Role เป็น "${pending.payload.role}"`
      : `เปลี่ยนสถานะเป็น "${pending.payload.active === "Y" ? "Active" : "Inactive"}"`;

    return `แก้ไขข้อมูลของ ${targetName} (${refLabel}) : ${changeDesc}`;
  }, [pending]);

  return {
    users,
    loading,
    lastUpdated,
    stats,
    query,
    roleFilter,
    activeFilter,
    hasFilters,
    filteredCount: filteredUsers.length,
    paginatedUsers,
    page: safePage,
    pageSize,
    setPage,
    setPageSize,
    handleQueryChange,
    handleRoleFilterChange,
    handleActiveFilterChange,
    clearFilters,
    formOpen,
    editingUser,
    formSaving,
    openCreateModal,
    openEditModal,
    closeFormModal,
    saveForm,
    resyncOpen,
    setResyncOpen,
    pending,
    setPending,
    submitting,
    actionDetail,
    executePendingAction,
    loadUsers,
  };
}
