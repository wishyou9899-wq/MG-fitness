import { QrCheckInStation } from "@/components/admin/qr-checkin-station";
import { getRecentAttendanceLogs } from "@/db/queries/admin";

export const dynamic = "force-dynamic";

export default async function AdminCheckInPage() {
  const logs = await getRecentAttendanceLogs(50);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase">
          Entry &amp; QR Check-In Station
        </h1>
        <p className="text-sm text-muted-foreground">
          Scan a member&apos;s unique QR pass at the front desk to verify
          membership status and log entry.
        </p>
      </div>

      <QrCheckInStation initialLogs={logs} />
    </div>
  );
}
