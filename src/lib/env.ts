import { z } from "zod";

const emptyToUndefined = (val: unknown) =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

const optionalString = z.preprocess(emptyToUndefined, z.string().min(1).optional());
const optionalUrl = z.preprocess(emptyToUndefined, z.url().optional());
const optionalEmail = z.preprocess(emptyToUndefined, z.email().optional());

function getDefaultSiteUrl(): string {
  const vercelHost =
    process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL ||
    process.env.NEXT_PUBLIC_VERCEL_URL ||
    process.env.VERCEL_URL;
  if (vercelHost && vercelHost.trim().length > 0) {
    return vercelHost.startsWith("http") ? vercelHost : `https://${vercelHost}`;
  }
  return "http://localhost:3000";
}

export const clientEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.preprocess(
    emptyToUndefined,
    z.url().default(getDefaultSiteUrl),
  ),
  NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: optionalString,
  // Deferred until online payment feature is enabled
  NEXT_PUBLIC_RAZORPAY_KEY_ID: optionalString,
});

export const serverEnvSchema = clientEnvSchema
  .extend({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    TURSO_DATABASE_URL: z.preprocess(
      emptyToUndefined,
      z.string().min(1).default("file:./local.db"),
    ),
    TURSO_AUTH_TOKEN: optionalString,
    AUTH_SECRET: z.preprocess(
      emptyToUndefined,
      z.string().min(32, { error: "AUTH_SECRET must be at least 32 characters" }).optional(),
    ),
    FIRST_ADMIN_EMAIL: optionalEmail,
    FIRST_ADMIN_PASSWORD: optionalString,
    CLOUDINARY_CLOUD_NAME: optionalString,
    CLOUDINARY_API_KEY: optionalString,
    CLOUDINARY_API_SECRET: optionalString,
    RESEND_API_KEY: optionalString,
    EMAIL_FROM: optionalString,
    OWNER_NOTIFICATION_EMAIL: optionalEmail,
    CRON_SECRET: optionalString,
    // Deferred Razorpay server keys
    RAZORPAY_KEY_ID: optionalString,
    RAZORPAY_KEY_SECRET: optionalString,
    RAZORPAY_WEBHOOK_SECRET: optionalString,
    SENTRY_DSN: optionalUrl,
    TURNSTILE_SITE_KEY: optionalString,
    TURNSTILE_SECRET_KEY: optionalString,
  })
  .superRefine((env, ctx) => {
    const isRemoteTurso =
      env.TURSO_DATABASE_URL.startsWith("libsql://") ||
      env.TURSO_DATABASE_URL.startsWith("https://");

    if (isRemoteTurso && !env.TURSO_AUTH_TOKEN) {
      ctx.addIssue({
        code: "custom",
        path: ["TURSO_AUTH_TOKEN"],
        message: "TURSO_AUTH_TOKEN is required when TURSO_DATABASE_URL is a remote Turso URL.",
      });
    }

    const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";
    if (env.NODE_ENV === "production" && !isBuildPhase) {
      if (!env.AUTH_SECRET) {
        ctx.addIssue({
          code: "custom",
          path: ["AUTH_SECRET"],
          message: "AUTH_SECRET is required in production.",
        });
      }
      if (env.TURSO_DATABASE_URL.startsWith("file:")) {
        ctx.addIssue({
          code: "custom",
          path: ["TURSO_DATABASE_URL"],
          message: "Local file: SQLite is not permitted in production; configure Turso Cloud.",
        });
      }
    }
  });

export type ClientEnv = z.infer<typeof clientEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function parseClientEnv(
  raw: Record<string, string | undefined> = {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    NEXT_PUBLIC_RAZORPAY_KEY_ID: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
  },
): ClientEnv {
  const parsed = clientEnvSchema.safeParse(raw);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid client environment configuration: ${details}`);
  }
  return parsed.data;
}

export function parseServerEnv(
  raw: Record<string, string | undefined> = process.env as Record<string, string | undefined>,
): ServerEnv {
  if (typeof window !== "undefined") {
    throw new Error("parseServerEnv() must never be called in a browser environment.");
  }
  const parsed = serverEnvSchema.safeParse(raw);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid server environment configuration: ${details}`);
  }
  return parsed.data;
}

export const clientEnv = parseClientEnv();

let cachedServerEnv: ServerEnv | null = null;

export function getServerEnv(): ServerEnv {
  if (cachedServerEnv) return cachedServerEnv;
  cachedServerEnv = parseServerEnv();
  return cachedServerEnv;
}
