import { NextResponse, type NextRequest } from "next/server";
import { AuthError, requireRole } from "@/server/auth/session";
import { verifyAndRecordQrCheckIn } from "@/server/services/members";

export async function POST(request: NextRequest) {
  try {
    const actor = await requireRole(["owner", "manager", "staff"]);
    const body = (await request.json().catch(() => null)) as {
      code?: string;
    } | null;

    if (!body?.code || typeof body.code !== "string") {
      return NextResponse.json(
        { error: "Scan a QR pass or enter a member code." },
        { status: 400 },
      );
    }

    const result = await verifyAndRecordQrCheckIn(body.code, actor);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Unable to verify check-in.",
      },
      { status: 400 },
    );
  }
}
