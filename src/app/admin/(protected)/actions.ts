"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import {
  admins,
  contentSections,
  enquiries,
  enquiryNotes,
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
  changePasswordSchema,
  createAdminSchema,
  galleryInputSchema,
  memberRegistrationSchema,
  planInputSchema,
  serviceInputSchema,
  testimonialInputSchema,
  trainerInputSchema,
} from "@/lib/validators";
import { getRequestMeta, requireRole } from "@/server/auth/session";
import { writeAuditLog } from "@/server/services/audit";
import {
  registerMemberWithOptionalPlan,
  renewMemberPlan,
} from "@/server/services/members";
import { getTodayIstDate } from "@/server/services/membership-logic";

export type ActionResult<T = unknown> =
  | { ok: true; data?: T; message?: string }
  | { ok: false; error: string };

function revalidateAllPublicAndAdmin() {
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
}

/* ==================== MEMBERS & MEMBERSHIPS ==================== */

export async function registerMemberAction(
  payload: unknown,
): Promise<ActionResult<{ memberId: string; memberCode: string }>> {
  try {
    const actor = await requireRole(["owner", "manager", "staff"]);
    const meta = await getRequestMeta();
    const parsed = memberRegistrationSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid member details.",
      };
    }

    const res = await registerMemberWithOptionalPlan(
      {
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        email: parsed.data.email,
        gender: parsed.data.gender,
        address: parsed.data.address,
        emergencyContactName: parsed.data.emergencyContactName,
        emergencyContactPhone: parsed.data.emergencyContactPhone,
        healthNotes: parsed.data.healthNotes,
        notes: parsed.data.notes,
        planId: parsed.data.planId || undefined,
        startDate: parsed.data.startDate,
        membershipStatus: parsed.data.membershipStatus,
        consentAccepted: true,
      },
      actor,
      meta,
    );

    revalidateAllPublicAndAdmin();
    return {
      ok: true,
      data: { memberId: res.member.id, memberCode: res.member.memberCode },
      message: `Registered ${res.member.fullName} (${res.member.memberCode}) with unique QR pass.`,
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to register member.",
    };
  }
}

export async function updateMemberDetailsAction(payload: {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  address?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  healthNotes?: string;
  notes?: string;
  status: "active" | "inactive" | "archived";
}): Promise<ActionResult> {
  try {
    const actor = await requireRole(["owner", "manager", "staff"]);
    const meta = await getRequestMeta();
    const db = getDb();

    const parsed = memberRegistrationSchema.safeParse({
      ...payload,
      membershipStatus: "active",
    });
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid member details.",
      };
    }

    const existing = await db
      .select()
      .from(members)
      .where(eq(members.id, payload.id))
      .limit(1);
    if (!existing[0]) return { ok: false, error: "Member not found." };

    await db
      .update(members)
      .set({
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        email: parsed.data.email ?? null,
        address: parsed.data.address ?? null,
        emergencyContactName: parsed.data.emergencyContactName ?? null,
        emergencyContactPhone: parsed.data.emergencyContactPhone ?? null,
        healthNotes: parsed.data.healthNotes ?? null,
        notes: parsed.data.notes ?? null,
        status: payload.status,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(members.id, payload.id));

    await writeAuditLog({
      adminId: actor.id,
      adminEmail: actor.email,
      action: "member.update",
      entity: "member",
      entityId: payload.id,
      before: existing[0],
      after: payload,
      ...meta,
    });

    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Member updated." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update member.",
    };
  }
}

export async function renewMembershipAction(
  memberId: string,
  planId: string,
  notes?: string,
): Promise<ActionResult> {
  try {
    const actor = await requireRole(["owner", "manager", "staff"]);
    const meta = await getRequestMeta();
    await renewMemberPlan({ memberId, planId, notes }, actor, meta);
    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Membership renewed and activated." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to renew membership.",
    };
  }
}

