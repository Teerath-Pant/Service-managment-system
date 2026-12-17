import { o } from "@/rpc";
import { adminProcedure } from "@/rpc/procedures";

import { BalanceAdjustmentService } from "./service";

export const balanceAdjustmentsRouter = o.balanceAdjustments.router({
  negativeBalances: adminProcedure.balanceAdjustments.negativeBalances.handler(
    async () => await BalanceAdjustmentService.negativeBalances()
  ),
  settle: adminProcedure.balanceAdjustments.settle.handler(
    async ({ input, context }) =>
      await BalanceAdjustmentService.settle(input, context.user.id)
  ),
  history: adminProcedure.balanceAdjustments.history.handler(
    async () => await BalanceAdjustmentService.history()
  ),
});
