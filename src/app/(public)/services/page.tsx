import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/public/reveal";
import { ServiceIcon } from "@/components/public/service-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getActiveServices } from "@/db/queries/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Services & Training",
  description:
    "Weight training, strength training, cardio conditioning, personal training, fat loss, and muscle building at MG Fitness GYM, Law Gate.",
};

export default async function ServicesPage() {
  const serviceRows = await getActiveServices();

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6 sm:py-16">
      <div className="space-y-3 animate-fade-up">
        <Badge>Programs &amp; Services</Badge>
        <h1 className="font-display text-4xl font-extrabold uppercase sm:text-5xl">
          Training Built Around Your Goals
        </h1>
        <p className="max-w-2xl text-base text-foreground-secondary">
          Whether you are stepping into a gym for the first time at LPU or
          training for serious strength numbers, pick a focus below to learn
          more.
        </p>
      </div>

      {serviceRows.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Services Being Updated</CardTitle>
            <CardDescription>
              Check back soon or book a free trial to tour the gym floor.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {serviceRows.map((service, idx) => (
            <Reveal key={service.id} delayMs={idx * 50}>
              <Card className="flex h-full flex-col justify-between transition-all duration-300 hover:-translate-y-1 hover:border-accent/60">
                <CardHeader>
                  <div className="mb-2 inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] border border-accent/30 bg-accent/10">
                    <ServiceIcon name={service.iconName} />
                  </div>
                  <CardTitle>{service.title}</CardTitle>
                  <CardDescription>{service.shortDescription}</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between gap-2">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/services/${service.slug}`}>Learn More</Link>
                  </Button>
                  <Button asChild size="sm">
                    <Link href="/free-trial">Try Free</Link>
                  </Button>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}
