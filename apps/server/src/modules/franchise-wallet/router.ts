import { ORPCError } from "@orpc/server";
import { StaffPermission } from "@repo/shared/enums";

import { o } from "@/rpc";
import {
  adminProcedure,
  franchiseProcedure,
  operatorProcedure,
  resolveOperatorFranchiseId,
} from "@/rpc/procedures";

import { FranchiseWalletService } from "./service";

const franchiseOf = async (user: { id: string; role?: string | null }) => {
  const franchiseId = await resolveOperatorFranchiseId(user.id, user.role ?? "", []);
  if (franchiseId === undefined) {
    throw new ORPCError("FORBIDDEN", {
      message: "Only a franchise team member has a franchise wallet",
    });
  }
  return franchiseId;
};

// Owner always; staff only with the reports permission.
const view = operatorProcedure(StaffPermission.view_reports);

export const franchiseWalletRouter = o.franchiseWallet.router({
  summary: view.franchiseWallet.summary.handler(
    async ({ context }) =>
      await FranchiseWalletService.summary(await franchiseOf(context.user))
  ),
  transactions: view.franchiseWallet.transactions.handler(
    async ({ input, context }) =>
      await FranchiseWalletService.transactions(await franchiseOf(context.user), input)
  ),
  payouts: view.franchiseWallet.payouts.handler(
    async ({ input, context }) =>
      await FranchiseWalletService.payouts(await franchiseOf(context.user), input)
  ),
  // Money actions: the owner only.
  setBank: franchiseProcedure.franchiseWallet.setBank.handler(
    async ({ input, context }) =>
      await FranchiseWalletService.setBank(await franchiseOf(context.user), input)
  ),
  withdraw: franchiseProcedure.franchiseWallet.withdraw.handler(
    async ({ input, context }) =>
      await FranchiseWalletService.withdraw(
        await franchiseOf(context.user),
        input,
        context.user.id
      )
  ),
});

export const franchisePayoutsRouter = o.franchisePayouts.router({
  list: adminProcedure.franchisePayouts.list.handler(
    async ({ input }) => await FranchiseWalletService.listForAdmin(input)
  ),
  markPaid: adminProcedure.franchisePayouts.markPaid.handler(
    async ({ input }) =>
      await FranchiseWalletService.settle(input.id, {
        status: "paid",
        referenceId: input.referenceId,
      })
  ),
  markFailed: adminProcedure.franchisePayouts.markFailed.handler(
    async ({ input }) =>
      await FranchiseWalletService.settle(input.id, { status: "failed" })
  ),
});
