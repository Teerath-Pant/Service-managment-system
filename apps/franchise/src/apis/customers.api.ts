import type { OffsetPaginationResult } from "@repo/schemas/pagination";
import { queryOptions } from "@tanstack/react-query";
import { throwApiNotConnected } from "@/apis/unconnected";
import type {
  FranchiseCustomer,
  FranchiseCustomerDetails,
  FranchiseCustomerListParams,
} from "@/schema/customer.schema";

export const franchiseCustomerKeys = {
  all: ["franchise", "customers"] as const,
  list: (params: FranchiseCustomerListParams) =>
    [...franchiseCustomerKeys.all, "list", params] as const,
  detail: (customerId: string) =>
    [...franchiseCustomerKeys.all, "detail", customerId] as const,
};

export async function fetchFranchiseCustomers(
  _params: FranchiseCustomerListParams,
): Promise<OffsetPaginationResult<FranchiseCustomer>> {
  return await Promise.reject(throwApiNotConnected("Customers list endpoint"));
}

export async function fetchFranchiseCustomerDetails(
  _customerId: string,
): Promise<FranchiseCustomerDetails> {
  return await Promise.reject(
    throwApiNotConnected("Customer details endpoint"),
  );
}

export const franchiseCustomerQueries = {
  list: (params: FranchiseCustomerListParams) =>
    queryOptions({
      queryKey: franchiseCustomerKeys.list(params),
      queryFn: async () => await fetchFranchiseCustomers(params),
      enabled: false,
    }),
  detail: (customerId: string) =>
    queryOptions({
      queryKey: franchiseCustomerKeys.detail(customerId),
      queryFn: async () => await fetchFranchiseCustomerDetails(customerId),
      enabled: false,
    }),
};
