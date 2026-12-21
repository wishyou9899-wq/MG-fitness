import { GalleryManager } from "@/components/admin/gallery-manager";
import { getAllGalleryForAdmin } from "@/db/queries/admin";
import { requireRole } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminGalleryPage() {
  await requireRole(["owner", "manager"]);
  const items = await getAllGalleryForAdmin();

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase">
          Gallery &amp; Media Library
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage photos and videos shown on /gallery.
        </p>
      </div>
      <GalleryManager items={items} />
    </div>
  );
}
