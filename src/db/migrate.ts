import path from "node:path";
import { migrate } from "drizzle-orm/libsql/migrator";
import { createDatabase } from "./index";

export async function runMigrations(
  url = process.env.TURSO_DATABASE_URL || "file:./local.db",
  authToken = process.env.TURSO_AUTH_TOKEN,
): Promise<void> {
  const { client, db } = createDatabase(url, authToken);
  try {
    await client.execute("PRAGMA foreign_keys = ON;");
    const migrationsFolder = path.resolve(
      process.cwd(),
      "src",
      "db",
      "migrations",
    );
    await migrate(db, { migrationsFolder });
  } finally {
    client.close();
  }
}

const isDirectRun =
  typeof process !== "undefined" &&
  process.argv[1]?.endsWith("migrate.ts");

if (isDirectRun) {
  try {
    process.loadEnvFile?.(".env.local");
  } catch {
    // .env.local optional when env vars are already set
  }
  runMigrations()
    .then(() => {
      console.log("Database migrations applied successfully.");
      process.exit(0);
    })
    .catch((err) => {
      console.error("Failed to apply database migrations:", err);
      process.exit(1);
    });
}
