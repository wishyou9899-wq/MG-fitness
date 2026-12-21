import { desc, eq, or, sql } from "drizzle-orm";
import { getDb, type AppDatabase } from "@/db";
import {
  attendanceLogs,
  members,
  membershipPlans,
  memberships,
  websiteSettings,
} from "@/db/schema";
import { generateQrToken } from "@/db/schema/helpers";
import type { AdminActor } from "@/server/auth/session";
import { writeAuditLog } from "./audit";
import {
  computeMembershipEndDate,
  computeRenewalDates,
  daysBetweenIsoDates,
  deriveEffectiveMembershipStatus,
  getTodayIstDate,
} from "./membership-logic";

export async function generateNextMemberCode(
  database: AppDatabase = getDb(),
): Promise<string> {
  const countRows = await database
    .select({ count: sql<number>`count(*)` })
    .from(members);
  const nextNum = Number(countRows[0]?.count ?? 0) + 1;
  return `MGF-${String(nextNum).padStart(6, "0")}`;
}

export async function registerMemberWithOptionalPlan(
  input: {
    fullName: string;
    phone: string;
    email?: string;
    gender?: string;
    address?: string;
    emergencyContactName?: string;
    emergencyContactPhone?: string;
    healthNotes?: string;
    notes?: string;
    planId?: string;
    startDate?: string;
    membershipStatus: "pending" | "active";
    consentAccepted?: boolean;
  },
  actor?: AdminActor | null,
  meta?: { ip?: string; userAgent?: string },
  database: AppDatabase = getDb(),
) {
  const todayIst = getTodayIstDate();
  const startDate = input.startDate || todayIst;

  return database.transaction(async (tx) => {
    // Check if phone already exists
    const existing = await tx
      .select()
      .from(members)
      .where(eq(members.phone, input.phone))
      .limit(1);

    if (existing[0]) {
      throw new Error(
        `A member with phone ${input.phone} already exists (${existing[0].memberCode}).`,
      );
    }

    const memberCode = await generateNextMemberCode(tx as unknown as AppDatabase);
    const qrToken = generateQrToken();

    const [createdMember] = await tx
      .insert(members)
      .values({
        memberCode,
        qrToken,
        fullName: input.fullName,
        phone: input.phone,
        email: input.email ?? null,
        gender: input.gender ?? null,
        address: input.address ?? null,
        emergencyContactName: input.emergencyContactName ?? null,
        emergencyContactPhone: input.emergencyContactPhone ?? null,
        healthNotes: input.healthNotes ?? null,
        notes: input.notes ?? null,
        consentAccepted: input.consentAccepted ?? true,
        consentAt: new Date().toISOString(),
        status: "active",
      })
      .returning();

    let createdMembership = null;

    if (input.planId) {
      const planRows = await tx
        .select()
        .from(membershipPlans)
        .where(eq(membershipPlans.id, input.planId))
        .limit(1);
      const plan = planRows[0];
      if (!plan) {
        throw new Error("Selected membership plan was not found.");
      }

      const endDate = computeMembershipEndDate(
        startDate,
        plan.durationValue,
        plan.durationUnit,
      );

      const [ms] = await tx
        .insert(memberships)
        .values({
          memberId: createdMember!.id,
          planId: plan.id,
          status: input.membershipStatus,
          startDate,
          endDate,
          notes: input.notes ?? null,
          createdByAdminId: actor?.id ?? null,
        })
        .returning();
      createdMembership = ms ?? null;
    }

    await writeAuditLog(
      {
        adminId: actor?.id ?? null,
        adminEmail: actor?.email ?? "public-join",
        action: "member.register",
        entity: "member",
        entityId: createdMember!.id,
        after: {
          memberCode: createdMember!.memberCode,
          fullName: createdMember!.fullName,
          membershipStatus: createdMembership?.status ?? "none",
        },
        ip: meta?.ip,
        userAgent: meta?.userAgent,
      },
      tx as unknown as AppDatabase,
    );

    return { member: createdMember!, membership: createdMembership };
  });
}

export async function renewMemberPlan(
  params: {
    memberId: string;
    planId: string;
    notes?: string;
  },
  actor: AdminActor,
  meta?: { ip?: string; userAgent?: string },
  database: AppDatabase = getDb(),
) {
  const todayIst = getTodayIstDate();

  return database.transaction(async (tx) => {
    const [planRows, latestRows, settingRows] = await Promise.all([
      tx
        .select()
        .from(membershipPlans)
        .where(eq(membershipPlans.id, params.planId))
        .limit(1),
      tx
        .select()
        .from(memberships)
        .where(eq(memberships.memberId, params.memberId))
        .orderBy(desc(memberships.createdAt))
        .limit(1),
      tx
        .select()
        .from(websiteSettings)
        .where(eq(websiteSettings.key, "renew_active_from_end"))
        .limit(1),
    ]);

    const plan = planRows[0];
    if (!plan) throw new Error("Membership plan not found.");

    const extendActiveFromEnd = settingRows[0]?.value !== "false";
    const latest = latestRows[0];

    const dates = latest
      ? computeRenewalDates({
          currentStatus: latest.status,
          currentEndDate: latest.endDate,
          durationValue: plan.durationValue,
          durationUnit: plan.durationUnit,
          extendActiveFromEnd,
          todayIst,
        })
      : {
          startDate: todayIst,
          endDate: computeMembershipEndDate(
            todayIst,
            plan.durationValue,
            plan.durationUnit,
          ),
        };

    const [created] = await tx
      .insert(memberships)
      .values({
        memberId: params.memberId,
        planId: plan.id,
        status: "active",
        startDate: dates.startDate,
        endDate: dates.endDate,
        notes: params.notes ?? null,
        createdByAdminId: actor.id,
      })
      .returning();

    await writeAuditLog(
      {
        adminId: actor.id,
        adminEmail: actor.email,
        action: "membership.renew",
        entity: "membership",
        entityId: created!.id,
        before: latest ?? null,
        after: created,
        ip: meta?.ip,
        userAgent: meta?.userAgent,
      },
      tx as unknown as AppDatabase,
    );

    return created!;
  });
}

