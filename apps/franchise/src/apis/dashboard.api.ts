import { rpc } from "@shared/lib/rpc";
import { pollEvery } from "@shared/lib/smart-polling";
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
    // A new booking shows up without a manual refresh.
    rpc.franchiseReports.overview.queryOptions({
      select: toOverview,
      refetchInterval: pollEvery(30_000),
    }),
};
