import { oc } from "@orpc/contract";
import {
  adminPaymentListInputSchema,
  adminPaymentOutputSchema,
  adminWalletSummaryOutputSchema,
} from "@repo/schemas/admin-wallet";
import { offsetPaginationOutputSchema } from "@repo/schemas/pagination";

export const adminWalletContract = {
  summary: oc.output(adminWalletSummaryOutputSchema),
  payments: oc
    .input(adminPaymentListInputSchema)
    .output(offsetPaginationOutputSchema(adminPaymentOutputSchema)),
};
