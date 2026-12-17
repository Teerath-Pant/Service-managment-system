import { EarningsStatus, PayoutStatus } from "@repo/shared/enums";
import { z } from "zod";

import { offsetPaginationInputSchema } from "./pagination";
import { payoutOutputSchema } from "./partner-wallet";

export const franchiseWalletSummaryOutputSchema = z.object({
  /** Released (hold over), minus clawbacks and payouts: can be requested now. */
  availableBalance: z.string(),
  /** Still inside the hold period. */
  heldBalance: z.string(),
  totalEarned: z.string(),
  totalWithdrawn: z.string(),
  pendingWithdrawal: z.string(),
  /** Gross of all non-reversed jobs. */
  grossRevenue: z.string(),
  partnerShareTotal: z.string(),
  /** What we kept as royalty. */
  royaltyTotal: z.string(),
  hasBankAccount: z.boolean(),
});

export const franchiseTransactionOutputSchema = z.object({
  id: z.uuid(),
  bookingNumber: z.string(),
  customerName: z.string(),
  partnerName: z.string().nullable(),
  grossAmount: z.string(),
  partnerShare: z.string(),
  royalty: z.string(),
  franchiseEarning: z.string(),
  status: z.enum(EarningsStatus.values),
  availableAt: z.date(),
  createdAt: z.date(),
});

export const franchiseTransactionListInputSchema =
  offsetPaginationInputSchema.extend({
    search: z.string().trim().optional(),
  });

export const adminFranchisePayoutOutputSchema = payoutOutputSchema.extend({
  franchiseId: z.uuid(),
  franchiseName: z.string(),
  bank: z
    .object({
      accountHolderName: z.string(),
      accountNumber: z.string(),
      ifscCode: z.string(),
      bankName: z.string(),
    })
    .nullable(),
});

export const adminFranchisePayoutListInputSchema =
  offsetPaginationInputSchema.extend({
    status: z.enum(PayoutStatus.values).optional(),
  });

export const franchiseBankInputSchema = z.object({
  accountHolderName: z.string().trim().min(1),
  accountNumber: z.string().trim().min(5).max(24),
  ifscCode: z.string().trim().min(8).max(15),
  bankName: z.string().trim().min(1),
});

export type FranchiseWalletSummaryOutput = z.infer<
  typeof franchiseWalletSummaryOutputSchema
>;
export type FranchiseTransactionOutput = z.infer<
  typeof franchiseTransactionOutputSchema
>;
