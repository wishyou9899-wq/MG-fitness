import type { Metadata } from "next";
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { EnquiryForm } from "@/components/public/enquiry-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getPublicSettings } from "@/db/queries/public";
import { SITE_DEFAULTS } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact & Location",
  description:
    "Contact MG Fitness GYM in Law Gate, Phagwara near LPU. Send an enquiry, view opening hours, or connect via WhatsApp.",
};

export default async function ContactPage() {
  const settings = await getPublicSettings();
  const gymName = settings.gym_name || SITE_DEFAULTS.brandName;
  const waUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hi ${gymName}, I would like to enquire about memberships and timings.`,
  );

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-12 sm:px-6 sm:py-16">
      <div className="space-y-3 animate-fade-up">
        <Badge>Get in Touch</Badge>
        <h1 className="font-display text-4xl font-extrabold uppercase sm:text-5xl">
          Contact {gymName}
        </h1>
        <p className="max-w-2xl text-base text-foreground-secondary">
          Have questions about student plans, personal training, or batch
          timings? Send us an enquiry below and our team will reach out.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <Card className="border-border-strong">
            <CardHeader>
              <CardTitle>Gym Details</CardTitle>
              <CardDescription>
                {SITE_DEFAULTS.locality}, {SITE_DEFAULTS.region} (
                {SITE_DEFAULTS.landmark})
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-foreground-secondary">
              {settings.full_address && (
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  <div>
                    <p className="font-semibold text-foreground">Address</p>
                    <p>{settings.full_address}</p>
                  </div>
                </div>
              )}

              {settings.opening_hours && (
                <div className="flex items-start gap-3">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  <div>
                    <p className="font-semibold text-foreground">
                      Opening Hours
                    </p>
                    <p className="whitespace-pre-line">{settings.opening_hours}</p>
                  </div>
                </div>
              )}

              {settings.phone_number && (
                <div className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  <div>
                    <p className="font-semibold text-foreground">Phone</p>
                    <a
                      href={`tel:${settings.phone_number.replace(/\s+/g, "")}`}
                      className="text-accent hover:underline"
                    >
                      {settings.phone_number}
                    </a>
                  </div>
                </div>
              )}

              {settings.contact_email && (
                <div className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  <div>
                    <p className="font-semibold text-foreground">Email</p>
                    <a
                      href={`mailto:${settings.contact_email}`}
                      className="text-accent hover:underline"
                    >
                      {settings.contact_email}
                    </a>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-2">
                {waUrl && (
                  <Button asChild size="sm">
                    <a href={waUrl} target="_blank" rel="noopener noreferrer">
                      <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
                    </a>
                  </Button>
                )}
                {settings.google_maps_url && (
                  <Button asChild variant="outline" size="sm">
                    <a
                      href={settings.google_maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink className="h-4 w-4" /> Open Google Maps
                    </a>
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-7">
          <Card className="border-border-strong">
            <CardHeader>
              <CardTitle>Send an Enquiry</CardTitle>
              <CardDescription>
                Every message goes directly to our reception dashboard.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <EnquiryForm source="website_contact" sourcePage="/contact" />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
