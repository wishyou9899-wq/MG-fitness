import { NextResponse } from "next/server";
import { getLibsqlClient } from "@/db";
import { SITE_DEFAULTS } from "@/lib/constants";

export async function GET() {
  try {
    const client = getLibsqlClient();
    await client.execute("SELECT 1");
    return NextResponse.json(
      {
        status: "ok",
        database: "connected",
        service: SITE_DEFAULTS.brandName,
        onlinePaymentsEnabled: SITE_DEFAULTS.onlinePaymentsEnabled,
        timestamp: new Date().toISOString(),
      },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      {
        status: "degraded",
        database: "unreachable",
        timestamp: new Date().toISOString(),
      },
      { status: 503 },
    );
  }
}
