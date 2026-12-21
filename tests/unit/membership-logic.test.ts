import { describe, expect, it } from "vitest";
import {
  computeMembershipEndDate,
  computeRenewalDates,
  deriveEffectiveMembershipStatus,
} from "@/server/services/membership-logic";

describe("computeMembershipEndDate", () => {
  it("computes inclusive end date for day-based plans", () => {
    expect(computeMembershipEndDate("2026-12-01", 7, "days")).toBe("2026-12-07");
    expect(computeMembershipEndDate("2026-12-01", 1, "days")).toBe("2026-12-01");
  });

  it("computes inclusive end date for month-based plans and clamps month-ends", () => {
    expect(computeMembershipEndDate("2026-01-01", 1, "months")).toBe("2026-01-31");
    expect(computeMembershipEndDate("2026-01-31", 1, "months")).toBe("2026-02-27");
    expect(computeMembershipEndDate("2026-05-15", 3, "months")).toBe("2026-08-14");
  });
});

describe("deriveEffectiveMembershipStatus", () => {
  it("derives expired at read time when endDate is in the past", () => {
    expect(deriveEffectiveMembershipStatus("active", "2026-12-20", "2026-12-21")).toBe("expired");
    expect(deriveEffectiveMembershipStatus("active", "2026-12-21", "2026-12-21")).toBe("active");
    expect(deriveEffectiveMembershipStatus("frozen", "2026-12-01", "2026-12-21")).toBe("frozen");
    expect(deriveEffectiveMembershipStatus("pending", "2026-12-01", "2026-12-21")).toBe("pending");
  });
});

describe("computeRenewalDates", () => {
  it("extends active membership from the day after current endDate", () => {
    const res = computeRenewalDates({
      currentStatus: "active",
      currentEndDate: "2026-12-25",
      durationValue: 1,
      durationUnit: "months",
      extendActiveFromEnd: true,
      todayIst: "2026-12-21",
    });
    expect(res).toEqual({ startDate: "2026-12-26", endDate: "2027-01-25" });
  });

  it("starts expired membership renewal from todayIst", () => {
    const res = computeRenewalDates({
      currentStatus: "active",
      currentEndDate: "2026-12-10",
      durationValue: 1,
      durationUnit: "months",
      extendActiveFromEnd: true,
      todayIst: "2026-12-21",
    });
    expect(res).toEqual({ startDate: "2026-12-21", endDate: "2027-01-20" });
  });
});
