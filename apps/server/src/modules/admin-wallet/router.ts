import { o } from "@/rpc";
import { adminProcedure } from "@/rpc/procedures";

import { AdminWalletService } from "./service";

export const adminWalletRouter = o.adminWallet.router({
  summary: adminProcedure.adminWallet.summary.handler(
    async () => await AdminWalletService.summary()
  ),

  payments: adminProcedure.adminWallet.payments.handler(
    async ({ input }) => await AdminWalletService.payments(input)
  ),
});
