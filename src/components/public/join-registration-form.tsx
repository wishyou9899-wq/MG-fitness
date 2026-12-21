"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatInrFromPaise } from "@/lib/utils";

interface PublicPlanOption {
  id: string;
  name: string;
  pricePaise: number;
  durationValue: number;
  durationUnit: string;
}

export function JoinRegistrationForm({
  plans,
  initialPlanId,
}: {
  plans: PublicPlanOption[];
  initialPlanId?: string;
}) {
  const [planId, setPlanId] = useState(
    initialPlanId || plans[0]?.id || "",
  );
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [emergencyContactName, setEmergencyContactName] = useState("");
  const [emergencyContactPhone, setEmergencyContactPhone] = useState("");
  const [healthNotes, setHealthNotes] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [website, setWebsite] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    memberCode?: string;
    message: string;
  } | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);

    try {
      const res = await fetch("/api/public/join", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          email,
          planId: planId || undefined,
          emergencyContactName,
          emergencyContactPhone,
          healthNotes,
          consentAccepted,
          website,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        memberCode?: string;
        message?: string;
      };
      if (!res.ok) {
        setError(data.error || "Unable to complete registration.");
        setPending(false);
        return;
      }

      setResult({
        memberCode: data.memberCode,
        message:
          data.message ||
          "Registration received! Visit MG Fitness GYM reception to activate your pass.",
      });
    } catch {
      setError("Network error. Please retry.");
    } finally {
      setPending(false);
    }
  }

  if (result) {
    return (
      <div className="rounded-[var(--radius-lg)] border border-accent/40 bg-accent/10 p-6 text-center space-y-3">
        <CheckCircle2 className="mx-auto h-10 w-10 text-accent" />
        <h3 className="font-display text-2xl font-bold uppercase">
          Registration Saved
        </h3>
        {result.memberCode && (
          <p className="font-mono text-base font-bold text-accent">
            Reference Code: {result.memberCode}
          </p>
        )}
        <p className="text-sm text-foreground-secondary">{result.message}</p>
        <p className="text-xs text-muted-foreground">
          Once confirmed at reception, staff will activate your membership and
          share your personal entry QR pass.
        </p>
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

      {plans.length > 0 ? (
        <div className="space-y-1.5">
          <Label htmlFor="join-plan">Select Membership Plan</Label>
          <select
            id="join-plan"
            value={planId}
            onChange={(e) => setPlanId(e.target.value)}
            className="flex min-h-11 w-full rounded-[var(--radius-md)] border border-border-strong bg-canvas px-3 py-2 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-accent"
          >
            {plans.map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.name} — {formatInrFromPaise(plan.pricePaise)} (
                {plan.durationValue} {plan.durationUnit})
              </option>
            ))}
          </select>
        </div>
      ) : (
        <div className="rounded-[var(--radius-md)] border border-border-strong bg-elevated px-4 py-3 text-xs text-foreground-secondary">
          Membership plan rates are finalized directly at the MG Fitness GYM
          reception desk. Submit your registration below to reserve your spot.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="join-name">Full Name *</Label>
          <Input
            id="join-name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="join-phone">Mobile Number (+91) *</Label>
          <Input
            id="join-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="98765 43210"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="join-email">Email (Optional)</Label>
        <Input
          id="join-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="join-ec-name">Emergency Contact Name (Optional)</Label>
          <Input
            id="join-ec-name"
            value={emergencyContactName}
            onChange={(e) => setEmergencyContactName(e.target.value)}
            placeholder="Parent / friend name"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="join-ec-phone">Emergency Contact Phone (Optional)</Label>
          <Input
            id="join-ec-phone"
            value={emergencyContactPhone}
            onChange={(e) => setEmergencyContactPhone(e.target.value)}
            placeholder="+91..."
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="join-health">
          Health / Injury Note (Optional)
        </Label>
        <Textarea
          id="join-health"
          value={healthNotes}
          onChange={(e) => setHealthNotes(e.target.value)}
          placeholder="Any injuries or medical conditions trainers should be aware of"
        />
      </div>

      <label className="flex items-start gap-3 rounded-[var(--radius-md)] border border-border bg-elevated/60 p-3 text-xs text-foreground-secondary cursor-pointer">
        <input
          type="checkbox"
          required
          checked={consentAccepted}
          onChange={(e) => setConsentAccepted(e.target.checked)}
          className="mt-0.5 h-4 w-4 accent-[#22c55e]"
        />
        <span>
          I accept the{" "}
          <Link href="/legal/terms" className="text-accent underline">
            Terms &amp; Conditions
          </Link>
          ,{" "}
          <Link href="/legal/gym-rules" className="text-accent underline">
            Gym Rules
          </Link>
          , and{" "}
          <Link href="/legal/privacy" className="text-accent underline">
            Privacy Policy
          </Link>
          .
        </span>
      </label>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? (
          "Submitting Registration..."
        ) : (
          <>
            <UserPlus className="h-4 w-4" /> Complete Pre-Registration
          </>
        )}
      </Button>
    </form>
  );
}
