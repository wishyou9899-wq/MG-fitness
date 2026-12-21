import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { createDatabase } from "@/db";
import { runMigrations } from "@/db/migrate";
import { membershipPlans, memberships } from "@/db/schema";
import { seedDatabase } from "@/db/seed";
import {
  createAdminSession,
  getSessionByRawToken,
  verifyAdminCredentials,
} from "@/server/auth/session";
import {
  registerMemberWithOptionalPlan,
  verifyAndRecordQrCheckIn,
} from "@/server/services/members";

describe("Integration: Migrations, Seed, Auth, Member Registration & QR Check-In", () => {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "mg-fitness-test-"));
  const dbPath = path.join(tempDir, "test.db");
  const dbUrl = `file:${dbPath.replace(/\\/g, "/")}`;

  beforeAll(async () => {
    await runMigrations(dbUrl);
  });

  afterAll(() => {
    try {
      fs.rmSync(tempDir, {
        recursive: true,
        force: true,
        maxRetries: 5,
        retryDelay: 100,
      });
    } catch {
      // Windows libSQL file handle release tolerance
    }
  });

  it("seeds idempotently, authenticates owner, registers member with QR, and validates QR check-in", async () => {
    const { client, db } = createDatabase(dbUrl);
    try {
      const first = await seedDatabase(db, {
        firstAdminEmail: "owner@test.local",
        firstAdminPassword: "TestPassword123!",
      });
      expect(first.adminCreated).toBe(true);

      const second = await seedDatabase(db, {
        firstAdminEmail: "owner@test.local",
        firstAdminPassword: "TestPassword123!",
      });
      expect(second.adminCreated).toBe(false);

      const badAuth = await verifyAdminCredentials(
        "owner@test.local",
        "WrongPassword",
        db,
      );
      expect(badAuth.ok).toBe(false);

      const goodAuth = await verifyAdminCredentials(
        "owner@test.local",
        "TestPassword123!",
        db,
      );
      expect(goodAuth.ok).toBe(true);
      if (!goodAuth.ok) throw new Error("Expected auth success");

      const sess = await createAdminSession(goodAuth.admin.id, undefined, db);
      const actor = await getSessionByRawToken(sess.rawToken, db);
      expect(actor?.email).toBe("owner@test.local");
      expect(actor?.role).toBe("owner");

      const [plan] = await db
        .insert(membershipPlans)
        .values({
          name: "1 Month Test",
          slug: "1-month-test",
          pricePaise: 120000,
          durationValue: 1,
          durationUnit: "months",
          planType: "monthly",
        })
        .returning();

      const reg = await registerMemberWithOptionalPlan(
        {
          fullName: "Rohan Sharma",
          phone: "+919876543210",
          planId: plan!.id,
          membershipStatus: "active",
        },
        actor,
        undefined,
        db,
      );
      expect(reg.member.memberCode).toBe("MGF-000001");
      expect(reg.member.qrToken.startsWith("MGFQR_")).toBe(true);

      const scanAllowed = await verifyAndRecordQrCheckIn(
        JSON.stringify({
          qrToken: reg.member.qrToken,
          memberCode: reg.member.memberCode,
        }),
        actor!,
        db,
      );
      expect(scanAllowed.allowed).toBe(true);

      // Force membership expiration and verify check-in denies
      await db
        .update(memberships)
        .set({ endDate: "2020-01-01" })
        .where(eq(memberships.id, reg.membership!.id));

      const scanDenied = await verifyAndRecordQrCheckIn(
        reg.member.memberCode,
        actor!,
        db,
      );
      expect(scanDenied.allowed).toBe(false);
      expect(scanDenied.reason).toContain("expired");
    } finally {
      client.close();
    }
  });
});
