import { o } from "@/rpc";
import { adminProcedure, protectedProcedure } from "@/rpc/procedures";

import { CouponService } from "./service";

export const couponsRouter = o.coupons.router({
  validate: protectedProcedure.coupons.validate.handler(
    async ({ input }) => await CouponService.validate(input)
  ),

  create: adminProcedure.coupons.create.handler(
    async ({ input }) => await CouponService.create(input)
  ),

  deactivate: adminProcedure.coupons.deactivate.handler(
    async ({ input }) => await CouponService.deactivate(input)
  ),

  list: adminProcedure.coupons.list.handler(
    async ({ input }) => await CouponService.list(input)
  ),
});
