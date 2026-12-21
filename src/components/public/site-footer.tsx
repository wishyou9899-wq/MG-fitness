import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { Separator } from "@/components/ui/separator";
import type { SettingsMap } from "@/db/queries/public";
import { LEGAL_NAV_LINKS, PUBLIC_NAV_LINKS, SITE_DEFAULTS } from "@/lib/constants";
import { buildWhatsAppUrl } from "@/lib/utils";

export function SiteFooter({ settings }: { settings: SettingsMap }) {
  const gymName = settings.gym_name || SITE_DEFAULTS.brandName;
  const tagline =
    settings.tagline ||
    `${SITE_DEFAULTS.locality}, ${SITE_DEFAULTS.region} — ${SITE_DEFAULTS.landmark}.`;
  const address = settings.full_address;
  const phone = settings.phone_number;
  const email = settings.contact_email;
  const hours = settings.opening_hours;
  const waUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hi ${gymName}, I would like to know more.`,
  );

  return (
    <footer className="border-t border-border bg-surface text-foreground-secondary">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-4 md:col-span-2">
            <BrandLogo />
            <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
              {tagline}
            </p>
            <div className="space-y-2 text-sm">
              {address && (
                <p className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span>{address}</span>
                </p>
              )}
              {phone && (
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-accent" />
                  <a
                    href={`tel:${phone.replace(/\s+/g, "")}`}
                    className="hover:text-accent"
                  >
                    {phone}
                  </a>
                </p>
              )}
              {email && (
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-accent" />
                  <a href={`mailto:${email}`} className="hover:text-accent">
                    {email}
                  </a>
                </p>
              )}
              {hours && (
                <p className="text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground-secondary">
                    Hours:
                  </span>{" "}
                  {hours}
                </p>
              )}
              <div className="flex flex-wrap gap-3 pt-1">
                {waUrl && (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-accent hover:underline"
                  >
                    WhatsApp
                  </a>
                )}
                {settings.instagram_url && (
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-foreground-secondary hover:text-accent"
                  >
                    Instagram
                  </a>
                )}
                {settings.facebook_url && (
                  <a
                    href={settings.facebook_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-foreground-secondary hover:text-accent"
                  >
                    Facebook
                  </a>
                )}
                {settings.youtube_url && (
                  <a
                    href={settings.youtube_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-foreground-secondary hover:text-accent"
                  >
                    YouTube
                  </a>
                )}
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-foreground">
              Explore
            </h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {PUBLIC_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-9 items-center hover:text-accent transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/free-trial"
                  className="inline-flex min-h-9 items-center hover:text-accent transition-colors"
                >
                  Free Trial
                </Link>
              </li>
              <li>
                <Link
                  href="/join"
                  className="inline-flex min-h-9 items-center text-accent font-medium hover:underline"
                >
                  Join Now
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-foreground">
              Policies &amp; Staff
            </h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {LEGAL_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-9 items-center hover:text-accent transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/admin/login"
                  className="inline-flex min-h-9 items-center text-muted-foreground hover:text-accent transition-colors"
                >
                  Admin Login
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-8" />

        <div className="flex flex-col gap-2 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {gymName}. Law Gate, Phagwara
            (Near LPU).
          </p>
          <p>Currency: INR (&#8377;) &middot; Timezone: IST (Asia/Kolkata)</p>
        </div>
      </div>
    </footer>
  );
}
