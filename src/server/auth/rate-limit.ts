import { eq } from "drizzle-orm";
import { getDb, type AppDatabase } from "@/db";
import { rateLimits } from "@/db/schema";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export async function checkRateLimit(
  key: string,
  maxRequests: number,
  windowSeconds: number,
  database: AppDatabase = getDb(),
): Promise<RateLimitResult> {
  const now = Date.now();
  const existing = await database
    .select()
    .from(rateLimits)
    .where(eq(rateLimits.key, key))
    .limit(1);

  const row = existing[0];
  if (!row || Date.parse(row.resetAt) <= now) {
    const resetAt = new Date(now + windowSeconds * 1000).toISOString();
    await database
      .insert(rateLimits)
      .values({ key, count: 1, resetAt })
      .onConflictDoUpdate({
        target: rateLimits.key,
        set: { count: 1, resetAt, updatedAt: new Date(now).toISOString() },
      });
    return {
      allowed: true,
      remaining: Math.max(0, maxRequests - 1),
      retryAfterSeconds: 0,
    };
  }

  if (row.count >= maxRequests) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((Date.parse(row.resetAt) - now) / 1000),
    );
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  const nextCount = row.count + 1;
  await database
    .update(rateLimits)
    .set({ count: nextCount, updatedAt: new Date(now).toISOString() })
    .where(eq(rateLimits.key, key));

  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - nextCount),
    retryAfterSeconds: 0,
  };
}
