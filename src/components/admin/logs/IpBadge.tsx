"use client";
import { useState } from "react";
import { Check, Copy, Globe, Laptop, Network } from "lucide-react";
import { toast } from "react-toastify";

type IpKind = "local" | "lan" | "wan" | "unknown";

function parseIpDisplay(raw: string | null | undefined): {
  display: string;
  kind: IpKind;
  label: string;
} {
  if (!raw || raw === "unknown") {
    return { display: "-", kind: "unknown", label: "" };
  }

  let ip = raw.trim();
  if (ip === "::1" || ip === "0:0:0:0:0:0:0:1") ip = "127.0.0.1";
  if (ip.startsWith("::ffff:")) ip = ip.slice(7);

  if (ip === "127.0.0.1" || ip === "localhost") {
    return { display: "127.0.0.1", kind: "local", label: "Local" };
  }

  // ตรวจสอบช่วง IP ภายในโรงพยาบาล / Private Network (RFC 1918)
  if (
    ip.startsWith("10.") ||
    ip.startsWith("192.168.") ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(ip)
  ) {
    return { display: ip, kind: "lan", label: "LAN" };
  }

  return { display: ip, kind: "wan", label: "Public" };
}

interface IpBadgeProps {
  ip: string | null | undefined;
  /** แสดงแบบกระชับในตาราง หรือเต็มรูปแบบใน Modal */
  variant?: "compact" | "full";
}

export function IpBadge({ ip, variant = "compact" }: IpBadgeProps) {
  const [copied, setCopied] = useState(false);
  const info = parseIpDisplay(ip);

  if (info.kind === "unknown") {
    return <span className="font-mono text-xs text-slate-400">-</span>;
  }

  const styleMap: Record<
    Exclude<IpKind, "unknown">,
    { wrap: string; tag: string; icon: typeof Globe }
  > = {
    local: {
      wrap: "bg-slate-500/8 dark:bg-slate-700/40 border-slate-200/80 dark:border-slate-600/50 text-slate-700 dark:text-slate-200",
      tag: "bg-slate-200/80 dark:bg-slate-600/60 text-slate-600 dark:text-slate-200",
      icon: Laptop,
    },
    lan: {
      wrap: "bg-emerald-500/8 dark:bg-emerald-950/35 border-emerald-200/80 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-300",
      tag: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
      icon: Network,
    },
    wan: {
      wrap: "bg-sky-500/8 dark:bg-sky-950/35 border-sky-200/80 dark:border-sky-800/50 text-sky-700 dark:text-sky-300",
      tag: "bg-sky-500/15 text-sky-700 dark:text-sky-300",
      icon: Globe,
    },
  };

  const style = styleMap[info.kind];
  const Icon = style.icon;

  async function handleCopy(e: React.MouseEvent) {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(info.display);
      setCopied(true);
      toast.success(`คัดลอก IP ${info.display} แล้ว`, {
        toastId: "copy-ip",
        autoClose: 1500,
      });
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("ไม่สามารถคัดลอก IP ได้");
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={`คลิกเพื่อคัดลอก (${info.display})`}
      className={`group/ip inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 font-mono text-xs font-medium transition hover:shadow-sm active:scale-[0.97] ${style.wrap}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0 opacity-80" />
      <span className="tabular-nums whitespace-nowrap">{info.display}</span>

      <span
        className={`rounded-md px-1.5 py-0.5 font-sans text-[10px] font-semibold leading-none ${style.tag}`}
      >
        {info.label}
      </span>

      {variant === "full" ? (
        copied ? (
          <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
        ) : (
          <Copy className="h-3.5 w-3.5 opacity-60 group-hover/ip:opacity-100 shrink-0" />
        )
      ) : (
        <span className="w-3.5 inline-flex justify-center">
          {copied ? (
            <Check className="h-3 w-3 text-emerald-500" />
          ) : (
            <Copy className="h-3 w-3 opacity-0 group-hover/ip:opacity-70 transition-opacity" />
          )}
        </span>
      )}
    </button>
  );
}
