import { o } from "@/rpc";
import { cached } from "@/lib/cache";
import {
  operatorProcedure,
  resolveOperatorFranchiseId,
} from "@/rpc/procedures";

import { DashboardService } from "./service";

export const dashboardRouter = o.dashboard.router({
  getAdminStats: operatorProcedure().dashboard.getAdminStats.handler(
    async ({ context }) => {
      const franchiseId = await resolveOperatorFranchiseId(
        context.user.id,
        context.user.role,
        []
      );
      return await cached(
        `dashboard:stats:${franchiseId ?? "admin"}`,
        10,
        async () => await DashboardService.getAdminStats(franchiseId)
      );
    }
  ),

  getStaffOverview: operatorProcedure().dashboard.getStaffOverview.handler(
    async ({ context }) => {
      const franchiseId = await resolveOperatorFranchiseId(
        context.user.id,
        context.user.role,
        []
      );
      return await DashboardService.getStaffOverview(
        context.user.id,
        franchiseId
      );
    }
  ),
});
