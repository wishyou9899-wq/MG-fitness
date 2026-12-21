import { describe, expect, it } from "vitest";
import {
  enquiryInputSchema,
  normalizeIndianPhone,
  slugify,
} from "@/lib/validators";

describe("normalizeIndianPhone", () => {
  it("normalizes valid 10-digit, 0-prefixed, and +91 Indian mobile numbers", () => {
    expect(normalizeIndianPhone("9876543210")).toBe("+919876543210");
    expect(normalizeIndianPhone("09876543210")).toBe("+919876543210");
    expect(normalizeIndianPhone("+91 98765-43210")).toBe("+919876543210");
  });

  it("rejects invalid Indian mobile numbers", () => {
    expect(normalizeIndianPhone("1234567890")).toBeNull();
    expect(normalizeIndianPhone("98765")).toBeNull();
  });
});

describe("enquiryInputSchema", () => {
  it("accepts valid enquiry and normalizes phone", () => {
    const res = enquiryInputSchema.safeParse({
      name: "Amanpreet Singh",
      phone: "9876543210",
      message: "Looking for evening strength batch timings",
    });
    expect(res.success).toBe(true);
    if (res.success) {
      expect(res.data.phone).toBe("+919876543210");
    }
  });
});

describe("slugify", () => {
  it("creates clean URL slugs", () => {
    expect(slugify("Monthly Student Pass (LPU)")).toBe("monthly-student-pass-lpu");
  });
});
