import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { createDatabase, type AppDatabase } from "./index";
import {
  admins,
  contentSections,
  legalPages,
  services,
  websiteSettings,
} from "./schema";

export const DEFAULT_WEBSITE_SETTINGS = [
  {
    key: "gym_name",
    value: "MG Fitness GYM",
    valueType: "string" as const,
    category: "brand",
    label: "Gym Name",
    isRequired: true,
  },
  {
    key: "tagline",
    value: "Strength, Conditioning & Personal Training Near LPU",
    valueType: "string" as const,
    category: "brand",
    label: "Brand Tagline",
    isRequired: true,
  },
  {
    key: "full_address",
    value: "",
    valueType: "string" as const,
    category: "contact",
    label: "Full Postal Address (Law Gate, Phagwara)",
    isRequired: true,
  },
  {
    key: "google_maps_url",
    value: "",
    valueType: "string" as const,
    category: "contact",
    label: "Google Maps Place URL",
    isRequired: true,
  },
  {
    key: "phone_number",
    value: "",
    valueType: "string" as const,
    category: "contact",
    label: "Verified Phone Number (+91)",
    isRequired: true,
  },
  {
    key: "whatsapp_number",
    value: "",
    valueType: "string" as const,
    category: "contact",
    label: "Verified WhatsApp Number (91XXXXXXXXXX)",
    isRequired: true,
  },
  {
    key: "contact_email",
    value: "",
    valueType: "string" as const,
    category: "contact",
    label: "Gym Contact Email",
    isRequired: true,
  },
  {
    key: "opening_hours",
    value: "",
    valueType: "string" as const,
    category: "hours",
    label: "Opening Hours (Mon–Sun & Ladies Slots)",
    isRequired: true,
  },
  {
    key: "instagram_url",
    value: "",
    valueType: "string" as const,
    category: "social",
    label: "Instagram URL",
    isRequired: false,
  },
  {
    key: "facebook_url",
    value: "",
    valueType: "string" as const,
    category: "social",
    label: "Facebook URL",
    isRequired: false,
  },
  {
    key: "youtube_url",
    value: "",
    valueType: "string" as const,
    category: "social",
    label: "YouTube URL",
    isRequired: false,
  },
  {
    key: "gstin",
    value: "",
    valueType: "string" as const,
    category: "business",
    label: "GSTIN (Optional)",
    isRequired: false,
  },
  {
    key: "renew_active_from_end",
    value: "true",
    valueType: "boolean" as const,
    category: "membership",
    label: "Extend active membership from current end date on renewal",
    isRequired: false,
  },
];

export const DEFAULT_CONTENT_SECTIONS = [
  {
    sectionKey: "hero",
    title: "Train Heavy. Stay Consistent.",
    subtitle: "MG Fitness GYM — Law Gate, Phagwara (Near LPU)",
    body: "Focused strength training, cardio conditioning, and practical coaching built for LPU students, local residents, and working professionals.",
    metadataJson: JSON.stringify({
      badge: "Law Gate, Phagwara · Near LPU",
      primaryCta: "Join MG Fitness",
      secondaryCta: "Book Free Trial",
    }),
  },
  {
    sectionKey: "about",
    title: "Built for Real Training in Law Gate",
    subtitle: "No hype, no clutter — reliable equipment and consistent guidance.",
    body: "MG Fitness GYM serves the Law Gate and Lovely Professional University community with dedicated free-weight zones, compound strength stations, cardio equipment, and flexible timings around college and work schedules.",
    metadataJson: JSON.stringify({
      mission:
        "Provide a clean, supportive, and disciplined training floor where beginners feel welcome and experienced lifters can progress safely.",
      vision:
        "Be Law Gate's most dependable neighborhood strength and fitness hub through honest coaching and well-maintained facilities.",
      facilities: [
        "Free weights, dumbbells, Olympic barbells & squat racks",
        "Strength machines for full-body hypertrophy and progression",
        "Cardio deck with treadmills, bikes, and conditioning space",
        "Dedicated stretching and functional warm-up area",
        "Clean changing area and drinking water station",
      ],
    }),
  },
  {
    sectionKey: "why_choose_us",
    title: "Why Train at MG Fitness GYM",
    subtitle: "Designed around consistency for students and residents.",
    body: "Convenient access from Law Gate & LPU, practical coaching support, clean floor standards, and transparent membership options managed directly by the gym team.",
    metadataJson: JSON.stringify({
      pillars: [
        {
          title: "Near LPU & Law Gate",
          description:
            "Easy daily commute for students and local residents so workouts fit around classes and shifts.",
        },
        {
          title: "Complete Strength & Cardio Floor",
          description:
            "Structured free weights, resistance machines, and cardio equipment for strength, fat loss, and general fitness.",
        },
        {
          title: "Direct Floor Guidance",
          description:
            "Form check-ins, beginner orientation, and optional personal coaching tailored to your goal.",
        },
        {
          title: "QR Entry & Fast Reception",
          description:
            "Each registered member receives a unique QR pass for quick check-in at the desk.",
        },
      ],
    }),
  },
  {
    sectionKey: "seo_home",
    title: "MG Fitness GYM | Gym in Law Gate, Phagwara (Near LPU)",
    subtitle: "",
    body: "Strength training, cardio, personal training, and flexible gym memberships at MG Fitness GYM in Law Gate, Phagwara near Lovely Professional University (LPU).",
    metadataJson: "{}",
  },
];

