import type { DbClient } from "@repo/db";
import { partnerAvailability } from "@repo/db/schema";
import type { DayOfWeek } from "@repo/shared/enums";
import { and, eq, inArray } from "drizzle-orm";

// India has no daylight saving, so IST is always UTC+5:30.
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

// Index = Date#getUTCDay(), which counts from Sunday.
const BY_UTC_DAY: readonly DayOfWeek[] = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

/**
 * The weekday of a moment in India. A booking at 23:30 IST on Monday is 18:00 UTC
 * Monday, but one at 00:30 IST on Tuesday is 19:00 UTC Monday: UTC would call both Monday.
 */
export function weekdayInIndia(at: Date): DayOfWeek {
  const day = BY_UTC_DAY[new Date(at.getTime() + IST_OFFSET_MS).getUTCDay()];
  if (day === undefined) {
    throw new RangeError("Invalid date");
  }
  return day;
}

/** "tuesday" -> "Tuesday", for messages. */
export const dayLabel = (day: DayOfWeek) =>
  `${day.charAt(0).toUpperCase()}${day.slice(1)}`;

/**
 * Which of these partners have marked that weekday as a day off on their weekly
 * schedule (the Time Schedule page). A partner with no row for the day, for
 * example one who never saved a schedule, is not off.
 */
export async function partnersOffOn(
  client: Pick<DbClient, "select">,
  partnerIds: string[],
  at: Date
): Promise<Set<string>> {
  if (partnerIds.length === 0) {
    return new Set();
  }

  const rows = await client
    .select({ partnerId: partnerAvailability.partnerId })
    .from(partnerAvailability)
    .where(
      and(
        inArray(partnerAvailability.partnerId, partnerIds),
        eq(partnerAvailability.dayOfWeek, weekdayInIndia(at)),
        eq(partnerAvailability.isAvailable, false)
      )
    );

  return new Set(rows.map((row) => row.partnerId));
}
