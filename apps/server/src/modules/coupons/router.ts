import { StaffPermission } from "@repo/shared/enums";
import { o } from "@/rpc";
import {
  operatorProcedure,
  protectedProcedure,
  resolveOperatorFranchiseId,
} from "@/rpc/procedures";

import { CouponService } from "./service";

const PERMISSION = StaffPermission.manage_coupons;
const manageCoupons = operatorProcedure(PERMISSION);

// Undefined for the admin (global coupons); the franchise for owner and staff.
const scopeOf = async (user: { id: string; role?: string | null }) =>
  await resolveOperatorFranchiseId(user.id, user.role ?? "", [PERMISSION]);

export const couponsRouter = o.coupons.router({
  validate: protectedProcedure.coupons.validate.handler(
    async ({ input }) => await CouponService.validate(input)
  ),

  create: manageCoupons.coupons.create.handler(
    async ({ input, context }) =>
      await CouponService.create(input, await scopeOf(context.user))
  ),

  deactivate: manageCoupons.coupons.deactivate.handler(
    async ({ input, context }) =>
      await CouponService.deactivate(input, await scopeOf(context.user))
  ),

  list: manageCoupons.coupons.list.handler(
    async ({ input, context }) =>
      await CouponService.list(input, await scopeOf(context.user))
  ),
});
