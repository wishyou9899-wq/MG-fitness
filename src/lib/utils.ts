import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge Tailwind utility classes without conflicts. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Format integer paise as Indian Rupees (₹), e.g. 150000 -> "₹1,500".
 * Shows decimals only when paise % 100 !== 0.
 */
export function formatInrFromPaise(paise: number): string {
  if (!Number.isFinite(paise)) {
    throw new RangeError("Amount in paise must be a finite number");
  }
  const rupees = paise / 100;
  const hasFraction = Math.abs(paise % 100) !== 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: hasFraction ? 2 : 0,
  }).format(rupees);
}

/**
 * Build a WhatsApp click-to-chat URL from an international digits-only or +91 number.
 * Returns null if no valid verified number is configured.
 */
export function buildWhatsAppUrl(
  rawPhone: string | null | undefined,
  message?: string,
): string | null {
  if (!rawPhone) return null;
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.length < 10) return null;
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  const base = `https://wa.me/${normalized}`;
  if (!message || message.trim().length === 0) return base;
  return `${base}?text=${encodeURIComponent(message.trim())}`;
}
