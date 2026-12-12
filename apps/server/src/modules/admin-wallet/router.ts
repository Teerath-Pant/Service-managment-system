import { o } from "@/rpc";
import { cached } from "@/lib/cache";
import { adminProcedure } from "@/rpc/procedures";

import { AdminWalletService } from "./service";

export const adminWalletRouter = o.adminWallet.router({
  summary: adminProcedure.adminWallet.summary.handler(
    async () =>
      await cached("admin-wallet:summary", 10, AdminWalletService.summary)
  ),

  payments: adminProcedure.adminWallet.payments.handler(
    async ({ input }) => await AdminWalletService.payments(input)
  ),
});
