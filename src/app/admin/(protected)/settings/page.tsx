import { SettingsManager } from "@/components/admin/settings-manager";
import {
  getAllAdminsForOwner,
  getAllSettingsForAdmin,
} from "@/db/queries/admin";
import { requireRole } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const actor = await requireRole(["owner", "manager", "staff"]);
  const [settings, admins] = await Promise.all([
    actor.role === "owner" ? getAllSettingsForAdmin() : Promise.resolve([]),
    actor.role === "owner" ? getAllAdminsForOwner() : Promise.resolve([]),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase">
          Settings &amp; Admin Accounts
        </h1>
        <p className="text-sm text-muted-foreground">
          Update verified business contact details, opening hours, social
          links, staff accounts, and passwords.
        </p>
      </div>
      <SettingsManager
        settings={settings}
        admins={admins}
        currentRole={actor.role}
      />
    </div>
  );
}