export async function updateMembershipStatusAction(
  membershipId: string,
  status: "active" | "frozen" | "cancelled",
): Promise<ActionResult> {
  try {
    const actor = await requireRole(["owner", "manager", "staff"]);
    const meta = await getRequestMeta();
    const db = getDb();
    const existing = await db
      .select()
      .from(memberships)
      .where(eq(memberships.id, membershipId))
      .limit(1);
    if (!existing[0]) return { ok: false, error: "Membership not found." };

    const todayIst = getTodayIstDate();
    await db
      .update(memberships)
      .set({
        status,
        freezeStartDate: status === "frozen" ? todayIst : existing[0].freezeStartDate,
        freezeEndDate: status === "active" && existing[0].status === "frozen" ? todayIst : existing[0].freezeEndDate,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(memberships.id, membershipId));

    await writeAuditLog({
      adminId: actor.id,
      adminEmail: actor.email,
      action: `membership.status_${status}`,
      entity: "membership",
      entityId: membershipId,
      before: existing[0],
      after: { status },
      ...meta,
    });

    revalidateAllPublicAndAdmin();
    return { ok: true, message: `Membership updated to ${status}.` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update membership.",
    };
  }
}

/* ==================== PLANS ==================== */

export async function savePlanAction(payload: unknown): Promise<ActionResult> {
  try {
    const actor = await requireRole(["owner", "manager"]);
    const meta = await getRequestMeta();
    const parsed = planInputSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid plan input.",
      };
    }

    const db = getDb();
    const values = {
      name: parsed.data.name,
      slug: parsed.data.slug,
      description: parsed.data.description,
      pricePaise: Math.round(parsed.data.priceRupees * 100),
      admissionFeePaise: Math.round(parsed.data.admissionFeeRupees * 100),
      durationValue: parsed.data.durationValue,
      durationUnit: parsed.data.durationUnit,
      planType: parsed.data.planType,
      featuresJson: JSON.stringify(parsed.data.features),
      badge: parsed.data.badge || null,
      isStudentOffer: parsed.data.isStudentOffer,
      isActive: parsed.data.isActive,
      sortOrder: parsed.data.sortOrder,
      updatedAt: new Date().toISOString(),
    };

    if (parsed.data.id) {
      await db
        .update(membershipPlans)
        .set(values)
        .where(eq(membershipPlans.id, parsed.data.id));
      await writeAuditLog({
        adminId: actor.id,
        adminEmail: actor.email,
        action: "plan.update",
        entity: "membership_plan",
        entityId: parsed.data.id,
        after: values,
        ...meta,
      });
    } else {
      const [created] = await db
        .insert(membershipPlans)
        .values(values)
        .returning({ id: membershipPlans.id });
      await writeAuditLog({
        adminId: actor.id,
        adminEmail: actor.email,
        action: "plan.create",
        entity: "membership_plan",
        entityId: created!.id,
        after: values,
        ...meta,
      });
    }

    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Membership plan saved." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save plan.",
    };
  }
}

export async function deletePlanAction(id: string): Promise<ActionResult> {
  try {
    const actor = await requireRole(["owner", "manager"]);
    const meta = await getRequestMeta();
    const db = getDb();
    await db
      .update(membershipPlans)
      .set({ deletedAt: new Date().toISOString(), isActive: false })
      .where(eq(membershipPlans.id, id));
    await writeAuditLog({
      adminId: actor.id,
      adminEmail: actor.email,
      action: "plan.delete",
      entity: "membership_plan",
      entityId: id,
      ...meta,
    });
    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Plan removed." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete plan.",
    };
  }
}

/* ==================== SERVICES ==================== */

