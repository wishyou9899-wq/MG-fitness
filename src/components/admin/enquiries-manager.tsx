"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MessageCircle, Phone } from "lucide-react";
import { updateEnquiryStatusAction } from "@/app/admin/(protected)/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { buildWhatsAppUrl } from "@/lib/utils";

interface EnquiryRow {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  message: string;
  source: string;
  sourcePage: string;
  status: "new" | "contacted" | "follow_up" | "converted" | "lost";
  createdAt: string;
}

export function EnquiriesManager({ enquiries }: { enquiries: EnquiryRow[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<string>("all");
  const [noteById, setNoteById] = useState<Record<string, string>>({});
  const [pendingId, setPendingId] = useState<string | null>(null);

  const visible =
    filter === "all"
      ? enquiries
      : enquiries.filter((e) => e.status === filter);

  async function onStatusChange(
    id: string,
    status: EnquiryRow["status"],
  ) {
    setPendingId(id);
    await updateEnquiryStatusAction(id, status, noteById[id]);
    setNoteById((prev) => ({ ...prev, [id]: "" }));
    setPendingId(null);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {["all", "new", "contacted", "follow_up", "converted", "lost"].map(
          (st) => (
            <Button
              key={st}
              type="button"
              size="sm"
              variant={filter === st ? "default" : "outline"}
              onClick={() => setFilter(st)}
              className="capitalize"
            >
              {st.replace("_", " ")}
            </Button>
          ),
        )}
      </div>

      {visible.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No Enquiries</CardTitle>
            <CardDescription>
              Incoming enquiries from the Contact and Plans pages appear here.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="space-y-4">
          {visible.map((e) => {
            const wa = buildWhatsAppUrl(
              e.phone,
              `Hi ${e.name}, thanks for contacting MG Fitness GYM!`,
            );
            return (
              <Card key={e.id} className="border-border-strong">
                <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="text-xl">{e.name}</CardTitle>
                      <Badge
                        variant={
                          e.status === "new"
                            ? "warning"
                            : e.status === "converted"
                              ? "success"
                              : "secondary"
                        }
                      >
                        {e.status.replace("_", " ")}
                      </Badge>
                    </div>
                    <CardDescription>
                      {e.phone} {e.email ? `· ${e.email}` : ""} &middot; Source:{" "}
                      {e.sourcePage} &middot; {e.createdAt.slice(0, 10)}
                    </CardDescription>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button asChild size="sm" variant="outline">
                      <a href={`tel:${e.phone}`}>
                        <Phone className="h-3.5 w-3.5" /> Call
                      </a>
                    </Button>
                    {wa && (
                      <Button asChild size="sm" variant="secondary">
                        <a href={wa} target="_blank" rel="noopener noreferrer">
                          <MessageCircle className="h-3.5 w-3.5 text-accent" />{" "}
                          WhatsApp
                        </a>
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="rounded-[var(--radius-md)] bg-canvas p-3 text-sm text-foreground-secondary">
                    {e.message}
                  </p>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <Input
                      value={noteById[e.id] || ""}
                      onChange={(ev) =>
                        setNoteById((prev) => ({
                          ...prev,
                          [e.id]: ev.target.value,
                        }))
                      }
                      placeholder="Optional internal note..."
                      className="flex-1"
                    />
                    <select
                      aria-label={`Update status for ${e.name}`}
                      value={e.status}
                      disabled={pendingId === e.id}
                      onChange={(ev) =>
                        onStatusChange(
                          e.id,
                          ev.target.value as EnquiryRow["status"],
                        )
                      }
                      className="min-h-11 rounded-[var(--radius-md)] border border-border-strong bg-canvas px-3 text-sm"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="follow_up">Follow Up</option>
                      <option value="converted">Converted</option>
                      <option value="lost">Lost</option>
                    </select>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
