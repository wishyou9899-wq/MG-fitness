import { NextResponse, type NextRequest } from "next/server";
import { adminLoginSchema } from "@/lib/validators";
import { checkRateLimit } from "@/server/auth/rate-limit";
import {
  createAdminSession,
  setSessionCookie,
  verifyAdminCredentials,
} from "@/server/auth/session";
import { writeAuditLog } from "@/server/services/audit";

export async function POST(request: NextRequest) {
  try {
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "local";
    const userAgent = request.headers.get("user-agent")?.slice(0, 200) || "unknown";

    const ipLimit = await checkRateLimit(`login:ip:${ip}`, 15, 300);
    if (!ipLimit.allowed) {
      return NextResponse.json(
        {
          error: `Too many login attempts. Please wait ${ipLimit.retryAfterSeconds}s.`,
        },
        { status: 429 },
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid login payload" },
        { status: 400 },
      );
    }

    const result = await verifyAdminCredentials(
      parsed.data.email,
      parsed.data.password,
    );

    if (!result.ok) {
      await writeAuditLog({
        adminEmail: parsed.data.email,
        action: "admin.login_failed",
        entity: "admin",
        entityId: parsed.data.email,
        ip,
        userAgent,
      });
      return NextResponse.json({ error: result.reason }, { status: 401 });
    }

    const session = await createAdminSession(result.admin.id, { ip, userAgent });
    await setSessionCookie(session.rawToken, session.expiresAt);

    await writeAuditLog({
      adminId: result.admin.id,
      adminEmail: result.admin.email,
      action: "admin.login_success",
      entity: "admin",
      entityId: result.admin.id,
      ip,
      userAgent,
    });

    return NextResponse.json({
      ok: true,
      admin: {
        name: result.admin.name,
        email: result.admin.email,
        role: result.admin.role,
      },
    });
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json(
      { error: "Unable to sign in right now. Please try again." },
      { status: 500 },
    );
  }
}
