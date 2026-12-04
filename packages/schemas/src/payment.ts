import { PaymentStatus } from "@repo/shared/enums";
import { z } from "zod";

export const recordPaymentSchema = z.object({
  bookingId: z.uuid(),
  gateway: z.string(),
  gatewayTransactionId: z.string().optional(),
  paymentStatus: z.enum(PaymentStatus.values),
  paidAt: z.date().optional(),
});

export const paymentOutputSchema = z.object({
  id: z.uuid(),
  bookingId: z.uuid(),
  customerId: z.uuid(),
  amount: z.string(),
  currency: z.string(),
  gateway: z.string(),
  gatewayTransactionId: z.string().nullable(),
  paymentStatus: z.enum(PaymentStatus.values),
  paidAt: z.date().nullable(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type RecordPaymentInput = z.input<typeof recordPaymentSchema>;
export type PaymentOutput = z.output<typeof paymentOutputSchema>;
