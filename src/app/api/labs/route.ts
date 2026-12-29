import { NextResponse, type NextRequest } from "next/server";
import type { RowDataPacket } from "mysql2";
import { getHisPool } from "@/lib/his-db";
import { getSession } from "@/lib/auth";
import { todayIso } from "@/lib/utils";

export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const startDate = req.nextUrl.searchParams.get("startDate") ?? todayIso();
  const endDate = req.nextUrl.searchParams.get("endDate") ?? startDate;
  const search = (req.nextUrl.searchParams.get("q") ?? "").trim();
  const department = req.nextUrl.searchParams.get("department") ?? "ALL";

  const where: string[] = ["h.order_date BETWEEN ? AND ?"];
  const params: string[] = [startDate, endDate];

  if (search) {
    const like = `%${search}%`;
    const cleanDigits = search.replace(/\D/g, "");

    if (cleanDigits.length >= 3) {
      where.push(
        `(h.hn LIKE ?
          OR CONCAT(pt.pname, pt.fname, " ", pt.lname) LIKE ?
          OR CAST(h.lab_order_number AS CHAR) LIKE ?
          OR d.name LIKE ?
          OR REPLACE(pt.cid, "-", "") LIKE ?)`,
      );
      params.push(like, like, like, like, `%${cleanDigits}%`);
    } else {
      where.push(
        `(h.hn LIKE ?
          OR CONCAT(pt.pname, pt.fname, " ", pt.lname) LIKE ?
          OR CAST(h.lab_order_number AS CHAR) LIKE ?
          OR d.name LIKE ?)`,
      );
      params.push(like, like, like, like);
    }
  }

  if (department !== "ALL") {
    where.push("h.department = ?");
    params.push(department);
  }

  const sql = `
    SELECT
      h.lab_order_number,
      h.lis_order_no,
      h.lab_receive_number,
      h.vn,
      h.hn,
      DATE_FORMAT(h.order_date, '%Y-%m-%d') AS order_date,
      h.order_time,
      h.receive_time AS service13,
      DATE_FORMAT(h.report_date, '%Y-%m-%d') AS report_date,
      h.report_time AS service14,
      h.confirm_report,
      d.name AS doctor_name,
      CONCAT(pt.pname, pt.fname, " ", pt.lname) AS ptname,
      h.form_name,
      h.department,
      SUBSTR(CONCAT(w.name, " - ", adm.bedno), 1, 200) AS ward_name,
      k.department AS department_name,
      sp.name AS spclty_name,
      lp.lab_perform_status_name
    FROM lab_head h
    LEFT OUTER JOIN patient pt ON pt.hn = h.hn
    LEFT OUTER JOIN doctor d ON d.code = h.doctor_code
    LEFT OUTER JOIN vn_stat v ON v.vn = h.vn
    LEFT OUTER JOIN spclty sp ON sp.spclty = h.spclty
    LEFT OUTER JOIN an_stat a ON a.an = h.vn
    LEFT OUTER JOIN kskdepartment k ON k.depcode = h.order_department
    LEFT OUTER JOIN ward w ON w.ward = a.ward
    LEFT OUTER JOIN iptadm adm ON adm.an = a.an
    LEFT OUTER JOIN lab_perform_status lp ON lp.lab_perform_status_id = h.lab_perform_status_id
    WHERE ${where.join(" AND ")}
    ORDER BY h.order_date DESC, h.order_time DESC
    LIMIT 1000
  `;

  try {
    const hisPool = await getHisPool();
    const [rows] = await hisPool.execute<RowDataPacket[]>(sql, params);
    return NextResponse.json({ data: rows, count: rows.length });
  } catch (err) {
    console.error("HIS Lab query error:", err);
    return NextResponse.json(
      { error: "ไม่สามารถดึงข้อมูลจาก HIS ได้" },
      { status: 500 },
    );
  }
}
