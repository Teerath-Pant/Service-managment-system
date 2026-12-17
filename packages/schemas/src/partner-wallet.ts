import { EarningsStatus, PayoutStatus } from "@repo/shared/enums";
import { z } from "zod";

import { offsetPaginationInputSchema } from "./pagination";

// Rupees as a string, at most two decimals, more than zero.
export const withdrawSchema = z.object({
  amount: z
    .string()
    .regex(/^\d{1,9}(\.\d{1,2})?$/, "Enter a valid amount")
    .refine((value) => Number(value) > 0, "Amount must be more than zero"),
});

export const partnerWalletSummaryOutputSchema = z.object({
  /** Earned and not yet withdrawn: this is what can be withdrawn now. */
  availableBalance: z.string(),
  totalEarned: z.string(),
  /** Paid out to the bank so far. */
  totalWithdrawn: z.string(),
  /** Requested but not paid yet. */
  pendingWithdrawal: z.string(),
  /** Earned on completed jobs but still inside the hold period. */
  heldBalance: z.string(),
  hasBankAccount: z.boolean(),
});

export const partnerEarningOutputSchema = z.object({
  id: z.uuid(),
  bookingId: z.uuid(),
  bookingNumber: z.string(),
  serviceName: z.string().nullable(),
  grossAmount: z.string(),
  platformFee: z.string(),
  netAmount: z.string(),
  status: z.enum(EarningsStatus.values),
  /** From this time the amount can be withdrawn. */
  availableAt: z.date(),
  createdAt: z.date(),
});

export const payoutOutputSchema = z.object({
  id: z.uuid(),
  amount: z.string(),
  status: z.enum(PayoutStatus.values),
  referenceId: z.string().nullable(),
  processedAt: z.date().nullable(),
  createdAt: z.date(),
});

export const adminPayoutOutputSchema = payoutOutputSchema.extend({
  partnerId: z.uuid(),
  partnerName: z.string(),
  partnerPhone: z.string(),
  bank: z
    .object({
      accountHolderName: z.string(),
      accountNumber: z.string(),
      ifscCode: z.string(),
      bankName: z.string(),
    })
    .nullable(),
});

export const adminPayoutListInputSchema = offsetPaginationInputSchema.extend({
  status: z.enum(PayoutStatus.values).optional(),
});

export const markPayoutPaidSchema = z.object({
  id: z.uuid(),
  referenceId: z.string().trim().min(1, "Enter the transaction reference"),
});

export const markPayoutFailedSchema = z.object({
  id: z.uuid(),
  reason: z.string().trim().min(1, "Enter a reason"),
});

export type PartnerWalletSummaryOutput = z.output<
  typeof partnerWalletSummaryOutputSchema
>;
export type PartnerEarningOutput = z.output<typeof partnerEarningOutputSchema>;
export type PayoutOutput = z.output<typeof payoutOutputSchema>;
export type AdminPayoutOutput = z.output<typeof adminPayoutOutputSchema>;
export type AdminPayoutListInput = z.output<typeof adminPayoutListInputSchema>;
export type WithdrawInput = z.output<typeof withdrawSchema>;
