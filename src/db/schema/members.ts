import { sql } from "drizzle-orm";
import { check, index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { admins } from "./auth";
import { generateId, generateQrToken, timestampColumns } from "./helpers";

export const PLAN_DURATION_UNITS = ["days", "months"] as const;
export const PLAN_TYPES = [
  "monthly",
  "quarterly",
  "half_yearly",
  "annual",
  "custom",
] as const;
export const MEMBER_STATUSES = ["active", "inactive", "archived"] as const;
export const MEMBERSHIP_STATUSES = [
  "pending",
  "active",
  "expired",
  "frozen",
  "cancelled",
] as const;
export const ATTENDANCE_STATUSES = ["allowed", "denied"] as const;
export const PAYMENT_METHODS = [
  "razorpay",
  "cash",
  "upi",
  "card",
  "bank",
] as const;
export const PAYMENT_STATUSES = [
  "created",
  "authorized",
  "captured",
  "failed",
  "refunded",
  "partial_refund",
] as const;

export const membershipPlans = sqliteTable(
  "membership_plans",
  {
    id: text("id").primaryKey().$defaultFn(generateId),
    name: text("name").notNull(),
    slug: text("slug").notNull().unique(),
    description: text("description").notNull().default(""),
    pricePaise: integer("price_paise").notNull(),
    admissionFeePaise: integer("admission_fee_paise").notNull().default(0),
    durationValue: integer("duration_value").notNull(),
    durationUnit: text("duration_unit", { enum: PLAN_DURATION_UNITS })
      .notNull()
      .default("months"),
    planType: text("plan_type", { enum: PLAN_TYPES })
      .notNull()
      .default("monthly"),
    featuresJson: text("features_json").notNull().default("[]"),
    badge: text("badge"),
    isStudentOffer: integer("is_student_offer", { mode: "boolean" })
      .notNull()
      .default(false),
    isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
    sortOrder: integer("sort_order").notNull().default(0),
    deletedAt: text("deleted_at"),
    ...timestampColumns,
  },
  (table) => [
    check(
      "membership_plans_unit_check",
      sql`${table.durationUnit} IN ('days', 'months')`,
    ),
    check(
      "membership_plans_type_check",
      sql`${table.planType} IN ('monthly', 'quarterly', 'half_yearly', 'annual', 'custom')`,
    ),
    index("membership_plans_active_sort_idx").on(
      table.isActive,
      table.sortOrder,
    ),
  ],
);

export const members = sqliteTable(
  "members",
  {
    id: text("id").primaryKey().$defaultFn(generateId),
    memberCode: text("member_code").notNull().unique(),
    qrToken: text("qr_token").notNull().unique().$defaultFn(generateQrToken),
    fullName: text("full_name").notNull(),
    phone: text("phone").notNull().unique(),
    email: text("email"),
    gender: text("gender"),
    dateOfBirth: text("date_of_birth"),
    address: text("address"),
    emergencyContactName: text("emergency_contact_name"),
    emergencyContactPhone: text("emergency_contact_phone"),
    healthNotes: text("health_notes"),
    consentAccepted: integer("consent_accepted", { mode: "boolean" })
      .notNull()
      .default(false),
    consentAt: text("consent_at"),
    notes: text("notes"),
    status: text("status", { enum: MEMBER_STATUSES })
      .notNull()
      .default("active"),
    deletedAt: text("deleted_at"),
    ...timestampColumns,
  },
  (table) => [
    check(
      "members_status_check",
      sql`${table.status} IN ('active', 'inactive', 'archived')`,
    ),
    index("members_status_idx").on(table.status),
    index("members_created_idx").on(table.createdAt),
    index("members_phone_idx").on(table.phone),
  ],
);

export const memberships = sqliteTable(
  "memberships",
  {
    id: text("id").primaryKey().$defaultFn(generateId),
    memberId: text("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "restrict" }),
    planId: text("plan_id")
      .notNull()
      .references(() => membershipPlans.id, { onDelete: "restrict" }),
    status: text("status", { enum: MEMBERSHIP_STATUSES })
      .notNull()
      .default("pending"),
    startDate: text("start_date").notNull(),
    endDate: text("end_date").notNull(),
    freezeStartDate: text("freeze_start_date"),
    freezeEndDate: text("freeze_end_date"),
    frozenDaysTotal: integer("frozen_days_total").notNull().default(0),
    notes: text("notes"),
    createdByAdminId: text("created_by_admin_id").references(() => admins.id, {
      onDelete: "set null",
    }),
    ...timestampColumns,
  },
  (table) => [
    check(
      "memberships_status_check",
      sql`${table.status} IN ('pending', 'active', 'expired', 'frozen', 'cancelled')`,
    ),
    index("memberships_member_idx").on(table.memberId),
    index("memberships_status_end_idx").on(table.status, table.endDate),
  ],
);

export const attendanceLogs = sqliteTable(
  "attendance_logs",
  {
    id: text("id").primaryKey().$defaultFn(generateId),
    memberId: text("member_id").references(() => members.id, {
      onDelete: "set null",
    }),
    qrTokenScanned: text("qr_token_scanned").notNull(),
    memberCodeSnapshot: text("member_code_snapshot"),
    memberNameSnapshot: text("member_name_snapshot"),
    status: text("status", { enum: ATTENDANCE_STATUSES }).notNull(),
    reason: text("reason").notNull(),
    checkedInByAdminId: text("checked_in_by_admin_id").references(
      () => admins.id,
      { onDelete: "set null" },
    ),
    checkedInAt: text("checked_in_at")
      .notNull()
      .default(sql`(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))`),
  },
  (table) => [
    check(
      "attendance_status_check",
      sql`${table.status} IN ('allowed', 'denied')`,
    ),
    index("attendance_member_idx").on(table.memberId),
    index("attendance_checked_in_idx").on(table.checkedInAt),
  ],
);

// Financial schema retained for future payment phase (currently disabled in UI)
export const payments = sqliteTable(
  "payments",
  {
    id: text("id").primaryKey().$defaultFn(generateId),
    memberId: text("member_id")
      .notNull()
      .references(() => members.id, { onDelete: "restrict" }),
    membershipId: text("membership_id").references(() => memberships.id, {
      onDelete: "restrict",
    }),
    planId: text("plan_id").references(() => membershipPlans.id, {
      onDelete: "restrict",
    }),
    amountPaise: integer("amount_paise").notNull(),
    currency: text("currency").notNull().default("INR"),
    method: text("method", { enum: PAYMENT_METHODS }).notNull(),
    status: text("status", { enum: PAYMENT_STATUSES }).notNull(),
    razorpayOrderId: text("razorpay_order_id").unique(),
    razorpayPaymentId: text("razorpay_payment_id").unique(),
    razorpaySignature: text("razorpay_signature"),
    receiptNo: text("receipt_no"),
    notes: text("notes"),
    recordedByAdminId: text("recorded_by_admin_id").references(() => admins.id, {
      onDelete: "set null",
    }),
    paidAt: text("paid_at"),
    ...timestampColumns,
  },
  (table) => [
    index("payments_member_idx").on(table.memberId),
    index("payments_status_idx").on(table.status),
  ],
);

export const paymentEvents = sqliteTable("payment_events", {
  id: text("id").primaryKey().$defaultFn(generateId),
  eventId: text("event_id").notNull().unique(),
  eventType: text("event_type").notNull(),
  payloadJson: text("payload_json").notNull(),
  processedAt: text("processed_at"),
  ...timestampColumns,
});
