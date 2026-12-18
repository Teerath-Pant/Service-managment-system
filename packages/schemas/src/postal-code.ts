import { z } from "zod";

/**
 * An Indian pincode: exactly 6 digits, nothing else. "263 153" or "26315" would be stored as a
 * different pincode from the one customers type, so franchise areas and partner sign-up both
 * reject them instead of silently never matching.
 */
export const postalCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "Pincode must be exactly 6 digits");
