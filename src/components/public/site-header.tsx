"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, MessageCircle, Phone, X } from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";
import { PUBLIC_NAV_LINKS } from "@/lib/constants";
import { buildWhatsAppUrl, cn } from "@/lib/utils";

interface SiteHeaderProps {
  phoneNumber?: string;
  whatsappNumber?: string;
  gymName: string;
}

export function SiteHeader({
  phoneNumber,
  whatsappNumber,
  gymName,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const waUrl = buildWhatsAppUrl(
    whatsappNumber,
    `Hi ${gymName}, I would like to enquire about joining.`,
  );

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-canvas/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          aria-label={`${gymName} Home`}
          className="inline-flex min-h-11 items-center rounded-[var(--radius-sm)]"
          onClick={() => setMobileOpen(false)}
        >
          <BrandLogo />
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {PUBLIC_NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-[var(--radius-sm)] px-3 text-sm font-medium transition-colors",
                  active
                    ? "text-accent"
                    : "text-foreground-secondary hover:bg-elevated hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {phoneNumber && (
            <a
              href={`tel:${phoneNumber.replace(/\s+/g, "")}`}
              aria-label="Call Gym"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-border-strong text-foreground-secondary hover:border-accent hover:text-accent transition-colors"
            >
              <Phone className="h-4 w-4" />
            </a>
          )}
          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp Enquiry"
              className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-border-strong text-foreground-secondary hover:border-accent hover:text-accent transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
            </a>
          )}
          <Button asChild variant="outline" size="sm">
            <Link href="/free-trial">Free Trial</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/join">Join Now</Link>
          </Button>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <Button asChild size="sm">
            <Link href="/join">Join</Link>
          </Button>
          <button
            type="button"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] border border-border-strong bg-surface text-foreground hover:bg-elevated"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile navigation"
          className="border-t border-border bg-surface px-4 py-4 lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {PUBLIC_NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex min-h-11 items-center rounded-[var(--radius-md)] px-3 text-base font-medium",
                      active
                        ? "bg-accent/15 text-accent"
                        : "text-foreground-secondary hover:bg-elevated hover:text-foreground",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
            <li className="mt-2 grid grid-cols-2 gap-2 border-t border-border pt-3">
              <Button asChild variant="outline">
                <Link href="/free-trial" onClick={() => setMobileOpen(false)}>
                  Book Free Trial
                </Link>
              </Button>
              <Button asChild>
                <Link href="/join" onClick={() => setMobileOpen(false)}>
                  Join Now
                </Link>
              </Button>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
