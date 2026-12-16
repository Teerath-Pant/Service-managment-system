import { StaffPermission } from "@repo/shared/enums";
import { o } from "@/rpc";
import { operatorProcedure, protectedProcedure } from "@/rpc/procedures";

import { CouponService } from "./service";

const manageCoupons = operatorProcedure(StaffPermission.manage_coupons);

export const couponsRouter = o.coupons.router({
  validate: protectedProcedure.coupons.validate.handler(
    async ({ input }) => await CouponService.validate(input)
  ),

  create: manageCoupons.coupons.create.handler(
    async ({ input }) => await CouponService.create(input)
  ),

  deactivate: manageCoupons.coupons.deactivate.handler(
    async ({ input }) => await CouponService.deactivate(input)
  ),

  list: manageCoupons.coupons.list.handler(
    async ({ input }) => await CouponService.list(input)
  ),
});
