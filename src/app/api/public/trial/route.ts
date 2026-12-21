import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "@/db";
import { trialBookings } from "@/db/schema";
import { getServerEnv } from "@/lib/env";
import { trialBookingInputSchema } from "@/lib/validators";
import { checkRateLimit } from "@/server/auth/rate-limit";
import { sendTransactionalEmail } from "@/server/integrations/resend";
import { getTodayIstDate } from "@/server/services/membership-logic";

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "local";

    const limit = await checkRateLimit(`trial:ip:${ip}`, 8, 600);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many booking requests. Please wait a few minutes." },
        { status: 429 },
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = trialBookingInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid booking details." },
        { status: 400 },
      );
    }

    if (parsed.data.website && parsed.data.website.length > 0) {
      return NextResponse.json({ ok: true });
    }

    const todayIst = getTodayIstDate();
    if (parsed.data.preferredDate < todayIst) {
      return NextResponse.json(
        { error: "Please choose today or a future date for your free trial." },
        { status: 400 },
      );
    }

    const db = getDb();
    const [created] = await db
      .insert(trialBookings)
      .values({
        name: parsed.data.name,
        phone: parsed.data.phone,
        email: parsed.data.email ?? null,
        preferredDate: parsed.data.preferredDate,
        preferredSlot: parsed.data.preferredSlot,
        fitnessGoal: parsed.data.fitnessGoal,
        notes: parsed.data.notes ?? null,
        status: "pending",
      })
      .returning({ id: trialBookings.id });

    const env = getServerEnv();
    if (env.OWNER_NOTIFICATION_EMAIL) {
      void sendTransactionalEmail({
        to: env.OWNER_NOTIFICATION_EMAIL,
        subject: `New Free Trial Booking — ${parsed.data.name} (${parsed.data.preferredDate})`,
        html: `<p><strong>Name:</strong> ${parsed.data.name}</p>
               <p><strong>Phone:</strong> ${parsed.data.phone}</p>
               <p><strong>Date:</strong> ${parsed.data.preferredDate} (${parsed.data.preferredSlot})</p>
               <p><strong>Goal:</strong> ${parsed.data.fitnessGoal}</p>`,
      });
    }

    if (parsed.data.email) {
      void sendTransactionalEmail({
        to: parsed.data.email,
        subject: "MG Fitness GYM — Free Trial Request Received",
        html: `<p>Hi ${parsed.data.name},</p>
               <p>We received your free trial request for <strong>${parsed.data.preferredDate}</strong> (${parsed.data.preferredSlot}) at MG Fitness GYM, Law Gate.</p>
               <p>Our desk will confirm your visit shortly.</p>`,
      });
    }

    return NextResponse.json({ ok: true, id: created?.id }, { status: 201 });
  } catch (err) {
    console.error("Trial booking submit failed:", err);
    return NextResponse.json(
      { error: "Unable to book your trial right now." },
      { status: 500 },
    );
  }
}
