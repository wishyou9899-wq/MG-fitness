import crypto from "node:crypto";
import { sql } from "drizzle-orm";
import { text } from "drizzle-orm/sqlite-core";

export function generateId(): string {
  return crypto.randomUUID();
}

export function generateQrToken(): string {
  return `MGFQR_${crypto.randomBytes(18).toString("base64url")}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export const timestampColumns = {
  createdAt: text("created_at")
    .notNull()
    .default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`),
};
