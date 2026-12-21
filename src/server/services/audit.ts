import { getDb, type AppDatabase } from "@/db";
import { auditLogs } from "@/db/schema";

export interface WriteAuditInput {
  adminId?: string | null;
  adminEmail?: string | null;
  action: string;
  entity: string;
  entityId: string;
  before?: unknown;
  after?: unknown;
  ip?: string | null;
  userAgent?: string | null;
}

export async function writeAuditLog(
  input: WriteAuditInput,
  database: AppDatabase = getDb(),
): Promise<void> {
  await database.insert(auditLogs).values({
    adminId: input.adminId ?? null,
    adminEmailSnapshot: input.adminEmail ?? null,
    action: input.action,
    entity: input.entity,
    entityId: input.entityId,
    beforeJson: input.before !== undefined ? JSON.stringify(input.before) : null,
    afterJson: input.after !== undefined ? JSON.stringify(input.after) : null,
    ip: input.ip ?? null,
    userAgent: input.userAgent ?? null,
  });
}
