import { oc } from "@orpc/contract";
import { adminDashboardStatsSchema } from "@repo/schemas/dashboard";

export const dashboardContract = {
  getAdminStats: oc.output(adminDashboardStatsSchema),
};
