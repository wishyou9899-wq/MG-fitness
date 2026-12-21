import { describe, expect, it } from "vitest";
import { buildWhatsAppUrl, formatInrFromPaise } from "@/lib/utils";

describe("formatInrFromPaise", () => {
  it("formats whole-rupee integer paise with Indian digit grouping", () => {
    expect(formatInrFromPaise(150000)).toBe("₹1,500");
    expect(formatInrFromPaise(1200000)).toBe("₹12,000");
    expect(formatInrFromPaise(15000000)).toBe("₹1,50,000");
  });

  it("includes decimal paise only when non-zero", () => {
    expect(formatInrFromPaise(99950)).toBe("₹999.50");
  });

  it("throws on non-finite values", () => {
    expect(() => formatInrFromPaise(Number.NaN)).toThrow();
  });
});

describe("buildWhatsAppUrl", () => {
  it("returns null when phone number is unset or invalid", () => {
    expect(buildWhatsAppUrl(undefined)).toBeNull();
    expect(buildWhatsAppUrl("")).toBeNull();
    expect(buildWhatsAppUrl("12345")).toBeNull();
  });

  it("normalizes 10-digit Indian mobile numbers with country code 91", () => {
    expect(buildWhatsAppUrl("9876543210", "Hi, I want a trial")).toBe(
      "https://wa.me/919876543210?text=Hi%2C%20I%20want%20a%20trial",
    );
  });

  it("preserves explicit international numbers", () => {
    expect(buildWhatsAppUrl("+91 98765-43210")).toBe(
      "https://wa.me/919876543210",
    );
  });
});
