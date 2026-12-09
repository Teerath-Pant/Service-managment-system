import { PaymentStatus } from "@repo/shared/enums";
import { z } from "zod";

import { offsetPaginationInputSchema } from "./pagination";

export const adminWalletSummaryOutputSchema = z.object({
  /** Everything customers paid through the payment gateway. */
  totalReceived: z.string(),
  /** Sent to partners' bank accounts. */
  paidToPartners: z.string(),
  /** Received minus paid to partners. */
  moneyInHand: z.string(),
  /** Our share of completed jobs. */
  commissionEarned: z.string(),
  /** Partner earnings not paid out yet (including requested withdrawals). */
  owedToPartners: z.string(),
  /** Customers' wallet balances (refunds they can still spend). */
  owedToCustomers: z.string(),
  paymentCount: z.number().int(),
});

export const adminPaymentOutputSchema = z.object({
  id: z.uuid(),
  bookingId: z.uuid(),
  bookingNumber: z.string(),
  customerName: z.string(),
  customerEmail: z.string(),
  amount: z.string(),
  currency: z.string(),
  gateway: z.string(),
  gatewayTransactionId: z.string().nullable(),
  status: z.enum(PaymentStatus.values),
  paidAt: z.date().nullable(),
  createdAt: z.date(),
});

export const adminPaymentListInputSchema = offsetPaginationInputSchema.extend({
  status: z.enum(PaymentStatus.values).optional(),
});

export type AdminWalletSummaryOutput = z.output<
  typeof adminWalletSummaryOutputSchema
>;
export type AdminPaymentOutput = z.output<typeof adminPaymentOutputSchema>;
export type AdminPaymentListInput = z.output<typeof adminPaymentListInputSchema>;
