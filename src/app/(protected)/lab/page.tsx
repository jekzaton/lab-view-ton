import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LabDashboardClient } from "@/components/labs/LabDashboardClient";

export const dynamic = "force-dynamic";

export default async function LabPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return <LabDashboardClient />;
}
