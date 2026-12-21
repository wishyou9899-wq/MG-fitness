import type { MetadataRoute } from "next";
import { getActiveServices } from "@/db/queries/public";
import { clientEnv } from "@/lib/env";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = clientEnv.NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
  const staticRoutes = [
    "",
    "/about",
    "/services",
    "/plans",
    "/trainers",
    "/gallery",
    "/contact",
    "/free-trial",
    "/join",
    "/legal/privacy",
    "/legal/terms",
    "/legal/gym-rules",
  ];

  const serviceRows = await getActiveServices().catch(() => []);
  const serviceRoutes = serviceRows.map((s) => `/services/${s.slug}`);

  return [...staticRoutes, ...serviceRoutes].map((route) => ({
    url: `${base}${route}`,
    lastModified: new Date(),
  }));
}
