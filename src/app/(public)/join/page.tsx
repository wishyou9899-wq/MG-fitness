import type { Metadata } from "next";
import { JoinRegistrationForm } from "@/components/public/join-registration-form";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getActivePlans } from "@/db/queries/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Join Now",
  description:
    "Pre-register for membership at MG Fitness GYM in Law Gate, Phagwara near LPU.",
};

export default async function JoinPage({
  searchParams,
}: {
  searchParams: Promise<{ plan?: string }>;
}) {
  const [plans, params] = await Promise.all([getActivePlans(), searchParams]);

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-12 sm:px-6 sm:py-16">
      <div className="space-y-3 animate-fade-up">
        <Badge>Member Pre-Registration</Badge>
        <h1 className="font-display text-4xl font-extrabold uppercase sm:text-5xl">
          Join MG Fitness GYM
        </h1>
        <p className="text-base text-foreground-secondary">
          Submit your details below to reserve your membership. Online payments
          are currently disabled — your pass is activated at reception and
          includes your personal QR entry code.
        </p>
      </div>

      <Card className="border-border-strong shadow-[0_0_32px_rgba(34,197,94,0.1)]">
        <CardHeader>
          <CardTitle>Registration Details</CardTitle>
          <CardDescription>
            Takes under 60 seconds. Receive a member reference code immediately.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <JoinRegistrationForm plans={plans} initialPlanId={params.plan} />
        </CardContent>
      </Card>
    </div>
  );
}
