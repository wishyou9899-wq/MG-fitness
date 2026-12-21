import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getRecentAuditLogs } from "@/db/queries/admin";
import { requireRole } from "@/server/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogPage() {
  await requireRole(["owner", "manager"]);
  const logs = await getRecentAuditLogs(100);

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold uppercase">
          Audit Log
        </h1>
        <p className="text-sm text-muted-foreground">
          Read-only trail of admin logins, member registrations, content edits,
          and settings updates.
        </p>
      </div>

      <Card className="border-border-strong">
        <CardHeader>
          <CardTitle>Recent Events ({logs.length})</CardTitle>
          <CardDescription>Most recent 100 entries.</CardDescription>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="text-sm text-muted-foreground">No audit logs yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-border uppercase text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-4">Timestamp</th>
                    <th className="py-2 pr-4">Actor</th>
                    <th className="py-2 pr-4">Action</th>
                    <th className="py-2 pr-4">Entity</th>
                    <th className="py-2">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {logs.map((row) => (
                    <tr key={row.id}>
                      <td className="py-2.5 pr-4 font-mono text-muted-foreground">
                        {row.createdAt.slice(0, 19).replace("T", " ")}
                      </td>
                      <td className="py-2.5 pr-4">
                        {row.adminEmailSnapshot || "system"}
                      </td>
                      <td className="py-2.5 pr-4">
                        <Badge variant="secondary">{row.action}</Badge>
                      </td>
                      <td className="py-2.5 pr-4 font-mono text-accent">
                        {row.entity}:{row.entityId.slice(0, 12)}
                      </td>
                      <td className="py-2.5 font-mono text-muted-foreground">
                        {row.ip || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
