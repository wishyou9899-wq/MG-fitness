import { PlansManager } from "@/components/admin/plans-manager";
import { getAllPlansForAdmin } from "@/db/queries/admin";
import { requireRole } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminPlansPage() {
  await requireRole(["owner", "manager"]);
  const plans = await getAllPlansForAdmin();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase">
          Membership Plans
        </h1>
        <p className="text-sm text-muted-foreground">
          Create, edit, reorder, or hide plans shown on /plans and /join.
        </p>
      </div>
      <PlansManager plans={plans} />
    </div>
  );
}
