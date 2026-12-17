import { o } from "@/rpc";
import { protectedProcedure } from "@/rpc/procedures";

import { PaymentService } from "./service";

export const paymentsRouter = o.payments.router({
  pay: protectedProcedure.payments.pay.handler(
    async ({ input, context }) =>
      await PaymentService.pay(input.bookingId, context.user.id)
  ),
  forBooking: protectedProcedure.payments.forBooking.handler(
    async ({ input, context }) =>
      await PaymentService.forBooking(input.bookingId, context.user.id)
  ),
});
