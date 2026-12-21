import type { Metadata } from "next";
import { GalleryGrid } from "@/components/public/gallery-grid";
import { Badge } from "@/components/ui/badge";
import { getActiveGalleryItems } from "@/db/queries/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gallery",
  description:
    "Photos and highlights of equipment, training zones, and sessions at MG Fitness GYM in Law Gate, Phagwara.",
};

export default async function GalleryPage() {
  const items = await getActiveGalleryItems();

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-12 sm:px-6 sm:py-16">
      <div className="space-y-3 animate-fade-up">
        <Badge>Facility &amp; Floor</Badge>
        <h1 className="font-display text-4xl font-extrabold uppercase sm:text-5xl">
          MG Fitness GYM Gallery
        </h1>
        <p className="max-w-2xl text-base text-foreground-secondary">
          Real snapshots of our training floor, equipment, and community. Click
          any item to view full size.
        </p>
      </div>

      <GalleryGrid items={items} />
    </div>
  );
}
