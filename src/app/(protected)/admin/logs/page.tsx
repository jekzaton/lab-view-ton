import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AdminLogsClient } from "@/components/admin/logs/AdminLogsClient";

export default async function AdminLogsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/");

  return <AdminLogsClient />;
}
