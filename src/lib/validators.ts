import { z } from "zod";

/**
 * Normalize Indian mobile numbers to +91XXXXXXXXXX.
 * Accepts 10 digits, 0XXXXXXXXXX, 91XXXXXXXXXX, or +91XXXXXXXXXX.
 */
export function normalizeIndianPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  let tenDigits = "";
  if (digits.length === 10) {
    tenDigits = digits;
  } else if (digits.length === 11 && digits.startsWith("0")) {
    tenDigits = digits.slice(1);
  } else if (digits.length === 12 && digits.startsWith("91")) {
    tenDigits = digits.slice(2);
  } else {
    return null;
  }
  if (!/^[6-9]\d{9}$/.test(tenDigits)) {
    return null;
  }
  return `+91${tenDigits}`;
}

export const indianPhoneSchema = z
  .string({ error: "Phone number is required" })
  .trim()
  .transform((val, ctx) => {
    const normalized = normalizeIndianPhone(val);
    if (!normalized) {
      ctx.addIssue({
        code: "custom",
        message: "Enter a valid 10-digit Indian mobile number (+91)",
      });
      return z.NEVER;
    }
    return normalized;
  });

export const optionalEmailSchema = z
  .string()
  .trim()
  .optional()
  .transform((v) => (v && v.length > 0 ? v.toLowerCase() : undefined))
  .refine((v) => !v || z.email().safeParse(v).success, {
    error: "Enter a valid email address",
  });

export const adminLoginSchema = z.object({
  email: z.email({ error: "Enter a valid admin email" }).transform((s) => s.trim().toLowerCase()),
  password: z.string().min(1, { error: "Password is required" }),
});

export const createAdminSchema = z.object({
  name: z.string().trim().min(2, { error: "Name is required" }).max(80),
  email: z.email({ error: "Valid email required" }).transform((s) => s.trim().toLowerCase()),
  password: z
    .string()
    .min(10, { error: "Password must be at least 10 characters" })
    .regex(/[A-Za-z]/, { error: "Password must include a letter" })
    .regex(/[0-9!@#$%^&*]/, { error: "Password must include a number or symbol" }),
  role: z.enum(["owner", "manager", "staff"]),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, { error: "Current password is required" }),
  newPassword: z
    .string()
    .min(10, { error: "New password must be at least 10 characters" })
    .regex(/[A-Za-z]/, { error: "Must include a letter" })
    .regex(/[0-9!@#$%^&*]/, { error: "Must include a number or symbol" }),
});

export const enquiryInputSchema = z.object({
  name: z.string().trim().min(2, { error: "Name is required" }).max(100),
  phone: indianPhoneSchema,
  email: optionalEmailSchema,
  message: z.string().trim().min(5, { error: "Please enter a brief message" }).max(1500),
  source: z
    .enum(["website_contact", "whatsapp", "plans_page", "join_page", "trial_page"])
    .default("website_contact"),
  sourcePage: z.string().trim().max(120).default("/contact"),
  website: z.string().max(0).optional(), // honeypot
});

export const trialBookingInputSchema = z.object({
  name: z.string().trim().min(2, { error: "Name is required" }).max(100),
  phone: indianPhoneSchema,
  email: optionalEmailSchema,
  preferredDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, { error: "Select a valid date (YYYY-MM-DD)" }),
  preferredSlot: z.string().trim().min(2, { error: "Choose a preferred time slot" }).max(80),
  fitnessGoal: z.string().trim().min(2, { error: "Select or enter your fitness goal" }).max(120),
  notes: z.string().trim().max(800).optional(),
  website: z.string().max(0).optional(), // honeypot
});

export const publicJoinInputSchema = z.object({
  fullName: z.string().trim().min(2, { error: "Full name is required" }).max(100),
  phone: indianPhoneSchema,
  email: optionalEmailSchema,
  planId: z.string().trim().optional(),
  emergencyContactName: z.string().trim().max(100).optional(),
  emergencyContactPhone: z.string().trim().max(25).optional(),
  healthNotes: z.string().trim().max(800).optional(),
  consentAccepted: z.literal(true, {
    error: "Please accept the terms and privacy policy to continue",
  }),
  website: z.string().max(0).optional(), // honeypot
});

export const serviceInputSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2, { error: "Title is required" }).max(100),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, { error: "Slug may only contain lowercase letters, numbers, and hyphens" }),
  shortDescription: z.string().trim().min(10).max(300),
  longDescription: z.string().trim().min(20).max(4000),
  iconName: z.string().trim().min(1).max(40).default("Dumbbell"),
  imageUrl: z.string().trim().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

export const planInputSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, { error: "Plan name is required" }).max(100),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, { error: "Slug must be lowercase alphanumeric with hyphens" }),
  description: z.string().trim().max(500).default(""),
  priceRupees: z.number().min(0, { error: "Price cannot be negative" }),
  admissionFeeRupees: z.number().min(0).default(0),
  durationValue: z.number().int().min(1).max(365),
  durationUnit: z.enum(["days", "months"]),
  planType: z.enum(["monthly", "quarterly", "half_yearly", "annual", "custom"]),
  features: z.array(z.string().trim().min(1)).default([]),
  badge: z.string().trim().max(40).optional(),
  isStudentOffer: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

export const trainerInputSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2).max(100),
  photoUrl: z.string().trim().optional(),
  specialization: z.string().trim().min(2).max(160),
  experienceYears: z.number().int().min(0).max(60),
  bio: z.string().trim().min(10).max(2000),
  certifications: z.string().trim().max(400).optional(),
  contactPhone: z.string().trim().max(25).optional(),
  hasPhotoConsent: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

export const galleryInputSchema = z.object({
  id: z.string().optional(),
  type: z.enum(["image", "video"]).default("image"),
  cloudinaryPublicId: z.string().trim().optional(),
  secureUrl: z.string().trim().min(1, { error: "Media URL is required" }),
  caption: z.string().trim().max(300).default(""),
  altText: z.string().trim().min(3, { error: "Alt text is required for accessibility" }).max(300),
  category: z.enum(["equipment", "workouts", "transformations", "events"]).default("equipment"),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

export const testimonialInputSchema = z.object({
  id: z.string().optional(),
  displayName: z.string().trim().min(2).max(100),
  photoUrl: z.string().trim().optional(),
  quote: z.string().trim().min(10).max(1000),
  rating: z.number().int().min(1).max(5).optional(),
  source: z.string().trim().min(2).max(120),
  hasConsent: z.boolean(),
  consentDate: z.string().trim().optional(),
  isApproved: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

export const memberRegistrationSchema = z.object({
  id: z.string().optional(),
  fullName: z.string().trim().min(2, { error: "Full name is required" }).max(100),
  phone: indianPhoneSchema,
  email: optionalEmailSchema,
  gender: z.string().trim().max(30).optional(),
  address: z.string().trim().max(300).optional(),
  emergencyContactName: z.string().trim().max(100).optional(),
  emergencyContactPhone: z.string().trim().max(25).optional(),
  healthNotes: z.string().trim().max(800).optional(),
  notes: z.string().trim().max(1000).optional(),
  planId: z.string().trim().optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  membershipStatus: z.enum(["pending", "active"]).default("active"),
});

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
