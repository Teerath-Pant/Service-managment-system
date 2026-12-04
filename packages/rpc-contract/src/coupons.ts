import { oc } from "@orpc/contract";
import {
  couponOutputSchema,
  couponValidationOutputSchema,
  createCouponSchema,
  validateCouponSchema,
} from "@repo/schemas/coupon";
import { idInputSchema } from "@repo/schemas/global";
import {
  offsetPaginationInputSchema,
  offsetPaginationOutputSchema,
} from "@repo/schemas/pagination";

export const couponsContract = {
  validate: oc.input(validateCouponSchema).output(couponValidationOutputSchema),
  create: oc.input(createCouponSchema).output(couponOutputSchema),
  deactivate: oc.input(idInputSchema).output(couponOutputSchema),
  list: oc
    .input(offsetPaginationInputSchema)
    .output(offsetPaginationOutputSchema(couponOutputSchema)),
};
