"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";
import { updateTrialStatusAction } from "@/app/admin/(protected)/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { buildWhatsAppUrl } from "@/lib/utils";

interface TrialRow {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  preferredDate: string;
  preferredSlot: string;
  fitnessGoal: string;
  notes: string | null;
  status: "pending" | "confirmed" | "completed" | "no_show" | "cancelled";
}

export function TrialsManager({ trials }: { trials: TrialRow[] }) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function onStatusChange(id: string, status: TrialRow["status"]) {
    setPendingId(id);
    await updateTrialStatusAction(id, status);
    setPendingId(null);
    router.refresh();
  }

  if (trials.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Free Trial Bookings Yet</CardTitle>
          <CardDescription>
            Visitors who submit the /free-trial form appear here.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {trials.map((t) => {
        const wa = buildWhatsAppUrl(
          t.phone,
          `Hi ${t.name}, your free trial at MG Fitness GYM on ${t.preferredDate} (${t.preferredSlot}) is confirmed!`,
        );
        return (
          <Card key={t.id} className="border-border-strong">
            <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle className="text-xl">{t.name}</CardTitle>
                  <Badge
                    variant={
                      t.status === "confirmed" || t.status === "completed"
                        ? "success"
                        : t.status === "pending"
                          ? "warning"
                          : "outline"
                    }
                  >
                    {t.status}
                  </Badge>
                </div>
                <CardDescription>
                  {t.preferredDate} &middot; {t.preferredSlot} &middot; Goal:{" "}
                  {t.fitnessGoal}
                </CardDescription>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm" variant="outline">
                  <a href={`tel:${t.phone}`}>
                    <Phone className="h-3.5 w-3.5" /> {t.phone}
                  </a>
                </Button>
                {wa && (
                  <Button asChild size="sm" variant="secondary">
                    <a href={wa} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="h-3.5 w-3.5 text-accent" />{" "}
                      Confirm on WhatsApp
                    </a>
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-foreground-secondary">
                {t.notes || "No extra notes provided."}
              </p>
              <select
                aria-label={`Status for ${t.name}`}
                value={t.status}
                disabled={pendingId === t.id}
                onChange={(e) =>
                  onStatusChange(t.id, e.target.value as TrialRow["status"])
                }
                className="min-h-11 rounded-[var(--radius-md)] border border-border-strong bg-canvas px-3 text-sm"
              >
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="no_show">No Show</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
