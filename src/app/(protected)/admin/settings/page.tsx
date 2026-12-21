import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { AdminSettingsClient } from "@/components/admin/settings/AdminSettingsClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/lab");

  return <AdminSettingsClient />;
}
