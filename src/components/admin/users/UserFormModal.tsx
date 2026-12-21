"use client";
import { useEffect, useState } from "react";
import {
  BadgeCheck,
  Eye,
  EyeOff,
  Hash,
  KeyRound,
  Loader2,
  Save,
  Shield,
  Sparkles,
  UserCheck,
  UserPlus,
  X,
} from "lucide-react";
import { CidInput } from "@/components/ui/CidInput";
import { formatCid } from "@/lib/cid";
import {
  EMPTY_USER_FORM,
  type UserFormValues,
  type UserRow,
} from "@/components/admin/users/types";

interface UserFormModalProps {
  open: boolean;
  editingUser: UserRow | null;
  submitting: boolean;
  onClose: () => void;
  onSubmit: (values: UserFormValues) => void;
}

function getInitialValues(editingUser: UserRow | null): UserFormValues {
  if (!editingUser) return { ...EMPTY_USER_FORM };
  return {
    code: editingUser.code ?? "",
    username: editingUser.username ?? "",
    password: "",
    pname: editingUser.pname ?? "",
    fname: editingUser.fname ?? "",
    lname: editingUser.lname ?? "",
    licenseno: editingUser.licenseno ?? "",
    cid: editingUser.cid ?? "",
    role: editingUser.role,
    active: editingUser.active,
  };
}

export function UserFormModal({
  open,
  editingUser,
  submitting,
  onClose,
  onSubmit,
}: UserFormModalProps) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !submitting) onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="user-form-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <UserFormModalContent
        key={editingUser?.id ?? "new-user"}
        editingUser={editingUser}
        submitting={submitting}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    </div>
  );
}

