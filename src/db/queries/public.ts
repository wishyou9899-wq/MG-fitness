import { and, asc, desc, eq, isNull } from "drizzle-orm";
import { getDb } from "@/db";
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

export async function getPublicSettings(): Promise<SettingsMap> {
  const db = getDb();
  const rows = await db
    .select({ key: websiteSettings.key, value: websiteSettings.value })
    .from(websiteSettings);
  const map: SettingsMap = {};
  for (const row of rows) {
    map[row.key] = row.value;
  }
  return map;
}

export async function getContentSection(sectionKey: string) {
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
  return rows[0] ?? null;
}

export async function getAllActiveContentSections() {
  const db = getDb();
  const rows = await db
    .select()
    .from(contentSections)
    .where(eq(contentSections.isActive, true));
  const map: Record<string, (typeof rows)[number]> = {};
  for (const r of rows) {
    map[r.sectionKey] = r;
  }
  return map;
}

export async function getActiveServices() {
  const db = getDb();
  return db
    .select()
    .from(services)
    .where(and(eq(services.isActive, true), isNull(services.deletedAt)))
    .orderBy(asc(services.sortOrder), asc(services.createdAt));
}

export async function getServiceBySlug(slug: string) {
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
  return rows[0] ?? null;
}

export async function getActivePlans() {
  const db = getDb();
  return db
    .select()
    .from(membershipPlans)
    .where(
      and(eq(membershipPlans.isActive, true), isNull(membershipPlans.deletedAt)),
    )
    .orderBy(asc(membershipPlans.sortOrder), asc(membershipPlans.pricePaise));
}

export async function getActiveTrainers() {
  const db = getDb();
  return db
    .select()
    .from(trainers)
    .where(and(eq(trainers.isActive, true), isNull(trainers.deletedAt)))
    .orderBy(asc(trainers.sortOrder), asc(trainers.createdAt));
}

export async function getActiveGalleryItems() {
  const db = getDb();
  return db
    .select()
    .from(galleryItems)
    .where(and(eq(galleryItems.isActive, true), isNull(galleryItems.deletedAt)))
    .orderBy(asc(galleryItems.sortOrder), desc(galleryItems.createdAt));
}

export async function getApprovedTestimonials() {
  const db = getDb();
  return db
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
}

export async function getLegalPageBySlug(slug: string) {
  const db = getDb();
  const rows = await db
    .select()
    .from(legalPages)
    .where(eq(legalPages.slug, slug))
    .limit(1);
  return rows[0] ?? null;
}
