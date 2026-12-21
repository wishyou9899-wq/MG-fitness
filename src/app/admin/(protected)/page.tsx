import Link from "next/link";
import {
  AlertTriangle,
  CalendarClock,
  Inbox,
  MessageCircle,
  QrCode,
  Users,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAdminOverviewStats } from "@/db/queries/admin";
import { buildWhatsAppUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const stats = await getAdminOverviewStats();

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase tracking-wide">
            MG Fitness GYM — Overview
          </h1>
          <p className="text-sm text-muted-foreground">
            Live database figures for {stats.todayIst} (IST). Online payments
            disabled per owner preference.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm">
            <Link href="/admin/check-in">
              <QrCode className="h-4 w-4" /> Open QR Scanner
            </Link>
          </Button>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/members">+ New Entry / Member</Link>
          </Button>
        </div>
      </div>

      {/* SETUP CHECKLIST */}
      {stats.missingRequiredSettings.length > 0 && (
        <Card className="border-warning/50 bg-warning/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl text-warning">
              <AlertTriangle className="h-5 w-5" /> Setup Incomplete (
              {stats.missingRequiredSettings.length} items missing)
            </CardTitle>
            <CardDescription>
              These verified business fields are unset and hidden gracefully on
              the public site until you add them.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {stats.missingRequiredSettings.map((item) => (
                <Badge key={item.key} variant="warning">
                  {item.label}
                </Badge>
              ))}
            </div>
            <Button asChild size="sm">
              <Link href="/admin/settings">Complete in Settings &rarr;</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* KPI GRID */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="border-border-strong">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Total / Active Members</span>
              <Users className="h-4 w-4 text-accent" />
            </CardDescription>
            <CardTitle className="font-mono text-3xl text-foreground">
              {stats.totalMembers}{" "}
              <span className="text-lg text-accent">
                ({stats.activeMembers} active)
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {stats.expiredMembers} expired &middot; {stats.pendingMembers}{" "}
            pending
          </CardContent>
        </Card>

        <Card className="border-border-strong">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Expiring Soon</span>
              <CalendarClock className="h-4 w-4 text-warning" />
            </CardDescription>
            <CardTitle className="font-mono text-3xl text-foreground">
              {stats.expiringIn7Days.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Within 7 days ({stats.expiringIn30DaysCount} within 30 days)
          </CardContent>
        </Card>

        <Card className="border-border-strong">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>New Enquiries &amp; Trials</span>
              <Inbox className="h-4 w-4 text-accent" />
            </CardDescription>
            <CardTitle className="font-mono text-3xl text-foreground">
              {stats.newEnquiriesCount} / {stats.upcomingTrialsCount}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Unread enquiries / upcoming 7-day trials
          </CardContent>
        </Card>

        <Card className="border-border-strong">
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Today&apos;s QR Check-Ins</span>
              <QrCode className="h-4 w-4 text-accent" />
            </CardDescription>
            <CardTitle className="font-mono text-3xl text-foreground">
              {stats.todayCheckIns}
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            Logged via Reception QR Scanner
          </CardContent>
        </Card>
      </div>

      {/* EXPIRING MEMBERS + RECENT ACTIVITY */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border-strong">
          <CardHeader>
            <CardTitle className="text-xl">Expiring Within 7 Days</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.expiringIn7Days.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No active memberships expiring in the next 7 days.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {stats.expiringIn7Days.map((m) => {
                  const wa = buildWhatsAppUrl(
                    m.phone,
                    `Hi ${m.fullName}, your MG Fitness GYM membership (${m.memberCode}) expires on ${m.endDate}. Visit reception to renew!`,
                  );
                  return (
                    <div
                      key={m.memberId}
                      className="flex items-center justify-between gap-2 py-2.5 text-sm"
                    >
                      <div>
                        <p className="font-semibold">
                          {m.fullName}{" "}
                          <span className="font-mono text-xs text-accent">
                            ({m.memberCode})
                          </span>
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Ends {m.endDate} ({m.daysLeft}d left)
                        </p>
                      </div>
                      {wa && (
                        <Button asChild size="sm" variant="outline">
                          <a href={wa} target="_blank" rel="noopener noreferrer">
                            <MessageCircle className="h-3.5 w-3.5 text-accent" />{" "}
                            Remind
                          </a>
                        </Button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border-strong">
          <CardHeader>
            <CardTitle className="text-xl">Recent Audit Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.recentAudit.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No recent audit events.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {stats.recentAudit.map((a) => (
                  <div key={a.id} className="py-2 text-xs">
                    <p className="font-semibold text-foreground">
                      {a.action}{" "}
                      <span className="font-mono text-accent">
                        ({a.entity})
                      </span>
                    </p>
                    <p className="text-muted-foreground">
                      {a.adminEmailSnapshot || "system"} &middot;{" "}
                      {a.createdAt.slice(0, 19).replace("T", " ")}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
