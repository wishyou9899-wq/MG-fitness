import { sql } from "drizzle-orm";
import { check, index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { admins } from "./auth";
import { generateId, timestampColumns } from "./helpers";
import { members } from "./members";

export const GALLERY_CATEGORIES = [
  "equipment",
  "workouts",
  "transformations",
  "events",
] as const;
export const GALLERY_TYPES = ["image", "video"] as const;
export const ENQUIRY_SOURCES = [
  "website_contact",
  "whatsapp",
  "plans_page",
  "join_page",
  "trial_page",
] as const;
export const ENQUIRY_STATUSES = [
  "new",
  "contacted",
  "follow_up",
  "converted",
  "lost",
] as const;
export const TRIAL_STATUSES = [
  "pending",
  "confirmed",
  "completed",
  "no_show",
  "cancelled",
] as const;

export const services = sqliteTable(
  "services",
  {
    id: text("id").primaryKey().$defaultFn(generateId),
    title: text("title").notNull(),
    slug: text("slug").notNull().unique(),
    shortDescription: text("short_description").notNull(),
    longDescription: text("long_description").notNull(),
    iconName: text("icon_name").notNull().default("Dumbbell"),
    imageUrl: text("image_url"),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    deletedAt: text("deleted_at"),
    ...timestampColumns,
  },
  (table) => [index("services_active_sort_idx").on(table.isActive, table.sortOrder)],
);

export const trainers = sqliteTable(
  "trainers",
  {
    id: text("id").primaryKey().$defaultFn(generateId),
    name: text("name").notNull(),
    photoUrl: text("photo_url"),
    specialization: text("specialization").notNull(),
    experienceYears: integer("experience_years").notNull().default(1),
    bio: text("bio").notNull(),
    certifications: text("certifications"),
    contactPhone: text("contact_phone"),
    hasPhotoConsent: integer("has_photo_consent", { mode: "boolean" })
      .notNull()
      .default(false),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    deletedAt: text("deleted_at"),
    ...timestampColumns,
  },
  (table) => [index("trainers_active_sort_idx").on(table.isActive, table.sortOrder)],
);

export const galleryItems = sqliteTable(
  "gallery_items",
  {
    id: text("id").primaryKey().$defaultFn(generateId),
    type: text("type", { enum: GALLERY_TYPES }).notNull().default("image"),
    cloudinaryPublicId: text("cloudinary_public_id"),
    secureUrl: text("secure_url").notNull(),
    width: integer("width"),
    height: integer("height"),
    durationSeconds: integer("duration_seconds"),
    caption: text("caption").notNull().default(""),
    altText: text("alt_text").notNull(),
    category: text("category", { enum: GALLERY_CATEGORIES })
      .notNull()
      .default("equipment"),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    deletedAt: text("deleted_at"),
    ...timestampColumns,
  },
  (table) => [
    check(
      "gallery_type_check",
      sql`${table.type} IN ('image', 'video')`,
    ),
    check(
      "gallery_category_check",
      sql`${table.category} IN ('equipment', 'workouts', 'transformations', 'events')`,
    ),
    index("gallery_active_sort_idx").on(table.isActive, table.sortOrder),
  ],
);

export const testimonials = sqliteTable(
  "testimonials",
  {
    id: text("id").primaryKey().$defaultFn(generateId),
    displayName: text("display_name").notNull(),
    photoUrl: text("photo_url"),
    quote: text("quote").notNull(),
    rating: integer("rating"),
    source: text("source").notNull(),
    hasConsent: integer("has_consent", { mode: "boolean" })
      .notNull()
      .default(false),
    consentDate: text("consent_date"),
    isApproved: integer("is_approved", { mode: "boolean" })
      .notNull()
      .default(false),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    deletedAt: text("deleted_at"),
    ...timestampColumns,
  },
  (table) => [
    index("testimonials_approved_idx").on(
      table.isApproved,
      table.isActive,
      table.sortOrder,
    ),
  ],
);

export const enquiries = sqliteTable(
  "enquiries",
  {
    id: text("id").primaryKey().$defaultFn(generateId),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    email: text("email"),
    message: text("message").notNull(),
    source: text("source", { enum: ENQUIRY_SOURCES })
      .notNull()
      .default("website_contact"),
    sourcePage: text("source_page").notNull().default("/contact"),
    status: text("status", { enum: ENQUIRY_STATUSES }).notNull().default("new"),
    assignedAdminId: text("assigned_admin_id").references(() => admins.id, {
      onDelete: "set null",
    }),
    convertedMemberId: text("converted_member_id").references(() => members.id, {
      onDelete: "set null",
    }),
    ...timestampColumns,
  },
  (table) => [
    check(
      "enquiries_status_check",
      sql`${table.status} IN ('new', 'contacted', 'follow_up', 'converted', 'lost')`,
    ),
    index("enquiries_status_created_idx").on(table.status, table.createdAt),
  ],
);

export const enquiryNotes = sqliteTable(
  "enquiry_notes",
  {
    id: text("id").primaryKey().$defaultFn(generateId),
    enquiryId: text("enquiry_id")
      .notNull()
      .references(() => enquiries.id, { onDelete: "cascade" }),
    authorAdminId: text("author_admin_id").references(() => admins.id, {
      onDelete: "set null",
    }),
    note: text("note").notNull(),
    ...timestampColumns,
  },
  (table) => [index("enquiry_notes_enquiry_idx").on(table.enquiryId)],
);

export const trialBookings = sqliteTable(
  "trial_bookings",
  {
    id: text("id").primaryKey().$defaultFn(generateId),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    email: text("email"),
    preferredDate: text("preferred_date").notNull(),
    preferredSlot: text("preferred_slot").notNull(),
    fitnessGoal: text("fitness_goal").notNull(),
    notes: text("notes"),
    status: text("status", { enum: TRIAL_STATUSES }).notNull().default("pending"),
    assignedAdminId: text("assigned_admin_id").references(() => admins.id, {
      onDelete: "set null",
    }),
    convertedMemberId: text("converted_member_id").references(() => members.id, {
      onDelete: "set null",
    }),
    ...timestampColumns,
  },
  (table) => [
    check(
      "trial_bookings_status_check",
      sql`${table.status} IN ('pending', 'confirmed', 'completed', 'no_show', 'cancelled')`,
    ),
    index("trial_bookings_date_idx").on(table.preferredDate, table.status),
  ],
);

export const websiteSettings = sqliteTable("website_settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default(""),
  valueType: text("value_type", {
    enum: ["string", "json", "boolean", "number"],
  })
    .notNull()
    .default("string"),
  category: text("category").notNull().default("general"),
  label: text("label").notNull(),
  isRequired: integer("is_required", { mode: "boolean" })
    .notNull()
    .default(false),
  updatedByAdminId: text("updated_by_admin_id").references(() => admins.id, {
    onDelete: "set null",
  }),
  ...timestampColumns,
});

export const contentSections = sqliteTable("content_sections", {
  id: text("id").primaryKey().$defaultFn(generateId),
  sectionKey: text("section_key").notNull().unique(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull().default(""),
  body: text("body").notNull().default(""),
  metadataJson: text("metadata_json").notNull().default("{}"),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  updatedByAdminId: text("updated_by_admin_id").references(() => admins.id, {
    onDelete: "set null",
  }),
  ...timestampColumns,
});

export const legalPages = sqliteTable("legal_pages", {
  slug: text("slug").primaryKey(),
  title: text("title").notNull(),
  contentMarkdown: text("content_markdown").notNull(),
  updatedByAdminId: text("updated_by_admin_id").references(() => admins.id, {
    onDelete: "set null",
  }),
  ...timestampColumns,
});
