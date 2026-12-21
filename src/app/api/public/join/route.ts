import { NextResponse, type NextRequest } from "next/server";
import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { enquiries, members } from "@/db/schema";
import { getServerEnv } from "@/lib/env";
import { publicJoinInputSchema } from "@/lib/validators";
import { checkRateLimit } from "@/server/auth/rate-limit";
import { sendTransactionalEmail } from "@/server/integrations/resend";
import { registerMemberWithOptionalPlan } from "@/server/services/members";

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "local";

    const limit = await checkRateLimit(`join:ip:${ip}`, 8, 600);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again later." },
        { status: 429 },
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = publicJoinInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid registration details." },
        { status: 400 },
      );
    }

    if (parsed.data.website && parsed.data.website.length > 0) {
      return NextResponse.json({ ok: true });
    }

    const db = getDb();
    const existingMember = await db
      .select({ memberCode: members.memberCode })
      .from(members)
      .where(eq(members.phone, parsed.data.phone))
      .limit(1);

    if (existingMember[0]) {
      // Save an enquiry so reception follows up without leaking PII
      await db.insert(enquiries).values({
        name: parsed.data.fullName,
        phone: parsed.data.phone,
        email: parsed.data.email ?? null,
        message: "Visitor submitted Join Now form with an existing registered phone number.",
        source: "join_page",
        sourcePage: "/join",
        status: "new",
      });
      return NextResponse.json({
        ok: true,
        alreadyRegistered: true,
        message:
          "Your request has been logged for reception follow-up. Please visit the gym desk to activate or renew your pass.",
      });
    }

    const result = await registerMemberWithOptionalPlan(
      {
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        email: parsed.data.email,
        emergencyContactName: parsed.data.emergencyContactName,
        emergencyContactPhone: parsed.data.emergencyContactPhone,
        healthNotes: parsed.data.healthNotes,
        planId: parsed.data.planId || undefined,
        membershipStatus: "pending",
        consentAccepted: true,
      },
      null,
      {
        ip,
        userAgent: request.headers.get("user-agent")?.slice(0, 200) || "unknown",
      },
    );

    const env = getServerEnv();
    if (env.OWNER_NOTIFICATION_EMAIL) {
      void sendTransactionalEmail({
        to: env.OWNER_NOTIFICATION_EMAIL,
        subject: `New Join Request — ${result.member.fullName} (${result.member.memberCode})`,
        html: `<p><strong>Member Code:</strong> ${result.member.memberCode}</p>
               <p><strong>Name:</strong> ${result.member.fullName}</p>
               <p><strong>Phone:</strong> ${result.member.phone}</p>
               <p><strong>Status:</strong> Pending reception confirmation (online payment disabled)</p>`,
      });
    }

    return NextResponse.json(
      {
        ok: true,
        memberCode: result.member.memberCode,
        message:
          "Registration saved! Complete verification & payment directly at MG Fitness GYM reception.",
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("Public join registration failed:", err);
    return NextResponse.json(
      { error: "Unable to complete registration right now." },
      { status: 500 },
    );
  }
}
