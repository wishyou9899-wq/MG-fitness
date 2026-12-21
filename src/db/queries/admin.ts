import { asc, desc, isNull } from "drizzle-orm";
import { getDb } from "@/db";
import {
  admins,
  attendanceLogs,
  auditLogs,
  contentSections,
  enquiries,
  galleryItems,
  legalPages,
  members,
  membershipPlans,
  memberships,
  services,
  testimonials,
  trainers,
  trialBookings,
  websiteSettings,
} from "@/db/schema";
import {
  addDaysToIsoDate,
  daysBetweenIsoDates,
  deriveEffectiveMembershipStatus,
  getTodayIstDate,
} from "@/server/services/membership-logic";

export async function getAdminOverviewStats() {
  const db = getDb();
  const todayIst = getTodayIstDate();
  const plus7 = addDaysToIsoDate(todayIst, 7);
  const plus30 = addDaysToIsoDate(todayIst, 30);

  const [
    allMembers,
    allMemberships,
    allEnquiries,
    allTrials,
    recentAttendance,
    recentAudit,
    allSettings,
  ] = await Promise.all([
    db.select().from(members).where(isNull(members.deletedAt)),
    db.select().from(memberships).orderBy(desc(memberships.createdAt)),
    db.select().from(enquiries).orderBy(desc(enquiries.createdAt)),
    db.select().from(trialBookings).orderBy(desc(trialBookings.createdAt)),
    db.select().from(attendanceLogs).orderBy(desc(attendanceLogs.checkedInAt)).limit(10),
    db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(10),
    db.select().from(websiteSettings),
  ]);

  // Latest membership per member
  const latestByMember = new Map<string, (typeof allMemberships)[number]>();
  for (const ms of allMemberships) {
    if (!latestByMember.has(ms.memberId)) {
      latestByMember.set(ms.memberId, ms);
    }
  }

  let activeMembers = 0;
  let expiredMembers = 0;
  let pendingMembers = 0;
  const expiringIn7Days: Array<{
    memberId: string;
    memberCode: string;
    fullName: string;
    phone: string;
    endDate: string;
    daysLeft: number;
  }> = [];
  let expiringIn30DaysCount = 0;

  for (const member of allMembers) {
    const latest = latestByMember.get(member.id);
    if (!latest) continue;
    const effective = deriveEffectiveMembershipStatus(
      latest.status,
      latest.endDate,
      todayIst,
    );
    if (effective === "active") {
      activeMembers++;
      if (latest.endDate >= todayIst && latest.endDate <= plus30) {
        expiringIn30DaysCount++;
      }
      if (latest.endDate >= todayIst && latest.endDate <= plus7) {
        expiringIn7Days.push({
          memberId: member.id,
          memberCode: member.memberCode,
          fullName: member.fullName,
          phone: member.phone,
          endDate: latest.endDate,
          daysLeft: daysBetweenIsoDates(todayIst, latest.endDate),
        });
      }
    } else if (effective === "expired") {
      expiredMembers++;
    } else if (effective === "pending") {
      pendingMembers++;
    }
  }

  const newEnquiriesCount = allEnquiries.filter((e) => e.status === "new").length;
  const upcomingTrialsCount = allTrials.filter(
    (t) =>
      (t.status === "pending" || t.status === "confirmed") &&
      t.preferredDate >= todayIst &&
      t.preferredDate <= plus7,
  ).length;

  const missingRequiredSettings = allSettings
    .filter((s) => s.isRequired && s.value.trim().length === 0)
    .map((s) => ({ key: s.key, label: s.label }));

  const todayCheckIns = recentAttendance.filter((a) =>
    a.checkedInAt.startsWith(todayIst),
  ).length;

  return {
    todayIst,
    totalMembers: allMembers.length,
    activeMembers,
    expiredMembers,
    pendingMembers,
    expiringIn7Days,
    expiringIn30DaysCount,
    newEnquiriesCount,
    upcomingTrialsCount,
    todayCheckIns,
    missingRequiredSettings,
    recentAttendance,
    recentAudit,
  };
}

