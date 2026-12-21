/**
 * Pure IST (Asia/Kolkata) date and membership lifecycle service logic.
 * Tested directly in Vitest without mocking the database.
 */

export type DurationUnit = "days" | "months";
export type MembershipStatus =
  | "pending"
  | "active"
  | "expired"
  | "frozen"
  | "cancelled";

/** Return current YYYY-MM-DD in Asia/Kolkata (IST). */
export function getTodayIstDate(reference: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(reference);

  const year = parts.find((p) => p.type === "year")?.value ?? "2026";
  const month = parts.find((p) => p.type === "month")?.value ?? "01";
  const day = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${year}-${month}-${day}`;
}

export function addDaysToIsoDate(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) throw new Error(`Invalid ISO date: ${isoDate}`);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

export function addMonthsToIsoDate(isoDate: string, months: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) throw new Error(`Invalid ISO date: ${isoDate}`);
  const targetMonthIndex = m - 1 + months;
  const targetYear = y + Math.floor(targetMonthIndex / 12);
  const normalizedMonth = ((targetMonthIndex % 12) + 12) % 12;
  const lastDayOfTargetMonth = new Date(
    Date.UTC(targetYear, normalizedMonth + 1, 0),
  ).getUTCDate();
  const clampedDay = Math.min(d, lastDayOfTargetMonth);
  return new Date(Date.UTC(targetYear, normalizedMonth, clampedDay))
    .toISOString()
    .slice(0, 10);
}

export function computeMembershipEndDate(
  startDate: string,
  durationValue: number,
  durationUnit: DurationUnit,
): string {
  if (durationUnit === "days") {
    return addDaysToIsoDate(startDate, Math.max(0, durationValue - 1));
  }
  // Monthly plans end one day prior to the same day next month(s), or standard inclusive cycle
  const nextCycle = addMonthsToIsoDate(startDate, durationValue);
  return addDaysToIsoDate(nextCycle, -1);
}

/**
 * Derive real-time effective membership status in IST so expiry never relies on manual jobs.
 */
export function deriveEffectiveMembershipStatus(
  storedStatus: MembershipStatus,
  endDate: string,
  todayIst: string = getTodayIstDate(),
): MembershipStatus {
  if (
    storedStatus === "cancelled" ||
    storedStatus === "frozen" ||
    storedStatus === "pending"
  ) {
    return storedStatus;
  }
  if (endDate < todayIst) {
    return "expired";
  }
  return "active";
}

export function daysBetweenIsoDates(fromDate: string, toDate: string): number {
  const a = Date.parse(`${fromDate}T00:00:00Z`);
  const b = Date.parse(`${toDate}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000);
}

export function computeRenewalDates(params: {
  currentStatus: MembershipStatus;
  currentEndDate: string;
  durationValue: number;
  durationUnit: DurationUnit;
  extendActiveFromEnd: boolean;
  todayIst?: string;
}): { startDate: string; endDate: string } {
  const todayIst = params.todayIst ?? getTodayIstDate();
  const effective = deriveEffectiveMembershipStatus(
    params.currentStatus,
    params.currentEndDate,
    todayIst,
  );

  const startDate =
    effective === "active" && params.extendActiveFromEnd
      ? addDaysToIsoDate(params.currentEndDate, 1)
      : todayIst;

  const endDate = computeMembershipEndDate(
    startDate,
    params.durationValue,
    params.durationUnit,
  );

  return { startDate, endDate };
}
