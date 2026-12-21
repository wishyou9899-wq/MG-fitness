"use client";

import { useState } from "react";
import { CalendarCheck2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const TRIAL_SLOTS = [
  "Morning (6:00 AM – 9:00 AM)",
  "Midday (9:00 AM – 12:00 PM)",
  "Afternoon (12:00 PM – 4:00 PM)",
  "Evening (4:00 PM – 7:00 PM)",
  "Night (7:00 PM – 10:00 PM)",
];

const FITNESS_GOALS = [
  "Muscle Building & Strength",
  "Fat Loss & Conditioning",
  "General Fitness & Energy",
  "Personal Training Assessment",
  "Student Semester Membership",
];

export function TrialBookingForm({ minDate }: { minDate: string }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [preferredDate, setPreferredDate] = useState(minDate);
  const [preferredSlot, setPreferredSlot] = useState(TRIAL_SLOTS[0]!);
  const [fitnessGoal, setFitnessGoal] = useState(FITNESS_GOALS[0]!);
  const [notes, setNotes] = useState("");
  const [website, setWebsite] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [booked, setBooked] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);

    try {
      const res = await fetch("/api/public/trial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          preferredDate,
          preferredSlot,
          fitnessGoal,
          notes,
          website,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Unable to book your trial.");
        setPending(false);
        return;
      }
      setBooked(true);
    } catch {
      setError("Network error while booking. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (booked) {
    return (
      <div className="rounded-[var(--radius-lg)] border border-accent/40 bg-accent/10 p-6 text-center space-y-3">
        <CheckCircle2 className="mx-auto h-10 w-10 text-accent" />
        <h3 className="font-display text-2xl font-bold uppercase">
          Free Trial Request Saved
        </h3>
        <p className="text-sm text-foreground-secondary">
          Scheduled for <strong>{preferredDate}</strong> ({preferredSlot}).
          Carry clean indoor shoes and a towel when you visit MG Fitness GYM,
          Law Gate.
        </p>
        <Button variant="outline" size="sm" onClick={() => setBooked(false)}>
          Book Another Slot
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-[var(--radius-md)] border border-danger/50 bg-danger/10 px-3.5 py-2.5 text-sm text-danger"
        >
          {error}
        </div>
      )}

      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="trial-name">Full Name *</Label>
          <Input
            id="trial-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="trial-phone">Mobile Number (+91) *</Label>
          <Input
            id="trial-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="98765 43210"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="trial-date">Preferred Date *</Label>
          <Input
            id="trial-date"
            type="date"
            min={minDate}
            required
            value={preferredDate}
            onChange={(e) => setPreferredDate(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="trial-slot">Preferred Time Slot *</Label>
          <select
            id="trial-slot"
            value={preferredSlot}
            onChange={(e) => setPreferredSlot(e.target.value)}
            className="flex min-h-11 w-full rounded-[var(--radius-md)] border border-border-strong bg-canvas px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-accent"
          >
            {TRIAL_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="trial-goal">Primary Fitness Goal *</Label>
          <select
            id="trial-goal"
            value={fitnessGoal}
            onChange={(e) => setFitnessGoal(e.target.value)}
            className="flex min-h-11 w-full rounded-[var(--radius-md)] border border-border-strong bg-canvas px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-accent"
          >
            {FITNESS_GOALS.map((goal) => (
              <option key={goal} value={goal}>
                {goal}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="trial-email">Email (Optional)</Label>
          <Input
            id="trial-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="trial-notes">Experience / Notes (Optional)</Label>
        <Textarea
          id="trial-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Beginner, returning after a break, or specific focus..."
        />
      </div>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? (
          "Booking Trial..."
        ) : (
          <>
            <CalendarCheck2 className="h-4 w-4" /> Book My Free Trial
          </>
        )}
      </Button>
    </form>
  );
}
