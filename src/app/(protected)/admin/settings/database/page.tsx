import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { PageHero } from "@/components/layout/PageHero";
import { DatabaseSettingsCard } from "@/components/admin/settings/DatabaseSettingsCard";

export const dynamic = "force-dynamic";

export default async function AdminDatabaseSettingsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "admin") redirect("/lab");

  return (
    <div className="space-y-6">
      <PageHero
        badge="Admin Only • Database Connection"
        title="ตั้งค่าฐานข้อมูล (Database Settings)"
        subtitle="กำหนดค่าและทดสอบการเชื่อมต่อฐานข้อมูล HIS (Read-Only) และฐานข้อมูล Web (Application)"
      />

      <DatabaseSettingsCard />
    </div>
  );
}