export const DEFAULT_SERVICES = [
  {
    title: "Weight Training",
    slug: "weight-training",
    shortDescription:
      "Structured free-weight and machine resistance training for balanced muscular development.",
    longDescription:
      "Build foundational strength and lean muscle using dumbbells, Olympic barbells, plates, and guided cable/plate-loaded machines. Suitable for beginners learning technique and experienced lifters running progressive overload splits.",
    iconName: "Dumbbell",
    sortOrder: 1,
  },
  {
    title: "Strength Training",
    slug: "strength-training",
    shortDescription:
      "Compound lifts, progressive overload programming, and athletic power development.",
    longDescription:
      "Focus on squats, deadlifts, presses, and rows with stable racks and heavy iron. Designed to improve raw strength, joint stability, and measurable weekly performance.",
    iconName: "Flame",
    sortOrder: 2,
  },
  {
    title: "Cardio & Conditioning",
    slug: "cardio-conditioning",
    shortDescription:
      "Endurance, heart-health, and calorie-burn sessions on maintained cardio stations.",
    longDescription:
      "Combine steady-state cardio and interval conditioning to boost stamina, support fat-loss goals, and complement your lifting routine.",
    iconName: "HeartPulse",
    sortOrder: 3,
  },
  {
    title: "Personal Training",
    slug: "personal-training",
    shortDescription:
      "1-on-1 coaching, form correction, and goal-specific accountability.",
    longDescription:
      "Work directly with a dedicated coach for custom workout splits, safe lifting mechanics, progression tracking, and consistent accountability.",
    iconName: "UserCheck",
    sortOrder: 4,
  },
  {
    title: "Weight Loss Coaching",
    slug: "weight-loss",
    shortDescription:
      "Sustainable fat-loss training combining resistance work and metabolic conditioning.",
    longDescription:
      "Preserve lean muscle while creating sustainable energy expenditure through structured resistance circuits, cardio progression, and habit consistency.",
    iconName: "TrendingDown",
    sortOrder: 5,
  },
  {
    title: "Muscle Building",
    slug: "muscle-building",
    shortDescription:
      "Hypertrophy-focused programming for size, symmetry, and recovery.",
    longDescription:
      "Targeted volume, exercise selection, and progressive tension across push/pull/legs or upper/lower splits to build muscle efficiently.",
    iconName: "Zap",
    sortOrder: 6,
  },
  {
    title: "General Fitness",
    slug: "general-fitness",
    shortDescription:
      "Daily mobility, posture, energy, and overall health for students and professionals.",
    longDescription:
      "Stay active, build core strength, reduce desk or study stiffness, and maintain year-round energy with balanced workouts.",
    iconName: "Activity",
    sortOrder: 7,
  },
];

