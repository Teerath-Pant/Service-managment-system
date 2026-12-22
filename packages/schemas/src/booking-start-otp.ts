import { START_OTP_LENGTH } from "@repo/shared/start-otp";
import { z } from "zod";

/** What the partner types: exactly the digits of the code, nothing else. */
export const startOtpCodeSchema = z
  .string()
  .regex(new RegExp(String.raw`^\d{${START_OTP_LENGTH}}$`, "u"), `Enter the ${START_OTP_LENGTH}-digit code`);

export const resendStartOtpSchema = z.object({ bookingId: z.uuid() });

/** For the partner: whether a code is needed and where it stands. Never the code itself. */
export const startOtpStatusOutputSchema = z.object({
  /** false when the feature is off: the job starts without a code, as before. */
  required: z.boolean(),
  /** A code has been sent for this booking. */
  sent: z.boolean(),
  expiresAt: z.date().nullable(),
  /** Wrong guesses left on the current code. */
  attemptsLeft: z.number().int(),
  /** When "resend" opens again (null: now). */
  resendAvailableAt: z.date().nullable(),
  resendsLeft: z.number().int(),
});

/** For the customer: the code to tell the partner. */
export const customerStartOtpOutputSchema = z.object({
  enabled: z.boolean(),
  /** null: no code now (not sent yet, used, or expired). */
  code: z.string().nullable(),
  expiresAt: z.date().nullable(),
});

export type StartOtpStatusOutput = z.output<typeof startOtpStatusOutputSchema>;
export type CustomerStartOtpOutput = z.output<typeof customerStartOtpOutputSchema>;
