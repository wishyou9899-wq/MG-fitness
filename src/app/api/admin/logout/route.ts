import { NextResponse } from "next/server";
import {
  getCurrentAdmin,
  getRequestMeta,
  invalidateCurrentSession,
} from "@/server/auth/session";
import { writeAuditLog } from "@/server/services/audit";

export async function POST() {
  const actor = await getCurrentAdmin();
  const meta = await getRequestMeta();

  if (actor) {
    await writeAuditLog({
      adminId: actor.id,
      adminEmail: actor.email,
      action: "admin.logout",
      entity: "admin",
      entityId: actor.id,
      ip: meta.ip,
      userAgent: meta.userAgent,
    });
  }

  await invalidateCurrentSession();
  return NextResponse.json({ ok: true });
}
