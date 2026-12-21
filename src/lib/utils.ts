export function maskCid(cid: string | null | undefined): string {
  if (!cid || cid.length !== 13) return "-";
  return `${cid[0]}-xxxx-xxxxx-${cid.slice(10, 12)}-${cid[12]}`;
}

export function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}
