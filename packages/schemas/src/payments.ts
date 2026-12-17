import { PaymentStatus } from "@repo/shared/enums";
import { z } from "zod";

export const payBookingSchema = z.object({ bookingId: z.uuid() });

export const paymentOutputSchema = z.object({
  id: z.uuid(),
  bookingId: z.uuid(),
  amount: z.string(),
  gateway: z.string(),
  gatewayTransactionId: z.string().nullable(),
  status: z.enum(PaymentStatus.values),
  paidAt: z.date().nullable(),
});
