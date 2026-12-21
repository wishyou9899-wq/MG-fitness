import { TrialsManager } from "@/components/admin/trials-manager";
import { getAllTrialsForAdmin } from "@/db/queries/admin";

export const dynamic = "force-dynamic";

export default async function AdminTrialsPage() {
  const rows = await getAllTrialsForAdmin();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase">
          Free Trial Bookings
        </h1>
        <p className="text-sm text-muted-foreground">
          Confirm and track complimentary workout bookings.
        </p>
      </div>
      <TrialsManager trials={rows} />
    </div>
  );
}
