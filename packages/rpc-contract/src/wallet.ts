import { oc } from "@orpc/contract";
import {
  offsetPaginationInputSchema,
  offsetPaginationOutputSchema,
} from "@repo/schemas/pagination";
import {
  walletBalanceOutputSchema,
  walletTransactionOutputSchema,
} from "@repo/schemas/wallet";

export const walletContract = {
  balance: oc.output(walletBalanceOutputSchema),
  history: oc
    .input(offsetPaginationInputSchema)
    .output(offsetPaginationOutputSchema(walletTransactionOutputSchema)),
};
