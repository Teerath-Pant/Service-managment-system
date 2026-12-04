import { z } from "zod";

import { nonNegativeDecimalSchema } from "./decimal";

export const cancelBookingSchema = z.object({
  bookingId: z.uuid(),
  reason: z.string().min(1),
  refundAmount: nonNegativeDecimalSchema({
    fieldName: "Refund Amount",
  }).optional(),
});

export const bookingCancellationOutputSchema = z.object({
  id: z.uuid(),
  bookingId: z.uuid(),
  cancelledBy: z.uuid().nullable(),
  reason: z.string(),
  refundAmount: z.string().nullable(),
  cancelledAt: z.date(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type CancelBookingInput = z.input<typeof cancelBookingSchema>;
export type BookingCancellationOutput = z.output<
  typeof bookingCancellationOutputSchema
>;