export async function getAdminMembersWithLatestMembership() {
  const db = getDb();
  const todayIst = getTodayIstDate();
  const [memberRows, membershipRows, planRows] = await Promise.all([
    db
      .select()
      .from(members)
      .where(isNull(members.deletedAt))
      .orderBy(desc(members.createdAt)),
    db.select().from(memberships).orderBy(desc(memberships.createdAt)),
    db.select().from(membershipPlans),
  ]);

  const planMap = new Map(planRows.map((p) => [p.id, p]));
  const latestByMember = new Map<string, (typeof membershipRows)[number]>();
  for (const ms of membershipRows) {
    if (!latestByMember.has(ms.memberId)) {
      latestByMember.set(ms.memberId, ms);
    }
  }

  return memberRows.map((m) => {
    const latest = latestByMember.get(m.id) ?? null;
    const plan = latest ? planMap.get(latest.planId) ?? null : null;
    const effectiveStatus = latest
      ? deriveEffectiveMembershipStatus(latest.status, latest.endDate, todayIst)
      : null;

    return {
      ...m,
      latestMembership: latest
        ? {
            ...latest,
            effectiveStatus,
            planName: plan?.name ?? "Custom / Unknown Plan",
          }
        : null,
    };
  });
}

export async function getAllPlansForAdmin() {
  const db = getDb();
  return db
    .select()
    .from(membershipPlans)
    .where(isNull(membershipPlans.deletedAt))
    .orderBy(asc(membershipPlans.sortOrder), asc(membershipPlans.createdAt));
}

export async function getAllServicesForAdmin() {
  const db = getDb();
  return db
    .select()
    .from(services)
    .where(isNull(services.deletedAt))
    .orderBy(asc(services.sortOrder), asc(services.createdAt));
}

export async function getAllTrainersForAdmin() {
  const db = getDb();
  return db
    .select()
    .from(trainers)
    .where(isNull(trainers.deletedAt))
    .orderBy(asc(trainers.sortOrder), asc(trainers.createdAt));
}

export async function getAllGalleryForAdmin() {
  const db = getDb();
  return db
    .select()
    .from(galleryItems)
    .where(isNull(galleryItems.deletedAt))
    .orderBy(asc(galleryItems.sortOrder), desc(galleryItems.createdAt));
}

export async function getAllTestimonialsForAdmin() {
  const db = getDb();
  return db
    .select()
    .from(testimonials)
    .where(isNull(testimonials.deletedAt))
    .orderBy(asc(testimonials.sortOrder), desc(testimonials.createdAt));
}

export async function getAllEnquiriesForAdmin() {
  const db = getDb();
  return db.select().from(enquiries).orderBy(desc(enquiries.createdAt));
}

export async function getAllTrialsForAdmin() {
  const db = getDb();
  return db.select().from(trialBookings).orderBy(desc(trialBookings.createdAt));
}

export async function getAllSettingsForAdmin() {
  const db = getDb();
  return db
    .select()
    .from(websiteSettings)
    .orderBy(asc(websiteSettings.category), asc(websiteSettings.key));
}

export async function getAllContentSectionsForAdmin() {
  const db = getDb();
  return db.select().from(contentSections).orderBy(asc(contentSections.sectionKey));
}

export async function getAllLegalPagesForAdmin() {
  const db = getDb();
  return db.select().from(legalPages).orderBy(asc(legalPages.slug));
}

export async function getAllAdminsForOwner() {
  const db = getDb();
  return db
    .select({
      id: admins.id,
      name: admins.name,
      email: admins.email,
      role: admins.role,
      isActive: admins.isActive,
      lastLoginAt: admins.lastLoginAt,
      createdAt: admins.createdAt,
    })
    .from(admins)
    .orderBy(asc(admins.createdAt));
}

export async function getRecentAuditLogs(limit = 100) {
  const db = getDb();
  return db
    .select()
    .from(auditLogs)
    .orderBy(desc(auditLogs.createdAt))
    .limit(limit);
}

export async function getRecentAttendanceLogs(limit = 50) {
  const db = getDb();
  return db
    .select()
    .from(attendanceLogs)
    .orderBy(desc(attendanceLogs.checkedInAt))
    .limit(limit);
}