export async function saveServiceAction(payload: unknown): Promise<ActionResult> {
  try {
    const actor = await requireRole(["owner", "manager"]);
    const meta = await getRequestMeta();
    const parsed = serviceInputSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid service details.",
      };
    }

    const db = getDb();
    const values = {
      title: parsed.data.title,
      slug: parsed.data.slug,
      shortDescription: parsed.data.shortDescription,
      longDescription: parsed.data.longDescription,
      iconName: parsed.data.iconName,
      imageUrl: parsed.data.imageUrl || null,
      isActive: parsed.data.isActive,
      sortOrder: parsed.data.sortOrder,
      updatedAt: new Date().toISOString(),
    };

    if (parsed.data.id) {
      await db.update(services).set(values).where(eq(services.id, parsed.data.id));
      await writeAuditLog({
        adminId: actor.id,
        adminEmail: actor.email,
        action: "service.update",
        entity: "service",
        entityId: parsed.data.id,
        after: values,
        ...meta,
      });
    } else {
      const [created] = await db
        .insert(services)
        .values(values)
        .returning({ id: services.id });
      await writeAuditLog({
        adminId: actor.id,
        adminEmail: actor.email,
        action: "service.create",
        entity: "service",
        entityId: created!.id,
        after: values,
        ...meta,
      });
    }

    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Service saved." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save service.",
    };
  }
}

export async function deleteServiceAction(id: string): Promise<ActionResult> {
  try {
    const actor = await requireRole(["owner", "manager"]);
    const meta = await getRequestMeta();
    const db = getDb();
    await db
      .update(services)
      .set({ deletedAt: new Date().toISOString(), isActive: false })
      .where(eq(services.id, id));
    await writeAuditLog({
      adminId: actor.id,
      adminEmail: actor.email,
      action: "service.delete",
      entity: "service",
      entityId: id,
      ...meta,
    });
    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Service removed." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete service.",
    };
  }
}

/* ==================== TRAINERS ==================== */

export async function saveTrainerAction(payload: unknown): Promise<ActionResult> {
  try {
    const actor = await requireRole(["owner", "manager"]);
    const meta = await getRequestMeta();
    const parsed = trainerInputSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid trainer details.",
      };
    }

    const db = getDb();
    const values = {
      name: parsed.data.name,
      photoUrl: parsed.data.photoUrl || null,
      specialization: parsed.data.specialization,
      experienceYears: parsed.data.experienceYears,
      bio: parsed.data.bio,
      certifications: parsed.data.certifications || null,
      contactPhone: parsed.data.contactPhone || null,
      hasPhotoConsent: parsed.data.hasPhotoConsent,
      isActive: parsed.data.isActive,
      sortOrder: parsed.data.sortOrder,
      updatedAt: new Date().toISOString(),
    };

    if (parsed.data.id) {
      await db.update(trainers).set(values).where(eq(trainers.id, parsed.data.id));
      await writeAuditLog({
        adminId: actor.id,
        adminEmail: actor.email,
        action: "trainer.update",
        entity: "trainer",
        entityId: parsed.data.id,
        after: values,
        ...meta,
      });
    } else {
      const [created] = await db
        .insert(trainers)
        .values(values)
        .returning({ id: trainers.id });
      await writeAuditLog({
        adminId: actor.id,
        adminEmail: actor.email,
        action: "trainer.create",
        entity: "trainer",
        entityId: created!.id,
        after: values,
        ...meta,
      });
    }

    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Trainer saved." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save trainer.",
    };
  }
}

export async function deleteTrainerAction(id: string): Promise<ActionResult> {
  try {
    const actor = await requireRole(["owner", "manager"]);
    const meta = await getRequestMeta();
    const db = getDb();
    await db
      .update(trainers)
      .set({ deletedAt: new Date().toISOString(), isActive: false })
      .where(eq(trainers.id, id));
    await writeAuditLog({
      adminId: actor.id,
      adminEmail: actor.email,
      action: "trainer.delete",
      entity: "trainer",
      entityId: id,
      ...meta,
    });
    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Trainer removed." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete trainer.",
    };
  }
}

/* ==================== GALLERY ==================== */

