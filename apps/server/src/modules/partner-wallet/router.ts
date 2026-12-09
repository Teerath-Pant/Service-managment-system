import { NotificationService } from "@/modules/notifications/service";
import { o } from "@/rpc";
import { adminProcedure, partnerProcedure } from "@/rpc/procedures";
import { NotificationType } from "@repo/shared/enums";

import { PartnerWalletService } from "./service";

export const partnerWalletRouter = o.partnerWallet.router({
  summary: partnerProcedure.partnerWallet.summary.handler(
    async ({ context }) => await PartnerWalletService.summary(context.user.id)
  ),

  earnings: partnerProcedure.partnerWallet.earnings.handler(
    async ({ input, context }) =>
      await PartnerWalletService.earnings(input, context.user.id)
  ),

  payouts: partnerProcedure.partnerWallet.payouts.handler(
    async ({ input, context }) =>
      await PartnerWalletService.payouts(input, context.user.id)
  ),

  withdraw: partnerProcedure.partnerWallet.withdraw.handler(
    async ({ input, context }) => {
      const { payout, partnerName } = await PartnerWalletService.withdraw(
        input,
        context.user.id
      );
      void NotificationService.notifyAdmins({
        title: "New withdrawal request",
        message: `${partnerName} asked to withdraw ₹${payout.amount}.`,
        type: NotificationType.payment,
      });
      return payout;
    }
  ),
});

export const payoutsRouter = o.payouts.router({
  list: adminProcedure.payouts.list.handler(
    async ({ input }) => await PartnerWalletService.listForAdmin(input)
  ),

  markPaid: adminProcedure.payouts.markPaid.handler(async ({ input }) => {
    const { payout, partnerUserId } = await PartnerWalletService.settle(
      input.id,
      { status: "paid", referenceId: input.referenceId }
    );
    if (partnerUserId !== null) {
      void NotificationService.notify({
        userId: partnerUserId,
        title: "Withdrawal paid",
        message: `₹${payout.amount} was sent to your bank account. Reference: ${input.referenceId}.`,
        type: NotificationType.payment,
        email: true,
      });
    }
    return payout;
  }),

  markFailed: adminProcedure.payouts.markFailed.handler(async ({ input }) => {
    const { payout, partnerUserId } = await PartnerWalletService.settle(
      input.id,
      { status: "failed" }
    );
    if (partnerUserId !== null) {
      void NotificationService.notify({
        userId: partnerUserId,
        title: "Withdrawal not completed",
        message: `Your withdrawal of ₹${payout.amount} could not be paid: ${input.reason}. The amount is back in your earnings.`,
        type: NotificationType.payment,
        email: true,
      });
    }
    return payout;
  }),
});
