import type { Metadata } from "next";
import Link from "next/link";
import { Check, MessageCircle } from "lucide-react";
import { Reveal } from "@/components/public/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getActivePlans, getPublicSettings } from "@/db/queries/public";
import { buildWhatsAppUrl, formatInrFromPaise } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Membership Plans",
  description:
    "Explore gym membership plans at MG Fitness GYM, Law Gate, Phagwara near LPU.",
};

export default async function PlansPage() {
  const [plans, settings] = await Promise.all([
    getActivePlans(),
    getPublicSettings(),
  ]);

  const gymName = settings.gym_name || "MG Fitness GYM";

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6 sm:py-16">
      <div className="space-y-3 animate-fade-up">
        <Badge>Memberships</Badge>
        <h1 className="font-display text-4xl font-extrabold uppercase sm:text-5xl">
          Membership Plans
        </h1>
        <p className="max-w-2xl text-base text-foreground-secondary">
          Select a membership option below to pre-register online. Payments are
          settled directly at the MG Fitness GYM reception desk.
        </p>
      </div>

      {plans.length === 0 ? (
        <Card className="border-border-strong">
          <CardHeader>
            <CardTitle>Plans &amp; Rates Available at Reception</CardTitle>
            <CardDescription>
              Our current student and standard membership packages are managed
              in the gym admin dashboard and shared directly at reception.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/join">Pre-Register Online</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/free-trial">Book a Free Trial</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/contact">Send an Enquiry</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan, idx) => {
            let features: string[] = [];
            try {
              features = JSON.parse(plan.featuresJson);
            } catch {
              features = [];
            }
            const perMonthPaise =
              plan.durationUnit === "months" && plan.durationValue > 1
                ? Math.round(plan.pricePaise / plan.durationValue)
                : null;
            const waUrl = buildWhatsAppUrl(
              settings.whatsapp_number,
              `Hi ${gymName}, I want to enquire about the ${plan.name} plan.`,
            );

            return (
              <Reveal key={plan.id} delayMs={idx * 60}>
                <Card className="flex h-full flex-col justify-between border-border-strong transition-all duration-300 hover:-translate-y-1 hover:border-accent">
                  <CardHeader>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <CardTitle>{plan.name}</CardTitle>
                      <div className="flex gap-1.5">
                        {plan.isStudentOffer && (
                          <Badge variant="success">LPU / Student</Badge>
                        )}
                        {plan.badge && <Badge>{plan.badge}</Badge>}
                      </div>
                    </div>
                    <div className="pt-2">
                      <span className="font-mono text-4xl font-bold text-accent">
                        {formatInrFromPaise(plan.pricePaise)}
                      </span>
                      <span className="ml-2 text-xs text-muted-foreground">
                        / {plan.durationValue} {plan.durationUnit}
                      </span>
                      {perMonthPaise && (
                        <p className="mt-1 font-mono text-xs text-muted-foreground">
                          Effective {formatInrFromPaise(perMonthPaise)}/month
                        </p>
                      )}
                      {plan.admissionFeePaise > 0 && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          + {formatInrFromPaise(plan.admissionFeePaise)}{" "}
                          one-time registration
                        </p>
                      )}
                    </div>
                    {plan.description && (
                      <CardDescription>{plan.description}</CardDescription>
                    )}
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {features.length > 0 && (
                      <ul className="space-y-2 text-sm text-foreground-secondary">
                        {features.map((feat, fIdx) => (
                          <li key={fIdx} className="flex items-start gap-2">
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="space-y-2 pt-2">
                      <Button asChild className="w-full">
                        <Link href={`/join?plan=${plan.id}`}>
                          Register for Plan
                        </Link>
                      </Button>
                      {waUrl && (
                        <Button asChild variant="outline" className="w-full">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <MessageCircle className="h-4 w-4 text-accent" />{" "}
                            Enquire on WhatsApp
                          </a>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Reveal>
            );
          })}
        </div>
      )}
    </div>
  );
}
