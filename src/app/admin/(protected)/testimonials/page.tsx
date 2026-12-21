import { TestimonialsManager } from "@/components/admin/testimonials-manager";
import { getAllTestimonialsForAdmin } from "@/db/queries/admin";
import { requireRole } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage() {
  await requireRole(["owner", "manager"]);
  const rows = await getAllTestimonialsForAdmin();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase">
          Verified Testimonials
        </h1>
        <p className="text-sm text-muted-foreground">
          Add genuine member reviews after obtaining consent. Unapproved reviews
          stay hidden.
        </p>
      </div>
      <TestimonialsManager testimonials={rows} />
    </div>
  );
}