function UserFormModalContent({
  editingUser,
  submitting,
  onClose,
  onSubmit,
}: Omit<UserFormModalProps, "open">) {
  const [form, setForm] = useState<UserFormValues>(() =>
    getInitialValues(editingUser),
  );
  const [showPassword, setShowPassword] = useState(false);

  const isEdit = Boolean(editingUser);
  const cidLength = form.cid.length;
  const isCidInvalid = isEdit
    ? cidLength > 0 && cidLength !== 13
    : cidLength !== 13;

  const inputCls =
    "w-full rounded-xl border border-sky-200/80 dark:border-slate-700 bg-white/85 dark:bg-slate-800/70 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:bg-white dark:focus:bg-slate-800 focus:ring-2 focus:ring-sky-400/40 focus:border-sky-300 transition";
  const inputWithIconCls = `${inputCls} pl-10`;
  const labelCls = "text-xs font-semibold text-slate-600 dark:text-slate-300";

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isCidInvalid) return;

    if (isEdit) {
      onSubmit(form);
    } else {
      // โหมดสร้างใหม่: ใช้ CID เป็น Username อัตโนมัติ และไม่กำหนด Code
      onSubmit({
        ...form,
        code: "",
        username: form.cid,
      });
    }
  }

  return (
    <div className="w-full max-w-xl max-h-[90dvh] flex flex-col overflow-hidden rounded-[28px] border border-sky-200/70 dark:border-slate-700/80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl shadow-[0_24px_64px_-16px_rgba(14,165,233,0.28)] ring-1 ring-inset ring-white/80 dark:ring-white/5">
      {/* Header */}
      <div className="shrink-0 flex items-center justify-between gap-3 px-6 py-4 border-b border-sky-100/90 dark:border-slate-800 bg-gradient-to-r from-sky-50/90 via-white/90 to-emerald-50/90 dark:from-slate-900/95 dark:via-slate-900/90 dark:to-slate-900/95">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 via-cyan-500 to-emerald-500 text-white shadow-md shadow-cyan-500/25 ring-1 ring-inset ring-white/25">
            {isEdit ? (
              <Save className="h-5 w-5" />
            ) : (
              <UserPlus className="h-5 w-5" />
            )}
          </div>
          <div className="min-w-0">
            <h3
              id="user-form-modal-title"
              className="text-base font-bold text-slate-900 dark:text-white truncate"
            >
              {isEdit ? "แก้ไขข้อมูลผู้ใช้งาน" : "เพิ่มผู้ใช้งานใหม่"}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {isEdit
                ? editingUser?.code
                  ? `รหัสอ้างอิงจาก HIS: ${editingUser.code}`
                  : "บัญชีผู้ใช้งานภายในระบบ"
                : "ระบบจะใช้เลขบัตรประชาชน (CID) เป็นชื่อผู้ใช้ให้อัตโนมัติ"}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          className="h-9 w-9 shrink-0 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition disabled:opacity-40"
          aria-label="ปิดหน้าต่าง"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Form Body */}
      <form
        onSubmit={handleSubmit}
        className="flex-1 overflow-y-auto p-6 space-y-5"
        autoComplete="off"
      >
        {/* Reference Banner (Edit Mode Only) */}
        {isEdit && (editingUser?.code || editingUser?.username) && (
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-sky-100/90 dark:border-slate-800 bg-sky-50/50 dark:bg-slate-800/40 px-4 py-2.5 text-xs">
            {editingUser.code && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 dark:bg-slate-900/70 border border-sky-200/70 dark:border-slate-700 px-2.5 py-1 font-mono font-semibold text-slate-700 dark:text-slate-200">
                <Hash className="h-3 w-3 text-sky-500" />
                HIS: {editingUser.code}
              </span>
            )}
            {editingUser.username && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 dark:bg-slate-900/70 border border-emerald-200/70 dark:border-emerald-900/60 px-2.5 py-1 font-mono font-semibold text-teal-700 dark:text-teal-300">
                @{editingUser.username}
              </span>
            )}
          </div>
        )}

        {/* Primary Identity: CID (Auto Username) */}
        <div className="rounded-2xl border border-sky-200/70 dark:border-slate-700/80 bg-gradient-to-br from-sky-50/70 via-white/70 to-emerald-50/60 dark:from-slate-800/50 dark:via-slate-800/30 dark:to-teal-950/25 p-4 space-y-2.5">
          <CidInput
            label="เลขบัตรประชาชน (CID)"
            required={!isEdit}
            value={form.cid}
            onChange={(rawDigits) => setForm((f) => ({ ...f, cid: rawDigits }))}
            error={
              !isEdit && cidLength > 0 && cidLength < 13
                ? "กรุณากรอกเลขบัตรประชาชนให้ครบ 13 หลัก"
                : undefined
            }
          />
          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-teal-700 dark:text-teal-300">
              <Sparkles className="h-3 w-3 text-emerald-500 shrink-0" />
              {isEdit
                ? "ใช้สำหรับผูกและเข้าสู่ระบบด้วย Provider ID"
                : "ใช้เป็นชื่อผู้ใช้ (Username) และผูก Provider ID อัตโนมัติ"}
            </span>
            {!isEdit && cidLength === 13 && (
              <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                @{formatCid(form.cid)}
              </span>
            )}
          </div>
        </div>

        {/* Full Name */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
          <div className="sm:col-span-3 space-y-1.5">
            <label className={labelCls}>คำนำหน้า</label>
            <input
              type="text"
              value={form.pname}
              onChange={(e) =>
                setForm((f) => ({ ...f, pname: e.target.value }))
              }
              placeholder="นาย/นพ."
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-4 space-y-1.5">
            <label className={labelCls}>
              ชื่อ <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.fname}
              onChange={(e) =>
                setForm((f) => ({ ...f, fname: e.target.value }))
              }
              placeholder="ชื่อจริง"
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-5 space-y-1.5">
            <label className={labelCls}>
              นามสกุล <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.lname}
              onChange={(e) =>
                setForm((f) => ({ ...f, lname: e.target.value }))
              }
              placeholder="นามสกุล"
              className={inputCls}
            />
          </div>
        </div>

        {/* License No. */}
        <div className="space-y-1.5">
          <label className={labelCls}>เลขใบประกอบวิชาชีพ</label>
          <div className="relative">
            <BadgeCheck className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-teal-500" />
            <input
              type="text"
              value={form.licenseno}
              onChange={(e) =>
                setForm((f) => ({ ...f, licenseno: e.target.value }))
              }
              placeholder="เช่น ว.12345 (เว้นว่างได้)"
              className={inputWithIconCls}
            />
          </div>
        </div>

        {/* Role & Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Segmented Role Selector */}
          <div className="space-y-1.5">
            <label className={labelCls}>สิทธิ์การใช้งาน (Role)</label>
            <div
              role="radiogroup"
              aria-label="สิทธิ์การใช้งาน (Role)"
              className="grid grid-cols-2 gap-1 h-[42px] p-1 rounded-xl border border-sky-200/80 dark:border-slate-700 bg-sky-50/70 dark:bg-slate-800/70"
            >
              <button
                type="button"
                role="radio"
                aria-checked={form.role === "user"}
                onClick={() => setForm((f) => ({ ...f, role: "user" }))}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-sky-400/40 ${
                  form.role === "user"
                    ? "bg-white dark:bg-slate-900 text-teal-700 dark:text-teal-300 shadow-sm ring-1 ring-inset ring-sky-200/80 dark:ring-slate-700"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                }`}
              >
                <UserCheck className="h-3.5 w-3.5 shrink-0" />
                <span>User</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={form.role === "admin"}
                onClick={() => setForm((f) => ({ ...f, role: "admin" }))}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-cyan-400/40 ${
                  form.role === "admin"
                    ? "bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 text-white shadow-sm shadow-cyan-500/25 ring-1 ring-inset ring-white/25"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                }`}
              >
                <Shield className="h-3.5 w-3.5 shrink-0" />
                <span>Admin</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 pl-0.5">
              {form.role === "admin"
                ? "สิทธิ์ครบทุกเมนู: จัดการผู้ใช้, Log 90 วัน และตั้งค่าระบบ"
                : "สิทธิ์มาตรฐาน: ดูผล Lab และจัดการโปรไฟล์ส่วนตัว"}
            </p>
          </div>

          {/* Toggle Active Switch */}
          <div className="space-y-1.5">
            <label className={labelCls}>สถานะบัญชี</label>
            <button
              type="button"
              role="switch"
              aria-checked={form.active === "Y"}
              onClick={() =>
                setForm((f) => ({
                  ...f,
                  active: f.active === "Y" ? "N" : "Y",
                }))
              }
              className={`group w-full h-[42px] rounded-xl border px-3.5 flex items-center justify-between gap-3 transition-all duration-200 focus:outline-none focus:ring-2 active:scale-[0.99] ${
                form.active === "Y"
                  ? "border-emerald-300/90 dark:border-emerald-700/80 bg-gradient-to-r from-emerald-50/90 to-teal-50/70 dark:from-emerald-950/50 dark:to-teal-950/40 focus:ring-emerald-400/40"
                  : "border-rose-200/80 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/25 focus:ring-rose-400/40"
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                <span
                  className={`h-2 w-2 shrink-0 rounded-full transition-colors ${
                    form.active === "Y"
                      ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.65)]"
                      : "bg-rose-400 dark:bg-rose-500"
                  }`}
                />
                <span
                  className={`text-sm font-semibold truncate transition-colors ${
                    form.active === "Y"
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {form.active === "Y"
                    ? "Active (เปิดใช้งาน)"
                    : "Inactive (ปิดใช้งาน)"}
                </span>
              </span>

              <span
                aria-hidden="true"
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-all duration-200 ${
                  form.active === "Y"
                    ? "bg-gradient-to-r from-sky-500 via-teal-500 to-emerald-500 shadow-inner"
                    : "bg-slate-300 dark:bg-slate-700"
                }`}
              >
                <span
                  className={`h-5 w-5 rounded-full bg-white shadow-sm ring-1 ring-black/5 transition-transform duration-200 ease-out ${
                    form.active === "Y" ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Password */}
        <div className="rounded-2xl border border-sky-100/90 dark:border-slate-800 bg-gradient-to-r from-sky-50/50 via-white/40 to-emerald-50/50 dark:from-slate-800/40 dark:to-slate-800/20 p-4 space-y-2">
          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <KeyRound className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
            {isEdit
              ? "รหัสผ่านใหม่ (เว้นว่างไว้หากไม่ต้องการเปลี่ยน)"
              : "รหัสผ่าน (อย่างน้อย 6 ตัวอักษร, เว้นว่างได้หากใช้ Provider ID)"}
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              minLength={6}
              autoComplete="new-password"
              value={form.password}
              onChange={(e) =>
                setForm((f) => ({ ...f, password: e.target.value }))
              }
              placeholder="••••••••"
              className={`${inputCls} pr-10`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 h-7 w-7 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700/60 transition"
              aria-label={showPassword ? "ซ่อนรหัสผ่าน" : "แสดงรหัสผ่าน"}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-sky-100/90 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition disabled:opacity-50"
          >
            ยกเลิก
          </button>
          <button
            type="submit"
            disabled={submitting || isCidInvalid}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 hover:from-sky-600 hover:via-cyan-600 hover:to-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-cyan-500/25 ring-1 ring-inset ring-white/25 transition active:scale-[0.98] disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {isEdit ? "บันทึกการแก้ไข" : "เพิ่มผู้ใช้งาน"}
          </button>
        </div>
      </form>
    </div>
  );
}