export async function saveGalleryItemAction(payload: unknown): Promise<ActionResult> {
  try {
    const actor = await requireRole(["owner", "manager"]);
    const meta = await getRequestMeta();
    const parsed = galleryInputSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid media input.",
      };
    }

    const db = getDb();
    const values = {
      type: parsed.data.type,
      cloudinaryPublicId: parsed.data.cloudinaryPublicId || null,
      secureUrl: parsed.data.secureUrl,
      caption: parsed.data.caption,
      altText: parsed.data.altText,
      category: parsed.data.category,
      isActive: parsed.data.isActive,
      sortOrder: parsed.data.sortOrder,
      updatedAt: new Date().toISOString(),
    };

    if (parsed.data.id) {
      await db
        .update(galleryItems)
        .set(values)
        .where(eq(galleryItems.id, parsed.data.id));
      await writeAuditLog({
        adminId: actor.id,
        adminEmail: actor.email,
        action: "gallery.update",
        entity: "gallery_item",
        entityId: parsed.data.id,
        after: values,
        ...meta,
      });
    } else {
      const [created] = await db
        .insert(galleryItems)
        .values(values)
        .returning({ id: galleryItems.id });
      await writeAuditLog({
        adminId: actor.id,
        adminEmail: actor.email,
        action: "gallery.create",
        entity: "gallery_item",
        entityId: created!.id,
        after: values,
        ...meta,
      });
    }

    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Gallery item saved." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save media item.",
    };
  }
}

export async function deleteGalleryItemAction(id: string): Promise<ActionResult> {
  try {
    const actor = await requireRole(["owner", "manager"]);
    const meta = await getRequestMeta();
    const db = getDb();
    await db
      .update(galleryItems)
      .set({ deletedAt: new Date().toISOString(), isActive: false })
      .where(eq(galleryItems.id, id));
    await writeAuditLog({
      adminId: actor.id,
      adminEmail: actor.email,
      action: "gallery.delete",
      entity: "gallery_item",
      entityId: id,
      ...meta,
    });
    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Gallery item removed." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete gallery item.",
    };
  }
}

/* ==================== TESTIMONIALS ==================== */

export async function saveTestimonialAction(payload: unknown): Promise<ActionResult> {
  try {
    const actor = await requireRole(["owner", "manager"]);
    const meta = await getRequestMeta();
    const parsed = testimonialInputSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid testimonial input.",
      };
    }

    if (parsed.data.isApproved && !parsed.data.hasConsent) {
      return {
        ok: false,
        error: "Testimonials cannot be approved without verified member consent.",
      };
    }

    const db = getDb();
    const values = {
      displayName: parsed.data.displayName,
      photoUrl: parsed.data.photoUrl || null,
      quote: parsed.data.quote,
      rating: parsed.data.rating ?? null,
      source: parsed.data.source,
      hasConsent: parsed.data.hasConsent,
      consentDate: parsed.data.consentDate || null,
      isApproved: parsed.data.isApproved,
      isActive: parsed.data.isActive,
      sortOrder: parsed.data.sortOrder,
      updatedAt: new Date().toISOString(),
    };

    if (parsed.data.id) {
      await db
        .update(testimonials)
        .set(values)
        .where(eq(testimonials.id, parsed.data.id));
      await writeAuditLog({
        adminId: actor.id,
        adminEmail: actor.email,
        action: "testimonial.update",
        entity: "testimonial",
        entityId: parsed.data.id,
        after: values,
        ...meta,
      });
    } else {
      const [created] = await db
        .insert(testimonials)
        .values(values)
        .returning({ id: testimonials.id });
      await writeAuditLog({
        adminId: actor.id,
        adminEmail: actor.email,
        action: "testimonial.create",
        entity: "testimonial",
        entityId: created!.id,
        after: values,
        ...meta,
      });
    }

    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Testimonial saved." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save testimonial.",
    };
  }
}

export async function deleteTestimonialAction(id: string): Promise<ActionResult> {
  try {
    const actor = await requireRole(["owner", "manager"]);
    const meta = await getRequestMeta();
    const db = getDb();
    await db
      .update(testimonials)
      .set({ deletedAt: new Date().toISOString(), isActive: false })
      .where(eq(testimonials.id, id));
    await writeAuditLog({
      adminId: actor.id,
      adminEmail: actor.email,
      action: "testimonial.delete",
      entity: "testimonial",
      entityId: id,
      ...meta,
    });
    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Testimonial removed." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to delete testimonial.",
    };
  }
}

