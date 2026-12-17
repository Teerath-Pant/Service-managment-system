import { oc } from "@orpc/contract";
import {
  adminDashboardStatsSchema,
  staffPersonalOverviewSchema,
} from "@repo/schemas/dashboard";

export const dashboardContract = {
  getAdminStats: oc.output(adminDashboardStatsSchema),
  getStaffOverview: oc.output(staffPersonalOverviewSchema),
};