export async function verifyAndRecordQrCheckIn(
  rawScannedInput: string,
  actor: AdminActor,
  database: AppDatabase = getDb(),
) {
  const cleaned = extractQrTokenOrCode(rawScannedInput);
  const todayIst = getTodayIstDate();

  if (!cleaned) {
    throw new Error("Scan or enter a valid member QR token or member code.");
  }

  const memberRows = await database
    .select()
    .from(members)
    .where(
      or(
        eq(members.qrToken, cleaned),
        eq(members.memberCode, cleaned.toUpperCase()),
      ),
    )
    .limit(1);

  const member = memberRows[0];
  if (!member || member.deletedAt) {
    const [log] = await database
      .insert(attendanceLogs)
      .values({
        memberId: null,
        qrTokenScanned: cleaned,
        status: "denied",
        reason: "Unknown QR pass or member code",
        checkedInByAdminId: actor.id,
      })
      .returning();

    return {
      allowed: false,
      reason: "Unknown QR pass or member code.",
      member: null,
      membership: null,
      log,
    };
  }

  if (member.status !== "active") {
    const reason = `Member profile is ${member.status}`;
    const [log] = await database
      .insert(attendanceLogs)
      .values({
        memberId: member.id,
        qrTokenScanned: cleaned,
        memberCodeSnapshot: member.memberCode,
        memberNameSnapshot: member.fullName,
        status: "denied",
        reason,
        checkedInByAdminId: actor.id,
      })
      .returning();

    return {
      allowed: false,
      reason,
      member,
      membership: null,
      log,
    };
  }

  const latestRows = await database
    .select()
    .from(memberships)
    .where(eq(memberships.memberId, member.id))
    .orderBy(desc(memberships.createdAt))
    .limit(1);

  const latest = latestRows[0] ?? null;
  if (!latest) {
    const reason = "No membership assigned to this member";
    const [log] = await database
      .insert(attendanceLogs)
      .values({
        memberId: member.id,
        qrTokenScanned: cleaned,
        memberCodeSnapshot: member.memberCode,
        memberNameSnapshot: member.fullName,
        status: "denied",
        reason,
        checkedInByAdminId: actor.id,
      })
      .returning();

    return { allowed: false, reason, member, membership: null, log };
  }

  const effective = deriveEffectiveMembershipStatus(
    latest.status,
    latest.endDate,
    todayIst,
  );

  if (effective !== "active") {
    const reason =
      effective === "expired"
        ? `Membership expired on ${latest.endDate}`
        : `Membership is currently ${effective}`;

    const [log] = await database
      .insert(attendanceLogs)
      .values({
        memberId: member.id,
        qrTokenScanned: cleaned,
        memberCodeSnapshot: member.memberCode,
        memberNameSnapshot: member.fullName,
        status: "denied",
        reason,
        checkedInByAdminId: actor.id,
      })
      .returning();

    return {
      allowed: false,
      reason,
      member,
      membership: { ...latest, effectiveStatus: effective },
      log,
    };
  }

  const daysLeft = daysBetweenIsoDates(todayIst, latest.endDate);
  const reason =
    daysLeft === 0
      ? "Active — expires today"
      : `Active — ${daysLeft} day${daysLeft === 1 ? "" : "s"} remaining`;

  const [log] = await database
    .insert(attendanceLogs)
    .values({
      memberId: member.id,
      qrTokenScanned: cleaned,
      memberCodeSnapshot: member.memberCode,
      memberNameSnapshot: member.fullName,
      status: "allowed",
      reason,
      checkedInByAdminId: actor.id,
    })
    .returning();

  return {
    allowed: true,
    reason,
    daysLeft,
    member,
    membership: { ...latest, effectiveStatus: effective },
    log,
  };
}

export function extractQrTokenOrCode(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("{")) {
    try {
      const parsed = JSON.parse(trimmed) as { qrToken?: string; memberCode?: string };
      if (parsed.qrToken) return parsed.qrToken.trim();
      if (parsed.memberCode) return parsed.memberCode.trim();
    } catch {
      // fall through to raw string
    }
  }
  return trimmed;
}
