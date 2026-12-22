/**
 * The code a customer tells the partner to start a job (sent when the partner marks
 * "I've arrived"). One place for the rules, so the server and every UI agree.
 */
export const START_OTP_LENGTH = 6;

/** A fresh code is valid this long. The partner can ask for a new one after that. */
export const START_OTP_TTL_MINUTES = 30;

/** Wrong guesses allowed per code. After that the partner must ask for a new code. */
export const START_OTP_MAX_ATTEMPTS = 5;

/** The partner can ask for a new code this often... */
export const START_OTP_RESEND_COOLDOWN_SECONDS = 30;

/** ...and at most this many times (counting the first one) for one booking. */
export const START_OTP_MAX_SENDS = 5;
