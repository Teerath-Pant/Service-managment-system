// The job start code. When the partner marks "I've arrived" the customer gets a code, tells it
// to the partner, and the partner enters it to start the job. Switched on with START_OTP_ENABLED.
//
//   arrived  -> issue()    saves a code, deliver() hands it to the SMS sender (lib/otp-sender.ts)
//   customer -> customerCode()   the booking page shows it
//   partner  -> statusFor() / resend()   what the start screen needs
//   start    -> verify() then consume()  checked inside BookingService.updateStatus
import { ORPCError } from "@orpc/server";
import { db } from "@repo/db";
import type { DbClient } from "@repo/db";
import {
  bookingAssignments,
  bookingStartOtps,
  bookings,
  partnerProfiles,
  users,
} from "@repo/db/schema";
import { env } from "@repo/env/server";
import type {
  CustomerStartOtpOutput,
  StartOtpStatusOutput,
} from "@repo/schemas/booking-start-otp";
import { BookingStatus } from "@repo/shared/enums";
import {
  START_OTP_MAX_ATTEMPTS,
  START_OTP_MAX_SENDS,
  START_OTP_RESEND_COOLDOWN_SECONDS,
  START_OTP_TTL_MINUTES,
} from "@repo/shared/start-otp";
import { and, eq, isNull, lt, lte, sql } from "drizzle-orm";

import { logger } from "@/lib/logger";
import { otpSender } from "@/lib/otp-sender";
import { judgeStartCode, pickStartCode } from "@/lib/start-otp";

export type IssuedStartCode = {
  bookingId: string;
  code: string;
  expiresAt: Date;
};

const MESSAGES = {
  noCode:
    "No start code has been sent for this job yet. Tap “Send code”, then ask the customer for it.",
  expired:
    "This code has expired. Tap “Resend code” and ask the customer for the new one.",
  locked: "Too many wrong codes. Tap “Resend code” to get a new one.",
  needCode:
    "Ask the customer for the 6-digit start code and enter it to start the job.",
};

const badRequest = (message: string) => new ORPCError("BAD_REQUEST", { message });

const isEnabled = () => env.START_OTP_ENABLED;

/** The partner's accepted job, or an error. */
async function partnersJob(userId: string, bookingId: string, client: DbClient) {
  const [job] = await client
    .select({ bookingId: bookings.id, status: bookings.status })
    .from(bookingAssignments)
    .innerJoin(
      partnerProfiles,
      eq(partnerProfiles.id, bookingAssignments.partnerId)
    )
    .innerJoin(bookings, eq(bookings.id, bookingAssignments.bookingId))
    .where(
      and(
        eq(bookingAssignments.bookingId, bookingId),
        eq(partnerProfiles.userId, userId),
        eq(bookingAssignments.status, "accepted")
      )
    )
    .limit(1);
  if (!job) {
    throw new ORPCError("FORBIDDEN", {
      message: "You do not have an accepted assignment for this booking",
    });
  }
  return job;
}

const findRow = async (client: DbClient, bookingId: string) => {
  const [row] = await client
    .select()
    .from(bookingStartOtps)
    .where(eq(bookingStartOtps.bookingId, bookingId))
    .limit(1);
  return row;
};

/** Saves a fresh code for the booking. Call `deliver` with the result once the work is committed. */
async function issue(client: DbClient, bookingId: string): Promise<IssuedStartCode> {
  const now = new Date();
  const code = pickStartCode(env.START_OTP_DUMMY);
  const expiresAt = new Date(now.getTime() + START_OTP_TTL_MINUTES * 60_000);
  await client
    .insert(bookingStartOtps)
    .values({ bookingId, code, expiresAt, lastSentAt: now })
    .onConflictDoUpdate({
      target: bookingStartOtps.bookingId,
      set: {
        code,
        expiresAt,
        attempts: 0,
        sendCount: sql`${bookingStartOtps.sendCount} + 1`,
        lastSentAt: now,
        verifiedAt: null,
      },
    });
  return { bookingId, code, expiresAt };
}

/** Hands the code to the SMS sender. Never throws: a failed send must not fail the arrival. */
async function deliver({ bookingId, code, expiresAt }: IssuedStartCode) {
  try {
    const [customer] = await db
      .select({
        bookingNumber: bookings.bookingNumber,
        phone: users.phone,
        email: users.email,
      })
      .from(bookings)
      .innerJoin(users, eq(users.id, bookings.customerId))
      .where(eq(bookings.id, bookingId))
      .limit(1);
    if (!customer) {
      return;
    }
    await otpSender.send({ code, expiresAt, ...customer });
  } catch (error) {
    logger.error(`[start-otp] could not send the code (${otpSender.name})`, error);
  }
}

/**
 * Throws unless `entered` is the right code. A wrong guess is counted straight away, outside
 * any transaction the caller has open: the request fails after this, and the count must stay.
 */
