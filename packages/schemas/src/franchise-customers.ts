import { BookingStatus } from "@repo/shared/enums";
import { z } from "zod";

import { offsetPaginationInputSchema } from "./pagination";

export const franchiseCustomerListInputSchema = offsetPaginationInputSchema.extend({
  /** Name, email or phone. */
  search: z.string().trim().max(100).optional(),
});

export const franchiseCustomerOutputSchema = z.object({
  id: z.uuid(),
  fullName: z.string(),
  email: z.string(),
  phone: z.string().nullable(),
  city: z.string().nullable(),
  addressLine: z.string().nullable(),
  /** Bookings with this franchise. */
  totalBookings: z.number().int(),
  /** Of completed bookings with this franchise. */
  totalSpent: z.string(),
  lastBookingAt: z.date().nullable(),
  joinedAt: z.date(),
});

export const franchiseCustomerDetailsOutputSchema = z.object({
  customer: franchiseCustomerOutputSchema,
  bookings: z.array(
    z.object({
      id: z.uuid(),
      bookingNumber: z.string(),
      serviceName: z.string(),
      partnerName: z.string().nullable(),
      status: z.enum(BookingStatus.values),
      totalAmount: z.string(),
      scheduledAt: z.date(),
    })
  ),
});
