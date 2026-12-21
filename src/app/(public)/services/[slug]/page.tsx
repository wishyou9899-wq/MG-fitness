import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle } from "lucide-react";
import { ServiceIcon } from "@/components/public/service-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getPublicSettings, getServiceBySlug } from "@/db/queries/public";
import { buildWhatsAppUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return { title: "Service Not Found" };
  return {
    title: service.title,
    description: service.shortDescription,
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [service, settings] = await Promise.all([
    getServiceBySlug(slug),
    getPublicSettings(),
  ]);

  if (!service) {
    notFound();
  }

  const waUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hi ${settings.gym_name || "MG Fitness GYM"}, I want to ask about ${service.title}.`,
  );

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6 sm:py-16">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-accent"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Services
      </Link>

      <div className="space-y-4 animate-fade-up">
        <div className="inline-flex h-14 w-14 items-center justify-center rounded-[var(--radius-lg)] border border-accent/40 bg-accent/15">
          <ServiceIcon name={service.iconName} className="h-7 w-7 text-accent" />
        </div>
        <div>
          <Badge>MG Fitness Program</Badge>
          <h1 className="mt-2 font-display text-4xl font-extrabold uppercase sm:text-5xl">
            {service.title}
          </h1>
        </div>
        <p className="text-lg text-foreground-secondary">
          {service.shortDescription}
        </p>
      </div>

      <Card className="border-border-strong">
        <CardHeader>
          <CardTitle>Program Overview</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <p className="whitespace-pre-line text-sm leading-relaxed text-foreground-secondary sm:text-base">
            {service.longDescription}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild>
              <Link href="/free-trial">Book Free Trial</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/join">Register Membership</Link>
            </Button>
            {waUrl && (
              <Button asChild variant="secondary">
                <a href={waUrl} target="_blank" rel="noopener noreferrer">
                  <MessageCircle className="h-4 w-4 text-accent" /> Ask on
                  WhatsApp
                </a>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
