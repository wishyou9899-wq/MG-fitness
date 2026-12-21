"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Edit3, Plus, Trash2 } from "lucide-react";
import {
  deleteTestimonialAction,
  saveTestimonialAction,
} from "@/app/admin/(protected)/actions";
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
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface TestimonialRow {
  id: string;
  displayName: string;
  quote: string;
  rating: number | null;
  source: string;
  hasConsent: boolean;
  consentDate: string | null;
  isApproved: boolean;
  isActive: boolean;
  sortOrder: number;
}

export function TestimonialsManager({
  testimonials,
}: {
  testimonials: TestimonialRow[];
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [displayName, setDisplayName] = useState("");
  const [source, setSource] = useState("Google review, verified by owner");
  const [rating, setRating] = useState("5");
  const [quote, setQuote] = useState("");
  const [consentDate, setConsentDate] = useState("");
  const [hasConsent, setHasConsent] = useState(false);
  const [isApproved, setIsApproved] = useState(false);
  const [sortOrder, setSortOrder] = useState("0");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function edit(t: TestimonialRow) {
    setEditingId(t.id);
    setDisplayName(t.displayName);
    setSource(t.source);
    setRating(t.rating ? String(t.rating) : "5");
    setQuote(t.quote);
    setConsentDate(t.consentDate || "");
    setHasConsent(t.hasConsent);
    setIsApproved(t.isApproved);
    setSortOrder(String(t.sortOrder));
  }

  function reset() {
    setEditingId(undefined);
    setDisplayName("");
    setSource("Google review, verified by owner");
    setRating("5");
    setQuote("");
    setConsentDate("");
    setHasConsent(false);
    setIsApproved(false);
    setSortOrder(String(testimonials.length + 1));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setFeedback(null);
    const res = await saveTestimonialAction({
      id: editingId,
      displayName,
      source,
      rating: rating ? Number(rating) : undefined,
      quote,
      hasConsent,
      consentDate: consentDate || undefined,
      isApproved,
      isActive: true,
      sortOrder: Number(sortOrder || 0),
    });
    setPending(false);
    if (!res.ok) {
      setFeedback(res.error);
      return;
    }
    setFeedback(res.message || "Testimonial saved.");
    reset();
    router.refresh();
  }

  async function onDelete(id: string) {
    if (!confirm("Delete this testimonial?")) return;
    await deleteTestimonialAction(id);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      {feedback && (
        <div className="rounded-[var(--radius-md)] border border-accent/40 bg-accent/10 px-4 py-2.5 text-sm text-accent">
          {feedback}
        </div>
      )}

      <Card className="border-border-strong">
        <CardHeader>
          <CardTitle>
            {editingId ? "Edit Testimonial" : "Add Verified Testimonial"}
          </CardTitle>
          <CardDescription>
            Only genuine, consent-verified reviews may be approved and shown on
            the public homepage.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-1">
                <Label>Display Name *</Label>
                <Input
                  required
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label>Verified Source *</Label>
                <Input
                  required
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label>Rating (1-5)</Label>
                <Input
                  type="number"
                  min={1}
                  max={5}
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label>Quote *</Label>
              <Textarea
                required
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <Label>Consent Date (Optional)</Label>
                <Input
                  type="date"
                  value={consentDate}
                  onChange={(e) => setConsentDate(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label>Sort Order</Label>
                <Input
                  type="number"
                  min={0}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-6 text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasConsent}
                  onChange={(e) => setHasConsent(e.target.checked)}
                  className="h-4 w-4 accent-[#22c55e]"
                />
                Member gave explicit consent to publish
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isApproved}
                  onChange={(e) => setIsApproved(e.target.checked)}
                  className="h-4 w-4 accent-[#22c55e]"
                />
                Approved for public homepage
              </label>
            </div>

            <div className="flex gap-2">
              <Button type="submit" disabled={pending}>
                <Plus className="h-4 w-4" />{" "}
                {editingId ? "Update" : "Add Testimonial"}
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={reset}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        {testimonials.map((t) => (
          <Card key={t.id} className="border-border-strong">
            <CardHeader className="flex flex-row items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <CardTitle className="text-xl">{t.displayName}</CardTitle>
                  <Badge variant={t.isApproved ? "success" : "warning"}>
                    {t.isApproved ? "Published" : "Draft"}
                  </Badge>
                </div>
                <CardDescription>{t.source}</CardDescription>
              </div>
              <div className="flex gap-1">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => edit(t)}
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  onClick={() => onDelete(t.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="text-sm text-foreground-secondary">
              &ldquo;{t.quote}&rdquo;
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
