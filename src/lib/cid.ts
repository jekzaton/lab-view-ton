// src/lib/cid.ts

/** ตัดอักขระที่ไม่ใช่ตัวเลขออกและจำกัดความยาวไม่เกิน 13 หลัก */
export function stripCid(value: string | null | undefined): string {
  if (!value) return "";
  return value.replace(/\D/g, "").slice(0, 13);
}

/** จัดรูปแบบเป็น x-xxxx-xxxxx-xx-x (รองรับทั้งตอนกำลังพิมพ์และตอนแสดงผลครบ 13 หลัก) */
export function formatCid(value: string | null | undefined): string {
  const digits = stripCid(value);
  if (!digits) return "";

  const parts = [
    digits.slice(0, 1),
    digits.slice(1, 5),
    digits.slice(5, 10),
    digits.slice(10, 12),
    digits.slice(12, 13),
  ].filter(Boolean);

  return parts.join("-");
}

/** จัดรูปแบบพร้อมปกปิดบางส่วนตาม PDPA: x-xxxx-xxxxx-**-x */
export function maskFormattedCid(value: string | null | undefined): string {
  const digits = stripCid(value);
  if (digits.length !== 13) return "-";
  return `${digits[0]}-${digits.slice(1, 5)}-xxxxx-${digits.slice(10, 12)}-${digits[12]}`;
}
