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

import {
  DEFAULT_CONTENT_SECTIONS,
  DEFAULT_LEGAL_PAGES,
  DEFAULT_SERVICES,
  DEFAULT_WEBSITE_SETTINGS,
} from "./defaults";

export {
  DEFAULT_CONTENT_SECTIONS,
  DEFAULT_LEGAL_PAGES,
  DEFAULT_SERVICES,
  DEFAULT_WEBSITE_SETTINGS,
};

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
