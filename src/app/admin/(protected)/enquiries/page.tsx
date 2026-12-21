import { EnquiriesManager } from "@/components/admin/enquiries-manager";
import { getAllEnquiriesForAdmin } from "@/db/queries/admin";

export const dynamic = "force-dynamic";

export default async function AdminEnquiriesPage() {
  const rows = await getAllEnquiriesForAdmin();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase">
          Enquiries Pipeline
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage leads from the website Contact and Join forms.
        </p>
      </div>
      <EnquiriesManager enquiries={rows} />
    </div>
  );
}
