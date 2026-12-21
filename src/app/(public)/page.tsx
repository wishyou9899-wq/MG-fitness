import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Clock,
  MapPin,
  MessageCircle,
  QrCode,
  ShieldCheck,
  Star,
} from "lucide-react";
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
import {
  getActiveGalleryItems,
  getActivePlans,
  getActiveServices,
  getActiveTrainers,
  getAllActiveContentSections,
  getApprovedTestimonials,
  getPublicSettings,
} from "@/db/queries/public";
import { SITE_DEFAULTS } from "@/lib/constants";
import { buildWhatsAppUrl, formatInrFromPaise } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [
    settings,
    sections,
    serviceRows,
    planRows,
    trainerRows,
    galleryRows,
    testimonialRows,
  ] = await Promise.all([
    getPublicSettings(),
    getAllActiveContentSections(),
    getActiveServices(),
    getActivePlans(),
    getActiveTrainers(),
    getActiveGalleryItems(),
    getApprovedTestimonials(),
  ]);

  const gymName = settings.gym_name || SITE_DEFAULTS.brandName;
  const hero = sections.hero;
  const why = sections.why_choose_us;

  let heroMeta: { badge?: string; primaryCta?: string; secondaryCta?: string } =
    {};
  try {
    heroMeta = hero?.metadataJson ? JSON.parse(hero.metadataJson) : {};
  } catch {
    heroMeta = {};
  }

  let pillars: Array<{ title: string; description: string }> = [];
  try {
    const parsed = why?.metadataJson ? JSON.parse(why.metadataJson) : {};
    if (Array.isArray(parsed.pillars)) pillars = parsed.pillars;
  } catch {
    pillars = [];
  }

  const waUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hi ${gymName}, I want to enquire about gym membership and timings.`,
  );

  return (
    <div className="overflow-hidden">
      {/* HERO */}
      <section className="relative border-b border-border bg-athletic-grid">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7 animate-fade-up">
            <Badge className="border-accent/50 bg-accent/15 text-accent">
              {heroMeta.badge || "Law Gate, Phagwara · Near LPU"}
            </Badge>

            <h1 className="font-display text-5xl font-extrabold uppercase tracking-tight text-foreground sm:text-6xl lg:text-7xl">
              {hero?.title || "Train Heavy. Stay Consistent."}{" "}
              <span className="text-accent block sm:inline">{gymName}</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-foreground-secondary sm:text-lg">
              {hero?.body ||
                "Focused strength training, cardio conditioning, and practical coaching built for LPU students, local residents, and working professionals."}
            </p>

            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button
                asChild
                size="lg"
                className="shadow-[0_0_24px_rgba(34,197,94,0.35)]"
              >
                <Link href="/join">
                  {heroMeta.primaryCta || "Join Now"}{" "}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/free-trial">
                  {heroMeta.secondaryCta || "Book Free Trial"}
                </Link>
              </Button>
              {waUrl && (
                <Button asChild variant="secondary" size="lg">
                  <a href={waUrl} target="_blank" rel="noopener noreferrer">
                    <MessageCircle className="h-4 w-4 text-accent" /> WhatsApp
                  </a>
                </Button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <QrCode className="h-4 w-4 text-accent" /> Member QR Entry Pass
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-accent" /> Transparent
                Reception Billing
              </span>
              {settings.opening_hours && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-accent" />{" "}
                  {settings.opening_hours}
                </span>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 animate-fade-up">
            <div className="relative rounded-[var(--radius-xl)] border border-accent/40 bg-surface p-2 shadow-[0_0_50px_rgba(34,197,94,0.16)] animate-float-slow">
              <div className="overflow-hidden rounded-[var(--radius-lg)]">
                <Image
                  src="/brand/mg-fitness-signage.jpg"
                  alt={`${gymName} exterior signage in Law Gate, Phagwara`}
                  width={640}
                  height={680}
                  priority
                  className="h-auto w-full object-cover"
                />
              </div>
              <div className="mt-2 flex items-center justify-between rounded-[var(--radius-md)] bg-elevated px-3.5 py-2.5 text-xs">
                <span className="font-semibold text-foreground">
                  {SITE_DEFAULTS.locality}
                </span>
                <span className="font-mono text-accent">
                  {SITE_DEFAULTS.landmark}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-accent">
                Training Programs
              </p>
              <h2 className="mt-1 font-display text-3xl font-extrabold uppercase sm:text-4xl">
                Built for Strength, Stamina &amp; Consistency
              </h2>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
            >
              All services <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {serviceRows.slice(0, 6).map((service, idx) => (
            <Reveal key={service.id} delayMs={idx * 60}>
              <Card className="h-full transition-all duration-300 hover:-translate-y-1 hover:border-accent/60 hover:shadow-[0_0_24px_rgba(34,197,94,0.12)]">
                <CardHeader>
                  <div className="mb-2 inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] border border-accent/30 bg-accent/10">
                    <ServiceIcon name={service.iconName} />
                  </div>
                  <CardTitle>{service.title}</CardTitle>
                  <CardDescription>{service.shortDescription}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link
                    href={`/services/${service.slug}`}
                    className="inline-flex min-h-10 items-center text-sm font-semibold text-accent hover:underline"
                  >
                    View details &rarr;
                  </Link>
                </CardContent>
              </Card>
            </Reveal>
          ))}
        </div>
      </section>

      {/* PLANS */}
      <section className="border-y border-border bg-surface/70 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-accent">
                  Membership Plans
                </p>
                <h2 className="mt-1 font-display text-3xl font-extrabold uppercase sm:text-4xl">
                  Flexible Options for Students &amp; Locals
                </h2>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/plans">Compare All Plans</Link>
              </Button>
            </div>
          </Reveal>

          {planRows.length === 0 ? (
            <Reveal delayMs={80}>
              <Card className="mt-8 border-border-strong">
                <CardHeader>
                  <CardTitle>Membership Plans Available at Reception</CardTitle>
                  <CardDescription>
                    Current monthly, student, and multi-month plan pricing is
                    shared directly by our gym team. Book a free trial or
                    pre-register to get started.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-3">
                  <Button asChild>
                    <Link href="/join">Register Now</Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/free-trial">Book Free Trial</Link>
                  </Button>
                </CardContent>
              </Card>
            </Reveal>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {planRows.slice(0, 3).map((plan, idx) => {
                let features: string[] = [];
                try {
                  features = JSON.parse(plan.featuresJson);
                } catch {
                  features = [];
                }
                return (
                  <Reveal key={plan.id} delayMs={idx * 70}>
                    <Card className="flex h-full flex-col justify-between border-border-strong transition-all duration-300 hover:-translate-y-1 hover:border-accent">
                      <CardHeader>
                        <div className="flex items-center justify-between gap-2">
                          <CardTitle>{plan.name}</CardTitle>
                          {plan.badge && <Badge>{plan.badge}</Badge>}
                        </div>
                        <div className="pt-2">
                          <span className="font-mono text-3xl font-bold text-accent">
                            {formatInrFromPaise(plan.pricePaise)}
                          </span>
                          <span className="ml-2 text-xs text-muted-foreground">
                            / {plan.durationValue} {plan.durationUnit}
                          </span>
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
                        <Button asChild className="w-full">
                          <Link href={`/join?plan=${plan.id}`}>
                            Select Plan
                          </Link>
                        </Button>
                      </CardContent>
                    </Card>
                  </Reveal>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* WHY CHOOSE US */}
      {pillars.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <Reveal>
            <p className="text-xs font-bold uppercase tracking-widest text-accent">
              Why {gymName}
            </p>
            <h2 className="mt-1 font-display text-3xl font-extrabold uppercase sm:text-4xl">
              {why?.title || `Why Train at ${gymName}`}
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {pillars.map((p, idx) => (
              <Reveal key={p.title} delayMs={idx * 60}>
                <div className="h-full rounded-[var(--radius-lg)] border border-border bg-surface p-5 transition-colors hover:border-accent/50">
                  <p className="font-mono text-xs font-bold text-accent">
                    0{idx + 1}
                  </p>
                  <h3 className="mt-2 font-display text-xl font-bold uppercase">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {p.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>
      )}

      {/* TRAINERS PREVIEW (only shown when active trainers exist) */}
      {trainerRows.length > 0 && (
        <section className="border-t border-border bg-surface/50 py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-accent">
                  Coaching Team
                </p>
                <h2 className="mt-1 font-display text-3xl font-extrabold uppercase">
                  Meet the Trainers
                </h2>
              </div>
              <Link
                href="/trainers"
                className="text-sm font-semibold text-accent hover:underline"
              >
                All trainers &rarr;
              </Link>
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {trainerRows.slice(0, 3).map((t) => (
                <Card key={t.id}>
                  <CardHeader>
                    <CardTitle>{t.name}</CardTitle>
                    <CardDescription>
                      {t.specialization} &middot; {t.experienceYears}+ yrs
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-foreground-secondary line-clamp-3">
                      {t.bio}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* GALLERY PREVIEW (only shown if active media exists) */}
      {galleryRows.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-accent">
                Inside the Gym
              </p>
              <h2 className="mt-1 font-display text-3xl font-extrabold uppercase">
                Gallery Preview
              </h2>
            </div>
            <Link
              href="/gallery"
              className="text-sm font-semibold text-accent hover:underline"
            >
              View full gallery &rarr;
            </Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {galleryRows.slice(0, 3).map((g) => (
              <div
                key={g.id}
                className="overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={g.secureUrl}
                  alt={g.altText}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* OWNER-VERIFIED TESTIMONIALS ONLY */}
      {testimonialRows.length > 0 && (
        <section className="border-t border-border bg-surface/60 py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <p className="text-xs font-bold uppercase tracking-widest text-accent">
              Member Feedback
            </p>
            <h2 className="mt-1 font-display text-3xl font-extrabold uppercase">
              Verified Reviews
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {testimonialRows.slice(0, 3).map((rev) => (
                <Card key={rev.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-xl">
                        {rev.displayName}
                      </CardTitle>
                      {rev.rating && (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-accent">
                          <Star className="h-3.5 w-3.5 fill-current" />
                          {rev.rating}/5
                        </span>
                      )}
                    </div>
                    <CardDescription>{rev.source}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-foreground-secondary">
                      &ldquo;{rev.quote}&rdquo;
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* LOCATION & FINAL CTA */}
      <section className="border-t border-border bg-athletic-grid py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <div className="rounded-[var(--radius-xl)] border border-accent/40 bg-surface p-8 sm:p-10 shadow-[0_0_40px_rgba(34,197,94,0.12)]">
              <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-widest text-accent">
                    Start Today
                  </p>
                  <h2 className="font-display text-3xl font-extrabold uppercase sm:text-4xl">
                    Ready for Your First Session in Law Gate?
                  </h2>
                  <p className="text-sm text-foreground-secondary">
                    Book a free trial workout, pre-register online, or message
                    our desk directly.
                  </p>
                  {(settings.full_address || settings.opening_hours) && (
                    <div className="space-y-1 pt-2 text-xs text-muted-foreground">
                      {settings.full_address && (
                        <p className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-accent" />
                          {settings.full_address}
                        </p>
                      )}
                      {settings.opening_hours && (
                        <p className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-accent" />
                          {settings.opening_hours}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-3 sm:flex-row lg:justify-end">
                  <Button asChild size="lg">
                    <Link href="/free-trial">Book Free Trial</Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link href="/contact">Contact Desk</Link>
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
