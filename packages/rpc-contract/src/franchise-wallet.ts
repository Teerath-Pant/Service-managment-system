import { oc } from "@orpc/contract";
import {
  adminFranchisePayoutListInputSchema,
  adminFranchisePayoutOutputSchema,
  franchiseBankInputSchema,
  franchiseTransactionListInputSchema,
  franchiseTransactionOutputSchema,
  franchiseWalletSummaryOutputSchema,
} from "@repo/schemas/franchise-wallet";
import {
  offsetPaginationInputSchema,
  offsetPaginationOutputSchema,
} from "@repo/schemas/pagination";
import {
  markPayoutFailedSchema,
  markPayoutPaidSchema,
  payoutOutputSchema,
  withdrawSchema,
} from "@repo/schemas/partner-wallet";
import { z } from "zod";

export const franchiseWalletContract = {
  summary: oc.output(franchiseWalletSummaryOutputSchema),
  transactions: oc
    .input(franchiseTransactionListInputSchema)
    .output(offsetPaginationOutputSchema(franchiseTransactionOutputSchema)),
  payouts: oc
    .input(offsetPaginationInputSchema)
    .output(offsetPaginationOutputSchema(payoutOutputSchema)),
  setBank: oc.input(franchiseBankInputSchema).output(z.object({ ok: z.literal(true) })),
  withdraw: oc.input(withdrawSchema).output(payoutOutputSchema),
};

export const franchisePayoutsContract = {
  list: oc
    .input(adminFranchisePayoutListInputSchema)
    .output(offsetPaginationOutputSchema(adminFranchisePayoutOutputSchema)),
  markPaid: oc.input(markPayoutPaidSchema).output(payoutOutputSchema),
  markFailed: oc.input(markPayoutFailedSchema).output(payoutOutputSchema),
};
