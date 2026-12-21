// src/components/ui/CidInput.tsx
"use client";
import { CreditCard } from "lucide-react";
import { formatCid, stripCid } from "@/lib/cid";

interface CidInputProps {
  label?: string;
  /** ค่าตัวเลขล้วน 13 หลัก (ไม่มีขีด) */
  value: string;
  /** คืนค่าตัวเลขล้วน 13 หลักกลับไปที่ parent state */
  onChange: (rawDigits: string) => void;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  showCounter?: boolean;
  error?: string;
  id?: string;
}

export function CidInput({
  label = "เลขบัตรประชาชน",
  value,
  onChange,
  placeholder = "x-xxxx-xxxxx-xx-x",
  disabled = false,
  readOnly = false,
  required = false,
  showCounter = true,
  error,
  id,
}: CidInputProps) {
  const digits = stripCid(value);
  const formatted = formatCid(digits);
  const length = digits.length;
  const isComplete = length === 13;
  const isInvalid = Boolean(error) || (length > 0 && length !== 13);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={id}
          className="text-xs font-semibold text-slate-600 dark:text-slate-300"
        >
          {label} {required && <span className="text-rose-500">*</span>}
        </label>

        {showCounter && (
          <span
            className={`text-[11px] font-semibold tabular-nums ${
              isComplete
                ? "text-emerald-600 dark:text-emerald-400"
                : isInvalid
                  ? "text-rose-500"
                  : "text-slate-400"
            }`}
          >
            {length}/13
          </span>
        )}
      </div>

      <div className="relative">
        <CreditCard className="h-4 w-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-500 pointer-events-none" />
        <input
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          maxLength={17} // 13 digits + 4 dashes
          value={formatted}
          onChange={(e) => onChange(stripCid(e.target.value))}
          placeholder={placeholder}
          aria-invalid={isInvalid}
          className={`w-full rounded-xl border bg-white/85 dark:bg-slate-800/70 pl-10 pr-3.5 py-2.5 text-sm font-mono tracking-wide text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:bg-white dark:focus:bg-slate-800 focus:ring-2 transition ${
            isInvalid
              ? "border-rose-300 dark:border-rose-700 focus:ring-rose-400/40"
              : "border-sky-200/80 dark:border-slate-700 focus:ring-sky-400/40 focus:border-sky-300"
          } ${
            readOnly || disabled
              ? "bg-slate-100/80 dark:bg-slate-800/40 text-slate-500 dark:text-slate-400 cursor-not-allowed"
              : ""
          }`}
        />
      </div>

      {isInvalid && (
        <p className="text-[11px] text-rose-500">
          {error ?? "กรุณากรอกเลขบัตรประชาชนให้ครบ 13 หลัก หรือเว้นว่างไว้"}
        </p>
      )}
    </div>
  );
}
