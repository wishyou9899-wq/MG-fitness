import { createClient, type Client } from "@libsql/client";
import { drizzle, type LibSQLDatabase } from "drizzle-orm/libsql";
import * as schema from "./schema";

export type AppDatabase = LibSQLDatabase<typeof schema>;

declare global {
  var __mgLibsqlClient: Client | undefined;
  var __mgDrizzleDb: AppDatabase | undefined;
}

export function createDatabase(url: string, authToken?: string): {
  client: Client;
  db: AppDatabase;
} {
  const client = createClient({
    url,
    authToken: authToken || undefined,
  });
  const db = drizzle(client, { schema });
  return { client, db };
}

export function getDb(): AppDatabase {
  if (globalThis.__mgDrizzleDb) {
    return globalThis.__mgDrizzleDb;
  }

  const url = process.env.TURSO_DATABASE_URL || "file:./local.db";
  const authToken = process.env.TURSO_AUTH_TOKEN || undefined;

  const { client, db } = createDatabase(url, authToken);
  globalThis.__mgLibsqlClient = client;
  globalThis.__mgDrizzleDb = db;
  return db;
}

export function getLibsqlClient(): Client {
  if (!globalThis.__mgLibsqlClient) {
    getDb();
  }
  return globalThis.__mgLibsqlClient!;
}
