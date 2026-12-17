// Whether a postal code is served is decided by the franchises (an active franchise covers
// it), not here: see `franchises.servedPostalCodes` and `resolveFranchiseForPostalCode`.
// Service requests carry no visiting charge.

/** The city the platform started in: shown as a default label and on the contact page. */
export const SERVICE_AREA = {
  city: "Rudrapur",
} as const;

/** Earliest visit a customer can ask for, counted from now. */
export const MIN_NOTICE_HOURS = 1;
