import type { OffsetPaginationInput } from "@repo/schemas/pagination";
import { rpc } from "@shared/lib/rpc";

export interface FranchiseTransactionListParams extends OffsetPaginationInput {
  search?: string;
}

// The franchise wallet: earnings are held for the hold period (7 days), then
// can be withdrawn. The admin pays the withdrawal out of the gateway account.
export const franchiseEarningsQueries = {
  summary: () => rpc.franchiseWallet.summary.queryOptions(),
  transactions: (input: FranchiseTransactionListParams) =>
    rpc.franchiseWallet.transactions.queryOptions({ input }),
  payouts: (input: OffsetPaginationInput) =>
    rpc.franchiseWallet.payouts.queryOptions({ input }),
};

export const franchiseEarningsMutations = {
  withdraw: () =>
    rpc.franchiseWallet.withdraw.mutationOptions({
      meta: { successMessage: "Withdrawal requested. Admin will pay it out." },
    }),
  setBank: () =>
    rpc.franchiseWallet.setBank.mutationOptions({
      meta: { successMessage: "Bank account saved" },
    }),
};

export const franchiseWalletKey = () => rpc.franchiseWallet.key();
