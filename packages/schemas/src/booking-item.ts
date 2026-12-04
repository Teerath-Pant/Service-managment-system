import { z } from "zod";

export const bookingItemOutputSchema = z.object({
  id: z.uuid(),
  bookingId: z.uuid(),
  packageId: z.uuid(),
  quantity: z.number().int(),
  unitPrice: z.string(),
  totalPrice: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type BookingItemOutput = z.output<typeof bookingItemOutputSchema>;
