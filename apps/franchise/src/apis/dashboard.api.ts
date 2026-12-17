import { rpc } from "@shared/lib/rpc";
import type { RPCClientOutputs } from "@shared/lib/rpc";
import type { FranchiseDashboardOverview } from "@/schema/dashboard.schema";

export const franchiseDashboardKeys = {
  all: ["franchise", "dashboard"] as const,
};

const toOverview = (
  data: RPCClientOutputs["franchiseReports"]["overview"]
): FranchiseDashboardOverview => ({
  stats: data.stats,
  revenueSeries: data.revenueSeries,
  recentBookings: data.recentBookings.map((b) => ({
    ...b,
    scheduledAt: b.scheduledAt.toISOString(),
  })),
});

export const franchiseDashboardQueries = {
  overview: () =>
    rpc.franchiseReports.overview.queryOptions({ select: toOverview }),
};
