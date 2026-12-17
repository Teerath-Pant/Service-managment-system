import type { OffsetPaginationResult } from "@repo/schemas/pagination";
import { queryOptions } from "@tanstack/react-query";
import { throwApiNotConnected } from "@/apis/unconnected";
import type {
  FranchiseEarningsSummary,
  FranchisePartnerPayout,
  FranchisePayoutListParams,
  FranchiseTransaction,
  FranchiseTransactionListParams,
} from "@/schema/earnings.schema";

export const franchiseEarningsKeys = {
  all: ["franchise", "earnings"] as const,
  summary: () => [...franchiseEarningsKeys.all, "summary"] as const,
  transactions: (params: FranchiseTransactionListParams) =>
    [...franchiseEarningsKeys.all, "transactions", params] as const,
  payouts: (params: FranchisePayoutListParams) =>
    [...franchiseEarningsKeys.all, "payouts", params] as const,
};

export async function fetchFranchiseEarningsSummary(): Promise<FranchiseEarningsSummary> {
  return await Promise.reject(
    throwApiNotConnected("Earnings summary endpoint"),
  );
}

export async function fetchFranchiseTransactions(
  _params: FranchiseTransactionListParams,
): Promise<OffsetPaginationResult<FranchiseTransaction>> {
  return await Promise.reject(throwApiNotConnected("Transactions endpoint"));
}

export async function fetchFranchisePartnerPayouts(
  _params: FranchisePayoutListParams,
): Promise<OffsetPaginationResult<FranchisePartnerPayout>> {
  return await Promise.reject(
    throwApiNotConnected("Partner payouts endpoint"),
  );
}

export const franchiseEarningsQueries = {
  summary: () =>
    queryOptions({
      queryKey: franchiseEarningsKeys.summary(),
      queryFn: fetchFranchiseEarningsSummary,
      enabled: false,
    }),
  transactions: (params: FranchiseTransactionListParams) =>
    queryOptions({
      queryKey: franchiseEarningsKeys.transactions(params),
      queryFn: async () => await fetchFranchiseTransactions(params),
      enabled: false,
    }),
  payouts: (params: FranchisePayoutListParams) =>
    queryOptions({
      queryKey: franchiseEarningsKeys.payouts(params),
      queryFn: async () => await fetchFranchisePartnerPayouts(params),
      enabled: false,
    }),
};
