import { rpc } from "@shared/lib/rpc";
import type { RPCClientOutputs } from "@shared/lib/rpc";
import type {
  FranchiseCustomer,
  FranchiseCustomerDetails,
  FranchiseCustomerListParams,
} from "@/schema/customer.schema";

export const franchiseCustomerKeys = {
  all: ["franchise", "customers"] as const,
};

type ServerCustomer = RPCClientOutputs["franchiseCustomers"]["list"]["items"][number];
type ServerDetails = RPCClientOutputs["franchiseCustomers"]["details"];

const toCustomer = (c: ServerCustomer): FranchiseCustomer => ({
  ...c,
  lastBookingAt: c.lastBookingAt?.toISOString() ?? null,
  joinedAt: c.joinedAt.toISOString(),
});

const toDetails = (d: ServerDetails): FranchiseCustomerDetails => ({
  customer: toCustomer(d.customer),
  bookings: d.bookings.map((b) => ({
    ...b,
    scheduledAt: b.scheduledAt.toISOString(),
  })),
});

export const franchiseCustomerQueries = {
  list: (params: FranchiseCustomerListParams) =>
    rpc.franchiseCustomers.list.queryOptions({
      input: {
        page: params.page,
        pageSize: params.pageSize,
        search: params.search,
      },
      select: (data) => ({ ...data, items: data.items.map(toCustomer) }),
    }),
  detail: (customerId: string) =>
    rpc.franchiseCustomers.details.queryOptions({
      input: { id: customerId },
      select: toDetails,
    }),
};
