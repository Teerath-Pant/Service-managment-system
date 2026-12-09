import { oc } from "@orpc/contract";
import {
  offsetPaginationInputSchema,
  offsetPaginationOutputSchema,
} from "@repo/schemas/pagination";
import {
  adminPayoutListInputSchema,
  adminPayoutOutputSchema,
  markPayoutFailedSchema,
  markPayoutPaidSchema,
  partnerEarningOutputSchema,
  partnerWalletSummaryOutputSchema,
  payoutOutputSchema,
  withdrawSchema,
} from "@repo/schemas/partner-wallet";

export const partnerWalletContract = {
  summary: oc.output(partnerWalletSummaryOutputSchema),
  earnings: oc
    .input(offsetPaginationInputSchema)
    .output(offsetPaginationOutputSchema(partnerEarningOutputSchema)),
  payouts: oc
    .input(offsetPaginationInputSchema)
    .output(offsetPaginationOutputSchema(payoutOutputSchema)),
  withdraw: oc.input(withdrawSchema).output(payoutOutputSchema),
};

export const payoutsContract = {
  list: oc
    .input(adminPayoutListInputSchema)
    .output(offsetPaginationOutputSchema(adminPayoutOutputSchema)),
  markPaid: oc.input(markPayoutPaidSchema).output(payoutOutputSchema),
  markFailed: oc.input(markPayoutFailedSchema).output(payoutOutputSchema),
};
