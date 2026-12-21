import { TrainersManager } from "@/components/admin/trainers-manager";
import { getAllTrainersForAdmin } from "@/db/queries/admin";
import { requireRole } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminTrainersPage() {
  await requireRole(["owner", "manager"]);
  const trainers = await getAllTrainersForAdmin();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase">
          Trainers &amp; Coaches
        </h1>
        <p className="text-sm text-muted-foreground">
          Add, edit, or hide trainer profiles. Photos display publicly only when
          consent is checked.
        </p>
      </div>
      <TrainersManager trainers={trainers} />
    </div>
  );
}