/* ==================== ENQUIRIES & TRIALS ==================== */

export async function updateEnquiryStatusAction(
  id: string,
  status: "new" | "contacted" | "follow_up" | "converted" | "lost",
  note?: string,
): Promise<ActionResult> {
  try {
    const actor = await requireRole(["owner", "manager", "staff"]);
    const meta = await getRequestMeta();
    const db = getDb();

    await db
      .update(enquiries)
      .set({ status, assignedAdminId: actor.id, updatedAt: new Date().toISOString() })
      .where(eq(enquiries.id, id));

    if (note && note.trim().length > 0) {
      await db.insert(enquiryNotes).values({
        enquiryId: id,
        authorAdminId: actor.id,
        note: note.trim(),
      });
    }

    await writeAuditLog({
      adminId: actor.id,
      adminEmail: actor.email,
      action: "enquiry.update_status",
      entity: "enquiry",
      entityId: id,
      after: { status, note },
      ...meta,
    });

    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Enquiry updated." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update enquiry.",
    };
  }
}

export async function updateTrialStatusAction(
  id: string,
  status: "pending" | "confirmed" | "completed" | "no_show" | "cancelled",
): Promise<ActionResult> {
  try {
    const actor = await requireRole(["owner", "manager", "staff"]);
    const meta = await getRequestMeta();
    const db = getDb();

    await db
      .update(trialBookings)
      .set({ status, assignedAdminId: actor.id, updatedAt: new Date().toISOString() })
      .where(eq(trialBookings.id, id));

    await writeAuditLog({
      adminId: actor.id,
      adminEmail: actor.email,
      action: "trial.update_status",
      entity: "trial_booking",
      entityId: id,
      after: { status },
      ...meta,
    });

    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Trial status updated." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update trial.",
    };
  }
}

/* ==================== CONTENT, LEGAL & SETTINGS ==================== */

export async function saveContentSectionAction(payload: {
  sectionKey: string;
  title: string;
  subtitle: string;
  body: string;
  metadataJson: string;
}): Promise<ActionResult> {
  try {
    const actor = await requireRole(["owner", "manager"]);
    const meta = await getRequestMeta();
    const db = getDb();

    // Verify metadataJson is valid JSON
    JSON.parse(payload.metadataJson || "{}");

    await db
      .update(contentSections)
      .set({
        title: payload.title,
        subtitle: payload.subtitle,
        body: payload.body,
        metadataJson: payload.metadataJson || "{}",
        updatedByAdminId: actor.id,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(contentSections.sectionKey, payload.sectionKey));

    await writeAuditLog({
      adminId: actor.id,
      adminEmail: actor.email,
      action: "content.update",
      entity: "content_section",
      entityId: payload.sectionKey,
      after: payload,
      ...meta,
    });

    revalidateAllPublicAndAdmin();
    return { ok: true, message: `Updated ${payload.sectionKey} content.` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Invalid JSON or save failed.",
    };
  }
}

export async function saveLegalPageAction(payload: {
  slug: string;
  title: string;
  contentMarkdown: string;
}): Promise<ActionResult> {
  try {
    const actor = await requireRole(["owner", "manager"]);
    const meta = await getRequestMeta();
    const db = getDb();

    await db
      .update(legalPages)
      .set({
        title: payload.title,
        contentMarkdown: payload.contentMarkdown,
        updatedByAdminId: actor.id,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(legalPages.slug, payload.slug));

    await writeAuditLog({
      adminId: actor.id,
      adminEmail: actor.email,
      action: "legal.update",
      entity: "legal_page",
      entityId: payload.slug,
      ...meta,
    });

    revalidateAllPublicAndAdmin();
    return { ok: true, message: `Saved ${payload.slug} policy.` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to save legal page.",
    };
  }
}

export async function saveWebsiteSettingsAction(
  entries: Array<{ key: string; value: string }>,
): Promise<ActionResult> {
  try {
    const actor = await requireRole(["owner"]);
    const meta = await getRequestMeta();
    const db = getDb();
    const now = new Date().toISOString();

    for (const item of entries) {
      await db
        .update(websiteSettings)
        .set({
          value: item.value.trim(),
          updatedByAdminId: actor.id,
          updatedAt: now,
        })
        .where(eq(websiteSettings.key, item.key));
    }

    await writeAuditLog({
      adminId: actor.id,
      adminEmail: actor.email,
      action: "settings.update",
      entity: "website_settings",
      entityId: "bulk",
      after: entries,
      ...meta,
    });

    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Website settings saved and published." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update settings.",
    };
  }
}

export async function createAdminAccountAction(payload: unknown): Promise<ActionResult> {
  try {
    const actor = await requireRole(["owner"]);
    const meta = await getRequestMeta();
    const parsed = createAdminSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid admin account input.",
      };
    }

    const db = getDb();
    const existing = await db
      .select({ id: admins.id })
      .from(admins)
      .where(eq(admins.email, parsed.data.email))
      .limit(1);
    if (existing[0]) {
      return { ok: false, error: "An admin with that email already exists." };
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);
    const [created] = await db
      .insert(admins)
      .values({
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash,
        role: parsed.data.role,
        isActive: true,
      })
      .returning({ id: admins.id });

    await writeAuditLog({
      adminId: actor.id,
      adminEmail: actor.email,
      action: "admin.create",
      entity: "admin",
      entityId: created!.id,
      after: {
        name: parsed.data.name,
        email: parsed.data.email,
        role: parsed.data.role,
      },
      ...meta,
    });

    revalidateAllPublicAndAdmin();
    return { ok: true, message: `Created ${parsed.data.role} account.` };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to create admin.",
    };
  }
}

