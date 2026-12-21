import { MembersManager } from "@/components/admin/members-manager";
import {
  getAdminMembersWithLatestMembership,
  getAllPlansForAdmin,
} from "@/db/queries/admin";
import { getTodayIstDate } from "@/server/services/membership-logic";

export const dynamic = "force-dynamic";

export default async function AdminMembersPage() {
  const [members, plans] = await Promise.all([
    getAdminMembersWithLatestMembership(),
    getAllPlansForAdmin(),
  ]);
  const todayIst = getTodayIstDate();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase">
          Members &amp; Entry QR Passes
        </h1>
        <p className="text-sm text-muted-foreground">
          Register new gym entries, manage memberships, and download or print
          each member&apos;s unique QR pass.
        </p>
      </div>

      <MembersManager members={members} plans={plans} todayIst={todayIst} />
    </div>
  );
}
