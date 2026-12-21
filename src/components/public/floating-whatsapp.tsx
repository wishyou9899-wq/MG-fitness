"use client";

import { usePathname } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/utils";

export function FloatingWhatsApp({
  whatsappNumber,
  gymName,
}: {
  whatsappNumber?: string;
  gymName: string;
}) {
  const pathname = usePathname();
  const url = buildWhatsAppUrl(
    whatsappNumber,
    `Hi ${gymName}, I'm viewing ${pathname} and would like to know more about memberships and timings.`,
  );

  if (!url) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-50 inline-flex h-13 items-center gap-2 rounded-full bg-accent px-4 text-sm font-bold text-accent-foreground shadow-[0_0_24px_rgba(34,197,94,0.45)] transition-transform hover:scale-105 hover:bg-accent-hover animate-pulse-glow"
    >
      <MessageCircle className="h-5 w-5" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
