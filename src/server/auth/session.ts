import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { getDb, type AppDatabase } from "@/db";
import { admins, adminSessions, type AdminRole } from "@/db/schema";
import { getServerEnv } from "@/lib/env";

export const SESSION_COOKIE_NAME = "mg_admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days absolute
const SESSION_IDLE_MS = 24 * 60 * 60 * 1000; // 24 hours idle
const MAX_FAILED_LOGINS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

export interface AdminActor {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  sessionId: string;
}

export class AuthError extends Error {
  readonly status: 401 | 403;
  constructor(message: string, status: 401 | 403 = 401) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}

function getSessionSecret(): string {
  const env = getServerEnv();
  if (env.AUTH_SECRET) return env.AUTH_SECRET;
  if (env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET must be set in production.");
  }
  return "dev-only-insecure-fallback-secret-change-in-env-local";
}

export function hashSessionToken(rawToken: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(rawToken)
    .digest("hex");
}

export async function verifyAdminCredentials(
  emailInput: string,
  passwordInput: string,
  database: AppDatabase = getDb(),
): Promise<
  | { ok: true; admin: { id: string; name: string; email: string; role: AdminRole } }
  | { ok: false; reason: string; lockedUntil?: string }
> {
  const email = emailInput.trim().toLowerCase();
  const rows = await database
    .select()
    .from(admins)
    .where(eq(admins.email, email))
    .limit(1);

  const admin = rows[0];
  if (!admin || !admin.isActive) {
    return { ok: false, reason: "Invalid email or password." };
  }

  const now = Date.now();
  if (admin.lockedUntil && Date.parse(admin.lockedUntil) > now) {
    return {
      ok: false,
      reason: "Account temporarily locked due to repeated failed attempts. Try again later.",
      lockedUntil: admin.lockedUntil,
    };
  }

  const valid = await bcrypt.compare(passwordInput, admin.passwordHash);
  if (!valid) {
    const nextFailures = admin.failedLoginAttempts + 1;
    const lockedUntil =
      nextFailures >= MAX_FAILED_LOGINS
        ? new Date(now + LOCKOUT_MS).toISOString()
        : null;
    await database
      .update(admins)
      .set({
        failedLoginAttempts: nextFailures,
        lockedUntil,
        updatedAt: new Date(now).toISOString(),
      })
      .where(eq(admins.id, admin.id));

    return {
      ok: false,
      reason: lockedUntil
        ? "Too many failed login attempts. Account locked for 15 minutes."
        : "Invalid email or password.",
      lockedUntil: lockedUntil ?? undefined,
    };
  }

  await database
    .update(admins)
    .set({
      failedLoginAttempts: 0,
      lockedUntil: null,
      lastLoginAt: new Date(now).toISOString(),
      updatedAt: new Date(now).toISOString(),
    })
    .where(eq(admins.id, admin.id));

  return {
    ok: true,
    admin: {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    },
  };
}

export async function createAdminSession(
  adminId: string,
  meta?: { ip?: string | null; userAgent?: string | null },
  database: AppDatabase = getDb(),
): Promise<{ rawToken: string; sessionId: string; expiresAt: Date }> {
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(rawToken);
  const now = Date.now();
  const expiresAt = new Date(now + SESSION_TTL_MS);

  const [created] = await database
    .insert(adminSessions)
    .values({
      adminId,
      tokenHash,
      ip: meta?.ip ?? null,
      userAgent: meta?.userAgent ?? null,
      expiresAt: expiresAt.toISOString(),
      lastActivityAt: new Date(now).toISOString(),
    })
    .returning({ id: adminSessions.id });

  return { rawToken, sessionId: created!.id, expiresAt };
}

export async function setSessionCookie(rawToken: string, expiresAt: Date): Promise<void> {
  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE_NAME);
}

export async function getSessionByRawToken(
  rawToken: string,
  database: AppDatabase = getDb(),
): Promise<AdminActor | null> {
  if (!rawToken) return null;
  const tokenHash = hashSessionToken(rawToken);
  const nowIsoStr = new Date().toISOString();

  const rows = await database
    .select({
      sessionId: adminSessions.id,
      lastActivityAt: adminSessions.lastActivityAt,
      expiresAt: adminSessions.expiresAt,
      adminId: admins.id,
      name: admins.name,
      email: admins.email,
      role: admins.role,
      isActive: admins.isActive,
    })
    .from(adminSessions)
    .innerJoin(admins, eq(adminSessions.adminId, admins.id))
    .where(
      and(
        eq(adminSessions.tokenHash, tokenHash),
        gt(adminSessions.expiresAt, nowIsoStr),
      ),
    )
    .limit(1);

  const row = rows[0];
  if (!row || !row.isActive) return null;

  const idleElapsed = Date.now() - Date.parse(row.lastActivityAt);
  if (idleElapsed > SESSION_IDLE_MS) {
    await database
      .delete(adminSessions)
      .where(eq(adminSessions.id, row.sessionId));
    return null;
  }

  return {
    id: row.adminId,
    name: row.name,
    email: row.email,
    role: row.role,
    sessionId: row.sessionId,
  };
}

export async function getCurrentAdmin(): Promise<AdminActor | null> {
  const store = await cookies();
  const rawToken = store.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;
  return getSessionByRawToken(rawToken);
}

export async function requireRole(
  allowedRoles: readonly AdminRole[] = ["owner", "manager", "staff"],
): Promise<AdminActor> {
  const actor = await getCurrentAdmin();
  if (!actor) {
    throw new AuthError("Authentication required.", 401);
  }
  if (!allowedRoles.includes(actor.role)) {
    throw new AuthError("Insufficient permissions for this action.", 403);
  }
  return actor;
}

export async function invalidateCurrentSession(): Promise<void> {
  const store = await cookies();
  const rawToken = store.get(SESSION_COOKIE_NAME)?.value;
  if (rawToken) {
    const db = getDb();
    await db
      .delete(adminSessions)
      .where(eq(adminSessions.tokenHash, hashSessionToken(rawToken)));
  }
  await clearSessionCookie();
}

export async function getRequestMeta(): Promise<{ ip: string; userAgent: string }> {
  const hdrs = await headers();
  const forwarded = hdrs.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = hdrs.get("x-real-ip")?.trim();
  return {
    ip: forwarded || realIp || "unknown",
    userAgent: hdrs.get("user-agent")?.slice(0, 200) || "unknown",
  };
}
