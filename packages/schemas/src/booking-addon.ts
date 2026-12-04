import { z } from "zod";

export const bookingAddonOutputSchema = z.object({
  id: z.uuid(),
  bookingItemId: z.uuid(),
  addonId: z.uuid(),
  price: z.string(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type BookingAddonOutput = z.output<typeof bookingAddonOutputSchema>;
