import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getServerEnv } from "@/lib/env";
import { checkRateLimit } from "@/server/auth/rate-limit";
import { AuthError, requireRole } from "@/server/auth/session";

export async function POST() {
  try {
    const actor = await requireRole(["owner", "manager"]);
    const limit = await checkRateLimit(`cloudinary-sign:${actor.id}`, 30, 600);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Upload signature rate limit reached." },
        { status: 429 },
      );
    }

    const env = getServerEnv();
    if (
      !env.CLOUDINARY_CLOUD_NAME ||
      !env.CLOUDINARY_API_KEY ||
      !env.CLOUDINARY_API_SECRET
    ) {
      return NextResponse.json(
        {
          error:
            "Cloudinary environment variables are not configured yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET or paste an image URL.",
        },
        { status: 501 },
      );
    }

    const timestamp = Math.floor(Date.now() / 1000);
    const folder = "mg-fitness-gym";
    const toSign = `folder=${folder}&timestamp=${timestamp}${env.CLOUDINARY_API_SECRET}`;
    const signature = crypto.createHash("sha1").update(toSign).digest("hex");

    return NextResponse.json({
      timestamp,
      folder,
      signature,
      cloudName: env.CLOUDINARY_CLOUD_NAME,
      apiKey: env.CLOUDINARY_API_KEY,
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      { error: "Failed to generate upload signature." },
      { status: 500 },
    );
  }
}
