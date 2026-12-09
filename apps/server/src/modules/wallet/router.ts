import { o } from "@/rpc";
import { protectedProcedure } from "@/rpc/procedures";

import { WalletService } from "./service";

export const walletRouter = o.wallet.router({
  balance: protectedProcedure.wallet.balance.handler(
    async ({ context }) => await WalletService.balance(context.user.id)
  ),

  history: protectedProcedure.wallet.history.handler(
    async ({ input, context }) =>
      await WalletService.history(input, context.user.id)
  ),
});
