"use client";
import { X } from "lucide-react";

export interface LabOrder {
  lab_order_number: number;
  lis_order_no: string | null;
  lab_receive_number: string | null;
  vn: string | null;
  hn: string;
  order_date: string;
  order_time: string | null;
  service13: string | null;
  service14: string | null;
  confirm_report: string | null;
  doctor_name: string | null;
  ptname: string;
  form_name: string | null;
  department: string | null;
  ward_name: string | null;
  department_name: string | null;
  spclty_name: string | null;
  lab_perform_status_name: string | null;
}

export function LabDetailDrawer({
  item,
  onClose,
}: {
  item: LabOrder | null;
  onClose: () => void;
}) {
  if (!item) return null;

  const rows: [string, string | number | null][] = [
    ["Lab Order No.", item.lab_order_number],
    ["LIS Order No.", item.lis_order_no],
    ["Receive No.", item.lab_receive_number],
    ["HN / VN", `${item.hn} / ${item.vn ?? "-"}`],
    ["ชื่อผู้ป่วย", item.ptname],
    ["ฟอร์ม Lab", item.form_name],
    ["แพทย์ผู้สั่ง", item.doctor_name],
    [
      "แผนก / สาขา",
      `${item.department_name ?? "-"} (${item.spclty_name ?? "-"})`,
    ],
    ["หอผู้ป่วย / เตียง", item.ward_name],
    ["เวลาสั่งตรวจ", `${item.order_date} ${item.order_time ?? ""}`],
    ["เวลารับสิ่งส่งตรวจ (Service 13)", item.service13],
    ["เวลารายงานผล (Service 14)", item.service14],
    ["ยืนยันผล (Confirm)", item.confirm_report],
    ["สถานะ", item.lab_perform_status_name],
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-sm">
      <div className="w-full max-w-md bg-white/95 dark:bg-slate-900/95 border-l border-sky-200/60 dark:border-slate-800 h-full overflow-y-auto p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-sky-100 dark:border-slate-800">
          <div>
            <h3 className="font-semibold text-lg">รายละเอียดใบสั่ง Lab</h3>
            <p className="text-xs text-slate-500">
              Order #{item.lab_order_number}
            </p>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-lg flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <dl className="mt-5 divide-y divide-slate-100 dark:divide-slate-800/80 text-sm">
          {rows.map(([label, val]) => (
            <div key={label} className="py-3 flex justify-between gap-4">
              <dt className="text-slate-500 dark:text-slate-400 shrink-0">
                {label}
              </dt>
              <dd className="text-right font-medium break-words">
                {val || "-"}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
