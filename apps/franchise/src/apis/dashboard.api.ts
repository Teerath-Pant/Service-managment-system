import { queryOptions } from "@tanstack/react-query";
import { throwApiNotConnected } from "@/apis/unconnected";
import type { FranchiseDashboardOverview } from "@/schema/dashboard.schema";

export const franchiseDashboardKeys = {
  all: ["franchise", "dashboard"] as const,
  overview: () => [...franchiseDashboardKeys.all, "overview"] as const,
};

export async function fetchFranchiseDashboardOverview(): Promise<FranchiseDashboardOverview> {
  return await Promise.reject(
    throwApiNotConnected("Dashboard overview endpoint"),
  );
}

export const franchiseDashboardQueries = {
  overview: () =>
    queryOptions({
      queryKey: franchiseDashboardKeys.overview(),
      queryFn: fetchFranchiseDashboardOverview,
      enabled: false,
    }),
};
