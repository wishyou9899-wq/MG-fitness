import { ContentManager } from "@/components/admin/content-manager";
import {
  getAllContentSectionsForAdmin,
  getAllLegalPagesForAdmin,
} from "@/db/queries/admin";
import { requireRole } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  await requireRole(["owner", "manager"]);
  const [sections, legalPages] = await Promise.all([
    getAllContentSectionsForAdmin(),
    getAllLegalPagesForAdmin(),
  ]);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase">
          Website Content &amp; Legal Pages
        </h1>
        <p className="text-sm text-muted-foreground">
          Edit headlines, About Us copy, SEO text, and legal policies directly.
        </p>
      </div>
      <ContentManager sections={sections} legalPages={legalPages} />
    </div>
  );
}
