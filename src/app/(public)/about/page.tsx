import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { Reveal } from "@/components/public/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAllActiveContentSections, getPublicSettings } from "@/db/queries/public";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Learn about MG Fitness GYM in Law Gate, Phagwara near LPU — our facilities, training environment, and focus on consistent strength.",
};

export default async function AboutPage() {
  const [settings, sections] = await Promise.all([
    getPublicSettings(),
    getAllActiveContentSections(),
  ]);

  const about = sections.about;
  let meta: { mission?: string; vision?: string; facilities?: string[] } = {};
  try {
    meta = about?.metadataJson ? JSON.parse(about.metadataJson) : {};
  } catch {
    meta = {};
  }

  return (
    <div className="mx-auto max-w-6xl space-y-14 px-4 py-12 sm:px-6 sm:py-16">
      <section className="grid items-center gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7 animate-fade-up">
          <Badge>About {settings.gym_name || "MG Fitness GYM"}</Badge>
          <h1 className="font-display text-4xl font-extrabold uppercase sm:text-5xl">
            {about?.title || "Built for Real Training in Law Gate"}
          </h1>
          {about?.subtitle && (
            <p className="text-lg font-medium text-accent">{about.subtitle}</p>
          )}
          <p className="text-base leading-relaxed text-foreground-secondary">
            {about?.body}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild>
              <Link href="/free-trial">Book a Free Trial</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/services">Explore Services</Link>
            </Button>
          </div>
        </div>
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-[var(--radius-xl)] border border-accent/40 bg-surface p-2">
            <Image
              src="/brand/mg-fitness-signage.jpg"
              alt="MG Fitness GYM signage at Law Gate, Phagwara"
              width={600}
              height={640}
              className="h-auto w-full rounded-[var(--radius-lg)] object-cover"
            />
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <Reveal>
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Our Mission</CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-foreground-secondary">
              {meta.mission ||
                "Provide a clean, supportive, and disciplined training floor where beginners and experienced lifters progress safely."}
            </CardContent>
          </Card>
        </Reveal>

        <Reveal delayMs={80}>
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Our Vision</CardTitle>
            </CardHeader>
            <CardContent className="text-sm leading-relaxed text-foreground-secondary">
              {meta.vision ||
                "Be Law Gate's most dependable neighborhood strength and fitness hub."}
            </CardContent>
          </Card>
        </Reveal>
      </section>

      {meta.facilities && meta.facilities.length > 0 && (
        <Reveal>
          <Card className="border-border-strong">
            <CardHeader>
              <CardTitle>Facilities &amp; Training Floor</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-3 sm:grid-cols-2">
                {meta.facilities.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-sm text-foreground-secondary"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </Reveal>
      )}
    </div>
  );
}
