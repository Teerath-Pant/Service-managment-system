// Whether a postal code is served is decided by the franchises (an active franchise covers
// it), not here: see `franchises.servedPostalCodes` and `resolveFranchiseForPostalCode`.
// Service requests carry no visiting charge.

/** The city the platform started in: shown as a default label and on the contact page. */
export const SERVICE_AREA = {
  city: "Rudrapur",
} as const;

/** When support answers, every day. Shown on the contact page and the login page: keep it in one place. */
export const SUPPORT_HOURS = "9:00 AM – 7:00 PM";

/** Earliest visit a customer can ask for, counted from now. */
export const MIN_NOTICE_HOURS = 1;

/**
 * How long before the slot a partner may mark "I've arrived" and start sharing
 * the live location. A job accepted a day ahead is not "on the way" yet.
 */
export const ARRIVAL_LEAD_HOURS = 2;

/**
 * How close to the customer's address a partner must be to mark "I've arrived".
 * Wide enough for an address pin that sits a little off and for GPS drift.
 */
export const ARRIVAL_RADIUS_METERS = 500;
