import { env } from "@repo/env/server";

import { logger } from "@/lib/logger";

/** One start code to hand to the customer. */
export type StartOtpMessage = {
  code: string;
  bookingNumber: string;
  expiresAt: Date;
  /** The customer's phone as saved on their account (null: none saved). */
  phone: string | null;
  email: string;
};

/** Anything that can deliver a start code to the customer (SMS, WhatsApp, a call...). */
export type OtpSender = {
  readonly name: string;
  /** Throw if the message could not be sent; the caller logs it and carries on. */
  send: (message: StartOtpMessage) => Promise<void>;
};

/**
 * Stand-in until an SMS service is connected: writes to the server log instead of sending.
 * The code itself is logged only outside production, so a production log never holds one.
 * The customer still sees the code on their booking page either way.
 */
const consoleSender: OtpSender = {
  name: "console",
  send: async ({ code, bookingNumber, expiresAt, phone }) => {
    const target = phone ?? "(no phone saved)";
    const shown = env.NODE_ENV === "production" ? "******" : code;
    logger.info(
      `[start-otp] booking ${bookingNumber}: code ${shown} for ${target}, valid until ${expiresAt.toISOString()}`
    );
    await Promise.resolve();
  },
};

/*
 * ============================ CONNECT THE OTP SERVICE HERE ============================
 *
 * This is the only place left to change. Write an `OtpSender` for your provider (it gets the
 * code, the customer's phone and email) and export it instead of `consoleSender`:
 *
 *   const smsSender: OtpSender = {
 *     name: "my-sms-provider",
 *     send: async ({ code, phone }) => {
 *       if (phone === null) throw new Error("customer has no phone saved");
 *       await fetch("https://api.provider.example/send", {
 *         method: "POST",
 *         headers: { Authorization: `Bearer ${env.SMS_API_KEY}` },   // add the key to packages/env
 *         body: JSON.stringify({ to: phone, text: `${code} is your OdyNow job start code` }),
 *       });
 *     },
 *   };
 *   export const otpSender: OtpSender = smsSender;
 *
 * Then set START_OTP_ENABLED=true in apps/server/.env (see DEPLOY.md, "Job start code").
 * ======================================================================================
 */
export const otpSender: OtpSender = consoleSender;
