import { z } from "zod";

export const rescheduleBookingSchema = z.object({
  bookingId: z.uuid(),
  newSlot: z.date(),
  reason: z.string().optional(),
});

export const bookingRescheduleOutputSchema = z.object({
  id: z.uuid(),
  bookingId: z.uuid(),
  oldSlot: z.date(),
  newSlot: z.date(),
  rescheduledBy: z.uuid().nullable(),
  reason: z.string().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type RescheduleBookingInput = z.input<typeof rescheduleBookingSchema>;
export type RescheduleBookingParsed = z.output<typeof rescheduleBookingSchema>;
export type BookingRescheduleOutput = z.output<
  typeof bookingRescheduleOutputSchema
>;
