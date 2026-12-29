import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { getHisPool } from "@/lib/his-db";
import { getSession } from "@/lib/auth";
import { getClientIp, recordAuditLog } from "@/lib/audit";

interface LabResultRow extends RowDataPacket {
  order_date: string | Date | null;
  order_time: string | null;
  lab_order_number: number;
  report_date: string | Date | null;
  report_time: string | null;
  lab_items_name_ref: string | null;
  lab_order_result: string | null;
  lab_items_normal_value_ref: string | null;
  reportName: string | null;
  lab_items_unit: string | null;
  form_name: string | null;
  hn: string | null;
  full_name: string | null;
}

function formatDateOnly(val: string | Date | null | undefined): string | null {
  if (!val) return null;
  if (val instanceof Date) {
    const y = val.getFullYear();
    const m = String(val.getMonth() + 1).padStart(2, "0");
    const d = String(val.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  const s = String(val).trim();
  return s ? s.slice(0, 10) : null;
}

export async function GET(
  req: Request,
  { params }: { params: Promise<{ orderNumber: string }> },
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { orderNumber } = await params;
  const labOrderNo = Number(orderNumber);
  if (!Number.isInteger(labOrderNo) || labOrderNo <= 0) {
    return NextResponse.json(
      { error: "เลขที่ใบสั่ง Lab ไม่ถูกต้อง" },
      { status: 400 },
    );
  }

  try {
    const hisPool = await getHisPool();
    const [rows] = await hisPool.execute<LabResultRow[]>(
      `
      SELECT
        h.order_date,
        h.order_time,
        h.lab_order_number,
        h.report_date,
        h.report_time,
        l.lab_items_name_ref,
        l.lab_order_result,
        l.lab_items_normal_value_ref,
        u.name AS reportName,
        i.lab_items_unit,
        h.form_name,
        h.hn,
        CONCAT(p.pname, p.fname, ' ', p.lname) AS full_name
      FROM lab_order l
      LEFT OUTER JOIN lab_items i ON i.lab_items_code = l.lab_items_code
      LEFT OUTER JOIN lab_head h ON h.lab_order_number = l.lab_order_number
      LEFT JOIN opduser u ON u.loginname = h.reporter_name
      INNER JOIN patient p ON p.hn = h.hn
      WHERE l.lab_order_number = ?
      ORDER BY l.lab_items_sub_group_code, i.display_order, i.lab_items_name
      `,
      [labOrderNo],
    );

    if (rows.length === 0) {
      return NextResponse.json(
        { error: `ไม่พบรายการผลตรวจสำหรับใบสั่ง #${labOrderNo}` },
        { status: 404 },
      );
    }

    const first = rows[0];
    const header = {
      labOrderNumber: Number(first.lab_order_number),
      hn: String(first.hn ?? "-"),
      fullName: String(first.full_name ?? "-").trim(),
      formName: String(first.form_name ?? "-"),
      orderDate: formatDateOnly(first.order_date),
      orderTime: first.order_time ? String(first.order_time).trim() : null,
      reportDate: formatDateOnly(first.report_date),
      reportTime: first.report_time ? String(first.report_time).trim() : null,
      reportName: first.reportName ? String(first.reportName).trim() : null,
    };

    const items = rows.map((r, idx) => ({
      seq: idx + 1,
      name: String(r.lab_items_name_ref ?? "-").trim(),
      result:
        r.lab_order_result != null ? String(r.lab_order_result).trim() : "",
      unit: r.lab_items_unit ? String(r.lab_items_unit).trim() : "",
      normalValue: r.lab_items_normal_value_ref
        ? String(r.lab_items_normal_value_ref).trim()
        : "",
    }));

    // บันทึก Audit Log การเปิดดูผล Lab รายผู้ป่วย
    await recordAuditLog({
      user: session,
      action: "VIEW_LAB",
      target: String(labOrderNo),
      detail: `ดูผล Lab #${labOrderNo} (HN: ${header.hn}, ฟอร์ม: ${header.formName})`,
      ipAddress: getClientIp(req),
    });

    return NextResponse.json({
      data: {
        header,
        items,
      },
    });
  } catch (err) {
    console.error("Load lab detail error:", err);
    return NextResponse.json(
      { error: "ไม่สามารถดึงรายละเอียดผล Lab จาก HIS ได้" },
      { status: 500 },
    );
  }
}
