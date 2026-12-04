import { db } from "@repo/db";
import { bookingAssignments, bookings, bookingStatusHistory } from "@repo/db/schema";
import { env } from "@repo/env/server";
import { and, eq, inArray, lt } from "drizzle-orm";

import { logger } from "@/lib/logger";
import { NotificationEvents } from "@/modules/notifications/events";

const CHECK_EVERY_MS = 60_000;

/**
 * Releases assignments the partner did not answer in time: assignment ->
 * `expired`, booking -> back to `pending` (same as a rejection) so the
 * customer can choose another partner.
 *
 * The UPDATE ... WHERE status = 'assigned' RETURNING claims each row exactly
 * once, so it is also safe if several server instances run this job, and a
 * partner who accepts first simply isn't matched.
 */
export async function expireStaleAssignments(now = new Date()) {
  const cutoff = new Date(
    now.getTime() - env.ASSIGNMENT_EXPIRY_MINUTES * 60_000
  );

  const expired = await db.transaction(async (tx) => {
    const rows = await tx
      .update(bookingAssignments)
      .set({ status: "expired" })
      .where(
        and(
          eq(bookingAssignments.status, "assigned"),
          lt(bookingAssignments.assignedAt, cutoff)
        )
      )
      .returning({
        bookingId: bookingAssignments.bookingId,
        partnerId: bookingAssignments.partnerId,
      });

    if (rows.length === 0) {
      return rows;
    }

    const released = await tx
      .update(bookings)
      .set({ status: "pending" })
      .where(
        and(
          inArray(
            bookings.id,
            rows.map((r) => r.bookingId)
          ),
          eq(bookings.status, "assigned")
        )
      )
      .returning({ id: bookings.id });

    if (released.length > 0) {
      await tx.insert(bookingStatusHistory).values(
        released.map((b) => ({
          bookingId: b.id,
          oldStatus: "assigned" as const,
          newStatus: "pending" as const,
          changedBy: null, // system
        }))
      );
    }

    return rows;
  });

  for (const row of expired) {
    void NotificationEvents.assignmentExpired(row.bookingId, row.partnerId);
  }

  return expired.length;
}

// ponytail: in-process timer. Fine for one or a few instances (see the claim
// note above); move to a real queue/cron if jobs multiply.
export function startAssignmentExpiryJob() {
  const run = async () => {
    try {
      const n = await expireStaleAssignments();
      if (n > 0) {
        logger.info(`[assignment-expiry] expired ${n} assignment(s)`);
      }
    } catch (error) {
      logger.error("[assignment-expiry] run failed", error);
    }
  };

  void run();
  setInterval(() => void run(), CHECK_EVERY_MS).unref();
}
