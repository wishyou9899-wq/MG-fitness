import type { Metadata } from "next";
import { TrialBookingForm } from "@/components/public/trial-booking-form";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getPublicSettings } from "@/db/queries/public";
import { getTodayIstDate } from "@/server/services/membership-logic";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book a Free Trial",
  description:
    "Book a free trial workout session at MG Fitness GYM in Law Gate, Phagwara near LPU.",
};

export default async function FreeTrialPage() {
  const settings = await getPublicSettings();
  const minDate = getTodayIstDate();

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-12 sm:px-6 sm:py-16">
      <div className="space-y-3 animate-fade-up">
        <Badge>Complimentary Session</Badge>
        <h1 className="font-display text-4xl font-extrabold uppercase sm:text-5xl">
          Book a Free Trial Workout
        </h1>
        <p className="text-base text-foreground-secondary">
          Experience the training floor, meet our coaches, and check out our
          equipment in Law Gate before choosing a membership plan.
        </p>
        {settings.opening_hours && (
          <p className="text-xs text-muted-foreground">
            Opening hours: {settings.opening_hours}
          </p>
        )}
      </div>

      <Card className="border-border-strong shadow-[0_0_32px_rgba(34,197,94,0.1)]">
        <CardHeader>
          <CardTitle>Trial Reservation</CardTitle>
          <CardDescription>
            Choose a date and preferred time slot.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TrialBookingForm minDate={minDate} />
        </CardContent>
      </Card>
    </div>
  );
}
