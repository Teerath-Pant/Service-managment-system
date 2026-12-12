import { o } from "@/rpc";
import { cached } from "@/lib/cache";
import { adminProcedure } from "@/rpc/procedures";

import { DashboardService } from "./service";

export const dashboardRouter = o.dashboard.router({
  getAdminStats: adminProcedure.dashboard.getAdminStats.handler(
    // Same numbers for every admin, polled every few seconds.
    async () =>
      await cached("dashboard:admin-stats", 10, DashboardService.getAdminStats)
  ),
});
