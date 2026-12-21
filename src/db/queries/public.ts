import { and, asc, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import {
  DEFAULT_CONTENT_SECTIONS,
  DEFAULT_LEGAL_PAGES,
  DEFAULT_SERVICES,
  DEFAULT_WEBSITE_SETTINGS,
} from "@/db/defaults";
import {
  contentSections,
  galleryItems,
  legalPages,
  membershipPlans,
  services,
  testimonials,
  trainers,
  websiteSettings,
} from "@/db/schema";

export type SettingsMap = Record<string, string>;

function getDefaultSettingsMap(): SettingsMap {
  const map: SettingsMap = {};
  for (const s of DEFAULT_WEBSITE_SETTINGS) {
    map[s.key] = s.value;
  }
  return map;
}

function getDefaultSectionsMap() {
  const now = new Date().toISOString();
  const map: Record<string, typeof contentSections.$inferSelect> = {};
  for (const sec of DEFAULT_CONTENT_SECTIONS) {
    map[sec.sectionKey] = {
      id: `default-${sec.sectionKey}`,
      sectionKey: sec.sectionKey,
      title: sec.title,
      subtitle: sec.subtitle,
      body: sec.body,
      metadataJson: sec.metadataJson,
      isActive: true,
      updatedByAdminId: null,
      createdAt: now,
      updatedAt: now,
    };
  }
  return map;
}

function getDefaultServicesList(): Array<typeof services.$inferSelect> {
  const now = new Date().toISOString();
  return DEFAULT_SERVICES.map((s) => ({
    id: `default-${s.slug}`,
    title: s.title,
    slug: s.slug,
    shortDescription: s.shortDescription,
    longDescription: s.longDescription,
    iconName: s.iconName,
    imageUrl: null,
    isActive: true,
    sortOrder: s.sortOrder,
    deletedAt: null,
    createdAt: now,
    updatedAt: now,
  }));
}

export async function getPublicSettings(): Promise<SettingsMap> {
  try {
    const db = getDb();
    const rows = await db
      .select({ key: websiteSettings.key, value: websiteSettings.value })
      .from(websiteSettings);
    if (rows.length === 0) return getDefaultSettingsMap();
    const map: SettingsMap = {};
    for (const row of rows) {
      map[row.key] = row.value;
    }
    return map;
  } catch (err) {
    console.warn("getPublicSettings DB fallback active:", err);
    return getDefaultSettingsMap();
  }
}

export async function getContentSection(sectionKey: string) {
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(contentSections)
      .where(
        and(
          eq(contentSections.sectionKey, sectionKey),
          eq(contentSections.isActive, true),
        ),
      )
      .limit(1);
    return rows[0] ?? getDefaultSectionsMap()[sectionKey] ?? null;
  } catch (err) {
    console.warn("getContentSection DB fallback active:", err);
    return getDefaultSectionsMap()[sectionKey] ?? null;
  }
}

export async function getAllActiveContentSections() {
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(contentSections)
      .where(eq(contentSections.isActive, true));
    if (rows.length === 0) return getDefaultSectionsMap();
    const map: Record<string, (typeof rows)[number]> = {};
    for (const r of rows) {
      map[r.sectionKey] = r;
    }
    return map;
  } catch (err) {
    console.warn("getAllActiveContentSections DB fallback active:", err);
    return getDefaultSectionsMap();
  }
}

export async function getActiveServices() {
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(services)
      .where(and(eq(services.isActive, true), isNull(services.deletedAt)))
      .orderBy(asc(services.sortOrder), asc(services.createdAt));
    return rows.length > 0 ? rows : getDefaultServicesList();
  } catch (err) {
    console.warn("getActiveServices DB fallback active:", err);
    return getDefaultServicesList();
  }
}

export async function getServiceBySlug(slug: string) {
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(services)
      .where(
        and(
          eq(services.slug, slug),
          eq(services.isActive, true),
          isNull(services.deletedAt),
        ),
      )
      .limit(1);
    return (
      rows[0] ??
      getDefaultServicesList().find((s) => s.slug === slug) ??
      null
    );
  } catch (err) {
    console.warn("getServiceBySlug DB fallback active:", err);
    return getDefaultServicesList().find((s) => s.slug === slug) ?? null;
  }
}

export async function getActivePlans() {
  try {
    const db = getDb();
    return await db
      .select()
      .from(membershipPlans)
      .where(
        and(
          eq(membershipPlans.isActive, true),
          isNull(membershipPlans.deletedAt),
        ),
      )
      .orderBy(asc(membershipPlans.sortOrder), asc(membershipPlans.pricePaise));
  } catch (err) {
    console.warn("getActivePlans DB fallback active:", err);
    return [];
  }
}

export async function getActiveTrainers() {
  try {
    const db = getDb();
    return await db
      .select()
      .from(trainers)
      .where(and(eq(trainers.isActive, true), isNull(trainers.deletedAt)))
      .orderBy(asc(trainers.sortOrder), asc(trainers.createdAt));
  } catch (err) {
    console.warn("getActiveTrainers DB fallback active:", err);
    return [];
  }
}

export async function getActiveGalleryItems() {
  try {
    const db = getDb();
    return await db
      .select()
      .from(galleryItems)
      .where(
        and(eq(galleryItems.isActive, true), isNull(galleryItems.deletedAt)),
      )
      .orderBy(asc(galleryItems.sortOrder), desc(galleryItems.createdAt));
  } catch (err) {
    console.warn("getActiveGalleryItems DB fallback active:", err);
    return [];
  }
}

export async function getApprovedTestimonials() {
  try {
    const db = getDb();
    return await db
      .select()
      .from(testimonials)
      .where(
        and(
          eq(testimonials.isApproved, true),
          eq(testimonials.hasConsent, true),
          eq(testimonials.isActive, true),
          isNull(testimonials.deletedAt),
        ),
      )
      .orderBy(asc(testimonials.sortOrder), desc(testimonials.createdAt));
  } catch (err) {
    console.warn("getApprovedTestimonials DB fallback active:", err);
    return [];
  }
}

export async function getLegalPageBySlug(slug: string) {
  try {
    const db = getDb();
    const rows = await db
      .select()
      .from(legalPages)
      .where(eq(legalPages.slug, slug))
      .limit(1);
    if (rows[0]) return rows[0];
  } catch (err) {
    console.warn("getLegalPageBySlug DB fallback active:", err);
  }
  const fallback = DEFAULT_LEGAL_PAGES.find((p) => p.slug === slug);
  if (!fallback) return null;
  const now = new Date().toISOString();
  return {
    slug: fallback.slug,
    title: fallback.title,
    contentMarkdown: fallback.contentMarkdown,
    updatedByAdminId: null,
    createdAt: now,
    updatedAt: now,
  };
}
