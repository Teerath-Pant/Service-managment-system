import { o } from "@/rpc";
import { adminProcedure } from "@/rpc/procedures";

import { DashboardService } from "./service";

export const dashboardRouter = o.dashboard.router({
  getAdminStats: adminProcedure.dashboard.getAdminStats.handler(
    async () => await DashboardService.getAdminStats()
  ),
});