async function verify(
  bookingId: string,
  entered: string | undefined,
  client: DbClient = db
): Promise<void> {
  if (entered === undefined) {
    throw badRequest(MESSAGES.needCode);
  }
  const { verdict } = judgeStartCode(
    await findRow(client, bookingId),
    entered,
    new Date()
  );
  if (verdict === "ok") {
    return;
  }
  if (verdict === "missing") {
    throw badRequest(MESSAGES.noCode);
  }
  if (verdict === "expired") {
    throw badRequest(MESSAGES.expired);
  }
  if (verdict === "locked") {
    throw badRequest(MESSAGES.locked);
  }

  // A wrong guess: count it, and say how many tries are left.
  const [counted] = await client
    .update(bookingStartOtps)
    .set({ attempts: sql`${bookingStartOtps.attempts} + 1` })
    .where(
      and(
        eq(bookingStartOtps.bookingId, bookingId),
        lt(bookingStartOtps.attempts, START_OTP_MAX_ATTEMPTS)
      )
    )
    .returning({ attempts: bookingStartOtps.attempts });
  const left = counted ? START_OTP_MAX_ATTEMPTS - counted.attempts : 0;
  throw badRequest(
    left > 0
      ? `That code is not right. ${left} ${left === 1 ? "try" : "tries"} left.`
      : MESSAGES.locked
  );
}

/** The job has started: this code is used up. Runs inside the same transaction as the status change. */
async function consume(client: DbClient, bookingId: string) {
  await client
    .update(bookingStartOtps)
    .set({ verifiedAt: new Date() })
    .where(eq(bookingStartOtps.bookingId, bookingId));
}

/** What the partner's start screen needs. Never contains the code. */
async function statusFor(
  userId: string,
  bookingId: string,
  client: DbClient = db
): Promise<StartOtpStatusOutput> {
  const job = await partnersJob(userId, bookingId, client);
  const required = isEnabled() && job.status === BookingStatus.partner_arrived;
  const row = await findRow(client, bookingId);
  const live = row !== undefined && row.verifiedAt === null ? row : undefined;
  const nextResend = row
    ? new Date(row.lastSentAt.getTime() + START_OTP_RESEND_COOLDOWN_SECONDS * 1000)
    : null;
  return {
    required,
    sent: live !== undefined,
    expiresAt: live?.expiresAt ?? null,
    attemptsLeft: live
      ? Math.max(0, START_OTP_MAX_ATTEMPTS - live.attempts)
      : START_OTP_MAX_ATTEMPTS,
    resendAvailableAt: nextResend !== null && nextResend > new Date() ? nextResend : null,
    resendsLeft: row ? Math.max(0, START_OTP_MAX_SENDS - row.sendCount) : START_OTP_MAX_SENDS,
  };
}

/**
 * The partner asks for a new code (the old one expired or got locked), or for the first one when
 * the arrival was marked before the feature was switched on.
 */
async function resend(
  userId: string,
  bookingId: string,
  client: DbClient = db
): Promise<StartOtpStatusOutput> {
  const job = await partnersJob(userId, bookingId, client);
  if (!isEnabled() || job.status !== BookingStatus.partner_arrived) {
    throw badRequest("A start code can only be sent once you have arrived and before the job starts.");
  }

  const now = new Date();
  const code = pickStartCode(env.START_OTP_DUMMY);
  const expiresAt = new Date(now.getTime() + START_OTP_TTL_MINUTES * 60_000);

  // One statement checks the cooldown and the limit and writes the new code, so two quick taps
  // cannot send two codes.
  const [updated] = await client
    .update(bookingStartOtps)
    .set({
      code,
      expiresAt,
      attempts: 0,
      sendCount: sql`${bookingStartOtps.sendCount} + 1`,
      lastSentAt: now,
    })
    .where(
      and(
        eq(bookingStartOtps.bookingId, bookingId),
        isNull(bookingStartOtps.verifiedAt),
        lt(bookingStartOtps.sendCount, START_OTP_MAX_SENDS),
        lte(
          bookingStartOtps.lastSentAt,
          new Date(now.getTime() - START_OTP_RESEND_COOLDOWN_SECONDS * 1000)
        )
      )
    )
    .returning({ id: bookingStartOtps.id });

  if (updated) {
    void deliver({ bookingId, code, expiresAt });
    return await statusFor(userId, bookingId, client);
  }

  const row = await findRow(client, bookingId);
  if (!row) {
    // The first code: the partner arrived before the feature was on.
    void deliver(await issue(client, bookingId));
    return await statusFor(userId, bookingId, client);
  }
  if (row.verifiedAt !== null) {
    throw badRequest("The job has already started.");
  }
  if (row.sendCount >= START_OTP_MAX_SENDS) {
    throw badRequest("No more codes can be sent for this job. Please contact support.");
  }
  const seconds = Math.max(
    1,
    Math.ceil(
      (row.lastSentAt.getTime() + START_OTP_RESEND_COOLDOWN_SECONDS * 1000 - now.getTime()) / 1000
    )
  );
  throw badRequest(`Please wait ${seconds} seconds before asking for another code.`);
}

/** The code for the customer's booking page: only theirs, only while the partner is at the door. */
async function customerCode(
  userId: string,
  bookingId: string,
  client: DbClient = db
): Promise<CustomerStartOtpOutput> {
  const [booking] = await client
    .select({ status: bookings.status })
    .from(bookings)
    .where(and(eq(bookings.id, bookingId), eq(bookings.customerId, userId)))
    .limit(1);
  if (!booking) {
    throw new ORPCError("NOT_FOUND", { message: "Booking not found" });
  }
  const none = { enabled: isEnabled(), code: null, expiresAt: null };
  if (!isEnabled() || booking.status !== BookingStatus.partner_arrived) {
    return none;
  }
  const row = await findRow(client, bookingId);
  if (!row || row.verifiedAt !== null || row.expiresAt <= new Date()) {
    return none;
  }
  return { enabled: true, code: row.code, expiresAt: row.expiresAt };
}

export const StartOtpService = {
  isEnabled,
  issue,
  deliver,
  verify,
  consume,
  statusFor,
  resend,
  customerCode,
};
