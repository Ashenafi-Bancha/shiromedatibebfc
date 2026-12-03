import { requirePermission } from "@/server/auth";
import { db } from "@/server/db";
import { AdminHeader } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const metadata = { title: "Settings" };

export default async function Settings() {
  await requirePermission("settings.manage");
  const s = await db.siteSettings.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
  const v: Record<string, string> = {};
  for (const [k, val] of Object.entries(s)) {
    if (val === null || val === undefined || val instanceof Date) continue;
    v[k] = Array.isArray(val) ? val.join("\n") : String(val);
  }
  return (
    <>
      <AdminHeader title="Club & site settings" sub="Changes go live on the public website immediately." />
      <SettingsForm v={v} />
    </>
  );
}
