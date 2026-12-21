import { FloatingWhatsApp } from "@/components/public/floating-whatsapp";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";
import { getPublicSettings } from "@/db/queries/public";
import { SITE_DEFAULTS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getPublicSettings();
  const gymName = settings.gym_name || SITE_DEFAULTS.brandName;

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[var(--radius-md)] focus:bg-accent focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-accent-foreground"
      >
        Skip to main content
      </a>
      <SiteHeader
        gymName={gymName}
        phoneNumber={settings.phone_number}
        whatsappNumber={settings.whatsapp_number}
      />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} />
      <FloatingWhatsApp
        gymName={gymName}
        whatsappNumber={settings.whatsapp_number}
      />
    </div>
  );
}
