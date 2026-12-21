import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "@/db";
import { enquiries } from "@/db/schema";
import { getServerEnv } from "@/lib/env";
import { enquiryInputSchema } from "@/lib/validators";
import { checkRateLimit } from "@/server/auth/rate-limit";
import { sendTransactionalEmail } from "@/server/integrations/resend";

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "local";

    const limit = await checkRateLimit(`enquiry:ip:${ip}`, 10, 600);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Too many submissions. Please try again in a few minutes." },
        { status: 429 },
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = enquiryInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid form input." },
        { status: 400 },
      );
    }

    if (parsed.data.website && parsed.data.website.length > 0) {
      return NextResponse.json({ ok: true });
    }

    const db = getDb();
    const [created] = await db
      .insert(enquiries)
      .values({
        name: parsed.data.name,
        phone: parsed.data.phone,
        email: parsed.data.email ?? null,
        message: parsed.data.message,
        source: parsed.data.source,
        sourcePage: parsed.data.sourcePage,
        status: "new",
      })
      .returning({ id: enquiries.id });

    const env = getServerEnv();
    if (env.OWNER_NOTIFICATION_EMAIL) {
      void sendTransactionalEmail({
        to: env.OWNER_NOTIFICATION_EMAIL,
        subject: `New Enquiry — ${parsed.data.name} (${parsed.data.phone})`,
        html: `<p><strong>Name:</strong> ${parsed.data.name}</p>
               <p><strong>Phone:</strong> ${parsed.data.phone}</p>
               <p><strong>Page:</strong> ${parsed.data.sourcePage}</p>
               <p><strong>Message:</strong> ${parsed.data.message}</p>`,
      });
    }

    return NextResponse.json({ ok: true, id: created?.id }, { status: 201 });
  } catch (err) {
    console.error("Enquiry submit failed:", err);
    return NextResponse.json(
      { error: "Unable to save your enquiry right now." },
      { status: 500 },
    );
  }
}
