import { randomInt, timingSafeEqual } from "node:crypto";

import {
  START_OTP_LENGTH,
  START_OTP_MAX_ATTEMPTS,
} from "@repo/shared/start-otp";

/** A random code of START_OTP_LENGTH digits, leading zeros kept ("004217"). */
export function generateStartCode(): string {
  return randomInt(0, 10 ** START_OTP_LENGTH)
    .toString()
    .padStart(START_OTP_LENGTH, "0");
}

/**
 * The code for a new booking: `dummy` (START_OTP_DUMMY) when one is set, so a test setup
 * without an SMS service can use a code that is known in advance, otherwise a random one.
 */
export const pickStartCode = (dummy: string | undefined): string =>
  dummy === undefined || dummy === "" ? generateStartCode() : dummy;

export type StartCodeRow = {
  code: string;
  expiresAt: Date;
  attempts: number;
  verifiedAt: Date | null;
};

export type StartCodeVerdict =
  /** No code for this booking, or it was already used. */
  | { verdict: "missing" }
  | { verdict: "expired" }
  /** Too many wrong guesses on this code. */
  | { verdict: "locked" }
  | { verdict: "wrong" }
  | { verdict: "ok" };

/** Compares in constant time, so the answer time does not leak how many digits matched. */
const sameCode = (a: string, b: string) => {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
};

/**
 * Is `entered` the right code right now? Pure: the caller counts a "wrong" against
 * the attempts (that has to be saved even though the request then fails).
 */
export function judgeStartCode(
  row: StartCodeRow | undefined,
  entered: string,
  now: Date
): StartCodeVerdict {
  if (row === undefined || row.verifiedAt !== null) {
    return { verdict: "missing" };
  }
  if (row.expiresAt.getTime() <= now.getTime()) {
    return { verdict: "expired" };
  }
  if (row.attempts >= START_OTP_MAX_ATTEMPTS) {
    return { verdict: "locked" };
  }
  return sameCode(row.code, entered) ? { verdict: "ok" } : { verdict: "wrong" };
}
