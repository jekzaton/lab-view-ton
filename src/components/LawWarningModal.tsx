"use client";
import { useEffect, useState } from "react";
import { AlertTriangle, Check, Loader2, ShieldAlert, X } from "lucide-react";
import { LAW_WARNING_CONTENT } from "@/lib/content";

interface LawWarningModalProps {
  open: boolean;
  actionDetail: string;
  loading?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function LawWarningModal({
  open,
  actionDetail,
  loading = false,
  onCancel,
  onConfirm,
}: LawWarningModalProps) {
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
      aria-labelledby="law-warning-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) onCancel();
      }}
    >
      <LawWarningModalContent
        key={actionDetail}
        actionDetail={actionDetail}
        loading={loading}
        onCancel={onCancel}
        onConfirm={onConfirm}
      />
    </div>
  );
}

function LawWarningModalContent({
  actionDetail,
  loading,
  onCancel,
  onConfirm,
}: Omit<LawWarningModalProps, "open">) {
  const [accepted, setAccepted] = useState(false);

  return (
    <div className="w-full max-w-lg overflow-hidden rounded-[28px] border border-amber-200/80 dark:border-amber-900/50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl shadow-[0_24px_64px_-16px_rgba(245,158,11,0.22)] ring-1 ring-inset ring-white/80 dark:ring-white/5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-6 py-4 border-b border-amber-100/90 dark:border-slate-800 bg-gradient-to-r from-amber-50/90 via-white/90 to-emerald-50/70 dark:from-amber-950/30 dark:via-slate-900 dark:to-slate-900">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md shadow-amber-500/25 ring-1 ring-inset ring-white/25">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <h3
              id="law-warning-modal-title"
              className="text-base font-bold text-slate-900 dark:text-white truncate"
            >
              {LAW_WARNING_CONTENT.title}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {LAW_WARNING_CONTENT.subtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCancel}
          disabled={loading}
          className="h-9 w-9 shrink-0 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition disabled:opacity-40"
          aria-label="ปิดหน้าต่าง"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Body */}
      <div className="p-6 space-y-4">
        <div className="rounded-2xl border border-sky-200/80 dark:border-slate-700 bg-sky-50/60 dark:bg-slate-800/50 px-4 py-3.5 space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-sky-600 dark:text-sky-400">
            รายการที่จะดำเนินการ
          </p>
          <p className="text-sm font-medium text-slate-900 dark:text-white">
            {actionDetail}
          </p>
        </div>

        <div className="rounded-2xl border border-amber-200/80 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/25 px-4 py-3.5 flex gap-3">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
          <div className="space-y-1 text-xs leading-relaxed">
            <p className="font-bold text-amber-900 dark:text-amber-200">
              {LAW_WARNING_CONTENT.noticeTitle}
            </p>
            <p className="text-amber-800/90 dark:text-amber-300/90">
              {LAW_WARNING_CONTENT.noticeBody}
            </p>
          </div>
        </div>

        {/* Consent Checkbox */}
        <label className="flex items-start gap-3 cursor-pointer rounded-2xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-800/40 p-3.5 hover:bg-sky-50/40 dark:hover:bg-slate-800/70 transition select-none">
          <button
            type="button"
            role="checkbox"
            aria-checked={accepted}
            onClick={() => setAccepted((v) => !v)}
            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all ${
              accepted
                ? "border-transparent bg-gradient-to-br from-sky-500 to-emerald-500 text-white shadow-sm"
                : "border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
            }`}
          >
            {accepted && <Check className="h-3.5 w-3.5 stroke-[3]" />}
          </button>
          <span
            onClick={() => setAccepted((v) => !v)}
            className="text-xs leading-relaxed text-slate-700 dark:text-slate-200"
          >
            {LAW_WARNING_CONTENT.consentLabel}
          </span>
        </label>

        {/* Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 transition disabled:opacity-50"
          >
            {LAW_WARNING_CONTENT.cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={!accepted || loading}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-cyan-500 to-emerald-500 hover:from-sky-600 hover:via-cyan-600 hover:to-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-cyan-500/25 ring-1 ring-inset ring-white/25 transition active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {LAW_WARNING_CONTENT.confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
