import type { DbClient } from "@repo/db";
import { partnerAvailability } from "@repo/db/schema";
import type { DayOfWeek } from "@repo/shared/enums";
import { and, eq, inArray, sql } from "drizzle-orm";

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

// A booking with no packages (a "describe your problem" request) has no listed duration.
const DEFAULT_BOOKING_MINUTES = 60;

// Statuses where the assigned partner is still committed to the slot.
const BUSY_BOOKING_STATUSES = [
  "assigned",
  "accepted",
  "partner_arrived",
  "in_progress",
] as const;

/** How long a booking takes: its packages' minutes times quantity, summed. */
export async function bookingDurationMinutes(
  client: Pick<DbClient, "execute">,
  bookingId: string
): Promise<number> {
  const rows = await client.execute<{ minutes: number }>(sql`
    select coalesce(sum(sp.duration_minutes * bi.quantity), 0)::int as minutes
    from booking_items bi
    join service_packages sp on sp.id = bi.package_id
    where bi.booking_id = ${bookingId}
  `);
  const minutes = Number(rows[0]?.minutes ?? 0);
  return minutes > 0 ? minutes : DEFAULT_BOOKING_MINUTES;
}

/**
 * Which of these partners already have another booking whose time window
 * (scheduled time + its duration) overlaps [at, at + minutes). Such a partner must
 * not be offered or assigned a second job in the same window.
 */
export async function partnersBusyDuring(
  client: Pick<DbClient, "execute">,
  partnerIds: string[],
  bookingId: string,
  at: Date,
  minutes: number
): Promise<Set<string>> {
  if (partnerIds.length === 0) {
    return new Set();
  }

  const start = at.toISOString();
  const end = new Date(at.getTime() + minutes * 60_000).toISOString();

  const rows = await client.execute<{ partner_id: string }>(sql`
    select distinct ba.partner_id as partner_id
    from booking_assignments ba
    join bookings b on b.id = ba.booking_id
    where ba.partner_id in (${sql.join(
      partnerIds.map((id) => sql`${id}::uuid`),
      sql`, `
    )})
      and ba.status in ('assigned', 'accepted')
      and b.id <> ${bookingId}::uuid
      and b.status in (${sql.join(
        BUSY_BOOKING_STATUSES.map((status) => sql`${status}`),
        sql`, `
      )})
      and b.scheduled_at < ${end}::timestamp
      and b.scheduled_at + make_interval(mins => coalesce((
        select sum(sp.duration_minutes * bi.quantity)::int
        from booking_items bi
        join service_packages sp on sp.id = bi.package_id
        where bi.booking_id = b.id
      ), ${DEFAULT_BOOKING_MINUTES})) > ${start}::timestamp
  `);

  return new Set(rows.map((row) => row.partner_id));
}
