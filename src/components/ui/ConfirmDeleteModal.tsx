"use client";
import { useEffect } from "react";
import { Loader2, Trash2, X } from "lucide-react";
import { DELETE_MODAL_CONTENT } from "@/lib/content";

interface ConfirmDeleteModalProps {
  open: boolean;
  targetName: string;
  targetSubtext?: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteModal({
  open,
  targetName,
  targetSubtext,
  loading = false,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  useEffect(() => {
    if (!open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && !loading) onCancel();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onCancel();
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-[28px] border border-rose-200/70 dark:border-rose-900/50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl shadow-[0_24px_64px_-16px_rgba(244,63,94,0.25)] ring-1 ring-inset ring-white/80 dark:ring-white/5">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-rose-100/80 dark:border-slate-800 bg-gradient-to-r from-rose-50/90 via-white/90 to-orange-50/60 dark:from-rose-950/30 dark:via-slate-900 dark:to-slate-900">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-rose-500 to-red-500 text-white shadow-md shadow-rose-500/25 ring-1 ring-inset ring-white/25">
              <Trash2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3
                id="confirm-delete-modal-title"
                className="text-base font-bold text-slate-900 dark:text-white truncate"
              >
                {DELETE_MODAL_CONTENT.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {DELETE_MODAL_CONTENT.subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="h-9 w-9 shrink-0 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-700 dark:hover:text-slate-200 transition disabled:opacity-40"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          <div className="rounded-2xl border border-rose-200/70 dark:border-rose-900/50 bg-rose-50/60 dark:bg-rose-950/25 px-4 py-3.5 space-y-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-rose-600 dark:text-rose-400">
              บัญชีที่ต้องการลบ
            </p>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {targetName}
            </p>
            {targetSubtext && (
              <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {targetSubtext}
              </p>
            )}
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
            {DELETE_MODAL_CONTENT.note}
          </p>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={onCancel}
              disabled={loading}
              className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition disabled:opacity-50"
            >
              {DELETE_MODAL_CONTENT.cancelText}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-500 to-red-500 hover:from-rose-600 hover:to-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-rose-500/25 ring-1 ring-inset ring-white/25 transition active:scale-[0.98] disabled:opacity-60"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              {DELETE_MODAL_CONTENT.confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
