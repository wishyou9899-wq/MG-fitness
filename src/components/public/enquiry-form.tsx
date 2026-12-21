"use client";

import { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function EnquiryForm({
  source = "website_contact",
  sourcePage = "/contact",
  defaultMessage = "",
}: {
  source?: "website_contact" | "whatsapp" | "plans_page" | "join_page" | "trial_page";
  sourcePage?: string;
  defaultMessage?: string;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState(defaultMessage);
  const [website, setWebsite] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);

    try {
      const res = await fetch("/api/public/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          message,
          source,
          sourcePage,
          website,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Could not send your enquiry.");
        setPending(false);
        return;
      }

      setSuccess(true);
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPending(false);
    }
  }

  if (success) {
    return (
      <div className="rounded-[var(--radius-lg)] border border-accent/40 bg-accent/10 p-6 text-center space-y-3">
        <CheckCircle2 className="mx-auto h-10 w-10 text-accent" />
        <h3 className="font-display text-2xl font-bold uppercase">
          Enquiry Received
        </h3>
        <p className="text-sm text-foreground-secondary">
          Thank you! Our team at MG Fitness GYM will get back to you shortly.
        </p>
        <Button variant="outline" size="sm" onClick={() => setSuccess(false)}>
          Send Another Enquiry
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

      {/* Honeypot */}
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
          <Label htmlFor="enq-name">Full Name *</Label>
          <Input
            id="enq-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="enq-phone">Mobile Number (+91) *</Label>
          <Input
            id="enq-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="98765 43210"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="enq-email">Email (Optional)</Label>
        <Input
          id="enq-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="enq-message">Message *</Label>
        <Textarea
          id="enq-message"
          required
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ask about timings, student plans, or personal coaching..."
        />
      </div>

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? (
          "Sending..."
        ) : (
          <>
            <Send className="h-4 w-4" /> Send Enquiry
          </>
        )}
      </Button>
    </form>
  );
}
