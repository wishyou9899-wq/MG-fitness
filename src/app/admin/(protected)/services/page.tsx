import { ServicesManager } from "@/components/admin/services-manager";
import { getAllServicesForAdmin } from "@/db/queries/admin";
import { requireRole } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  await requireRole(["owner", "manager"]);
  const services = await getAllServicesForAdmin();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase">
          Services &amp; Programs
        </h1>
        <p className="text-sm text-muted-foreground">
          Edit training programs and descriptions shown on /services and
          individual service pages.
        </p>
      </div>
      <ServicesManager services={services} />
    </div>
  );
}
