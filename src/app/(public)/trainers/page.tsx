import type { Metadata } from "next";
import Link from "next/link";
import { Award, Phone, User } from "lucide-react";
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
import { getActiveTrainers } from "@/db/queries/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Trainers & Coaches",
  description:
    "Meet the certified fitness trainers and strength coaches at MG Fitness GYM, Law Gate, Phagwara.",
};

export default async function TrainersPage() {
  const trainerRows = await getActiveTrainers();

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6 sm:py-16">
      <div className="space-y-3 animate-fade-up">
        <Badge>Coaching Team</Badge>
        <h1 className="font-display text-4xl font-extrabold uppercase sm:text-5xl">
          Trainers &amp; Floor Coaches
        </h1>
        <p className="max-w-2xl text-base text-foreground-secondary">
          Guidance for form, progressive programming, and safe training at MG
          Fitness GYM.
        </p>
      </div>

      {trainerRows.length === 0 ? (
        <Card className="border-border-strong">
          <CardHeader>
            <CardTitle>Trainer Profiles Coming Soon</CardTitle>
            <CardDescription>
              Trainer profiles are published once staff details and photo
              consents are verified in the admin dashboard. Book a free trial to
              meet our coaches on the floor.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/free-trial">Book Free Trial</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {trainerRows.map((trainer, idx) => (
            <Reveal key={trainer.id} delayMs={idx * 60}>
              <Card className="h-full overflow-hidden border-border-strong">
                <div className="aspect-[4/3] w-full bg-elevated flex items-center justify-center overflow-hidden">
                  {trainer.hasPhotoConsent && trainer.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={trainer.photoUrl}
                      alt={`${trainer.name} — ${trainer.specialization}`}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-14 w-14 text-muted-foreground" />
                  )}
                </div>
                <CardHeader>
                  <div className="flex items-center justify-between gap-2">
                    <CardTitle>{trainer.name}</CardTitle>
                    <Badge variant="secondary">
                      {trainer.experienceYears}+ yrs
                    </Badge>
                  </div>
                  <CardDescription>{trainer.specialization}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-foreground-secondary">
                  <p>{trainer.bio}</p>
                  {trainer.certifications && (
                    <p className="flex items-start gap-2 text-xs text-muted-foreground">
                      <Award className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                      <span>{trainer.certifications}</span>
                    </p>
                  )}
                  {trainer.contactPhone && (
                    <p className="flex items-center gap-2 text-xs font-medium text-accent">
                      <Phone className="h-3.5 w-3.5" />
                      <a href={`tel:${trainer.contactPhone}`}>
                        {trainer.contactPhone}
                      </a>
                    </p>
                  )}
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