export async function toggleAdminActiveAction(
  targetAdminId: string,
  isActive: boolean,
): Promise<ActionResult> {
  try {
    const actor = await requireRole(["owner"]);
    if (actor.id === targetAdminId && !isActive) {
      return { ok: false, error: "You cannot deactivate your own active account." };
    }

    const meta = await getRequestMeta();
    const db = getDb();
    await db
      .update(admins)
      .set({ isActive, updatedAt: new Date().toISOString() })
      .where(eq(admins.id, targetAdminId));

    await writeAuditLog({
      adminId: actor.id,
      adminEmail: actor.email,
      action: isActive ? "admin.activate" : "admin.deactivate",
      entity: "admin",
      entityId: targetAdminId,
      ...meta,
    });

    revalidateAllPublicAndAdmin();
    return { ok: true, message: "Admin account status updated." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to update admin.",
    };
  }
}

export async function changeOwnPasswordAction(payload: unknown): Promise<ActionResult> {
  try {
    const actor = await requireRole(["owner", "manager", "staff"]);
    const meta = await getRequestMeta();
    const parsed = changePasswordSchema.safeParse(payload);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid password format.",
      };
    }

    const db = getDb();
    const rows = await db
      .select()
      .from(admins)
      .where(eq(admins.id, actor.id))
      .limit(1);
    const current = rows[0];
    if (!current) return { ok: false, error: "Account not found." };

    const valid = await bcrypt.compare(
      parsed.data.currentPassword,
      current.passwordHash,
    );
    if (!valid) {
      return { ok: false, error: "Current password is incorrect." };
    }

    const newHash = await bcrypt.hash(parsed.data.newPassword, 12);
    await db
      .update(admins)
      .set({ passwordHash: newHash, updatedAt: new Date().toISOString() })
      .where(eq(admins.id, actor.id));

    await writeAuditLog({
      adminId: actor.id,
      adminEmail: actor.email,
      action: "admin.password_change",
      entity: "admin",
      entityId: actor.id,
      ...meta,
    });

    return { ok: true, message: "Password updated successfully." };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to change password.",
    };
  }
}