export const DEFAULT_LEGAL_PAGES = [
  {
    slug: "privacy",
    title: "Privacy Policy (DPDPA 2023 Aligned)",
    contentMarkdown: `# Privacy Policy

MG Fitness GYM collects only the personal details you voluntarily provide when submitting an enquiry, booking a free trial, registering for membership, or checking in at the gym.

## Data We Collect & Purpose
- **Contact & Identity Details:** Name, +91 phone number, and optional email to respond to enquiries, confirm trials, and manage active memberships.
- **Emergency & Health Notes:** Collected only during member registration for floor safety.
- **Attendance Records:** Member entry QR check-in timestamps for membership verification.

## Retention & Your Rights (DPDPA 2023)
Your personal data is retained only as long as needed for active membership management or legal compliance. You may request access, correction, or deletion of your personal data by contacting the gym management directly via the Contact page.`,
  },
  {
    slug: "terms",
    title: "Terms & Conditions",
    contentMarkdown: `# Terms & Conditions

1. Gym access is granted strictly to registered members with an active membership and valid member QR pass.
2. Memberships are non-transferable.
3. MG Fitness GYM reserves the right to update operating hours, maintenance schedules, and safety policies with prior notice.
4. Online payment features are currently disabled; membership dues are settled directly at the gym reception.`,
  },
  {
    slug: "gym-rules",
    title: "Gym Floor Rules & Etiquette",
    contentMarkdown: `# Gym Rules & Etiquette

- Carry clean indoor athletic shoes and a personal workout towel.
- Re-rack all dumbbells, barbells, and weight plates after each set.
- Use collars on Olympic barbells and ask a trainer for a spot on heavy lifts.
- Respect equipment sharing during peak student hours.
- Keep your MG Fitness GYM member QR code ready for entry check-in.`,
  },
];

export async function seedDatabase(
  db: AppDatabase,
  options?: {
    firstAdminEmail?: string;
    firstAdminPassword?: string;
  },
): Promise<{ adminCreated: boolean }> {
  let adminCreated = false;

  const email = (
    options?.firstAdminEmail ||
    process.env.FIRST_ADMIN_EMAIL ||
    ""
  )
    .trim()
    .toLowerCase();
  const password =
    options?.firstAdminPassword || process.env.FIRST_ADMIN_PASSWORD || "";

  if (email && password) {
    const existing = await db
      .select({ id: admins.id })
      .from(admins)
      .where(eq(admins.email, email))
      .limit(1);

    if (existing.length === 0) {
      const passwordHash = await bcrypt.hash(password, 12);
      await db.insert(admins).values({
        name: "MG Fitness Owner",
        email,
        passwordHash,
        role: "owner",
        isActive: true,
      });
      adminCreated = true;
    }
  }

  for (const setting of DEFAULT_WEBSITE_SETTINGS) {
    await db
      .insert(websiteSettings)
      .values(setting)
      .onConflictDoNothing({ target: websiteSettings.key });
  }

  for (const section of DEFAULT_CONTENT_SECTIONS) {
    await db
      .insert(contentSections)
      .values(section)
      .onConflictDoNothing({ target: contentSections.sectionKey });
  }

  for (const service of DEFAULT_SERVICES) {
    await db
      .insert(services)
      .values(service)
      .onConflictDoNothing({ target: services.slug });
  }

  for (const page of DEFAULT_LEGAL_PAGES) {
    await db
      .insert(legalPages)
      .values(page)
      .onConflictDoNothing({ target: legalPages.slug });
  }

  return { adminCreated };
}

const isDirectRun =
  typeof process !== "undefined" && process.argv[1]?.endsWith("seed.ts");

if (isDirectRun) {
  try {
    process.loadEnvFile?.(".env.local");
  } catch {
    // .env.local optional when env vars are already set
  }
  const url = process.env.TURSO_DATABASE_URL || "file:./local.db";
  const authToken = process.env.TURSO_AUTH_TOKEN;
  const { client, db } = createDatabase(url, authToken);
  seedDatabase(db)
    .then((res) => {
      console.log("Seed complete.", res);
      client.close();
      process.exit(0);
    })
    .catch((err) => {
      console.error("Seed failed:", err);
      client.close();
      process.exit(1);
    });
}
