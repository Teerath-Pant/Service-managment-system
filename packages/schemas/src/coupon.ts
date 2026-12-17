import { DiscountType } from "@repo/shared/enums";
import { z } from "zod";

import { nonNegativeDecimalSchema } from "./decimal";

export const createCouponSchema = z.object({
  code: z.string().min(1).toUpperCase(),
  title: z.string().min(1),
  discountType: z.enum(DiscountType.values),
  discountValue: nonNegativeDecimalSchema({ fieldName: "Discount Value" }),
  maxDiscount: nonNegativeDecimalSchema({
    fieldName: "Max Discount",
  }).optional(),
  minimumOrder: nonNegativeDecimalSchema({
    fieldName: "Minimum Order",
  }).optional(),
  usageLimit: z.number().int().min(1).optional(),
  startsAt: z.date(),
  expiresAt: z.date(),
  isActive: z.boolean().default(true),
});

export const validateCouponSchema = z.object({
  code: z.string(),
  orderAmount: nonNegativeDecimalSchema({ fieldName: "Order Amount" }),
});

export const couponOutputSchema = z.object({
  id: z.uuid(),
  franchiseId: z.uuid().nullable().optional(),
  code: z.string(),
  title: z.string(),
  discountType: z.enum(DiscountType.values),
  discountValue: z.string(),
  maxDiscount: z.string().nullable(),
  minimumOrder: z.string(),
  usageLimit: z.number().int().nullable(),
  usedCount: z.number().int(),
  totalDiscountGranted: z.string().optional(),
  startsAt: z.date(),
  expiresAt: z.date(),
  isActive: z.boolean(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const couponValidationOutputSchema = z.object({
  valid: z.boolean(),
  couponId: z.uuid().optional(),
  discountAmount: z.string().optional(),
  message: z.string().optional(),
});

export type CreateCouponInput = z.input<typeof createCouponSchema>;
export type CreateCouponParsed = z.output<typeof createCouponSchema>;
export type ValidateCouponInput = z.input<typeof validateCouponSchema>;
export type ValidateCouponParsed = z.output<typeof validateCouponSchema>;
export type CouponOutput = z.output<typeof couponOutputSchema>;
export type CouponValidationOutput = z.output<
  typeof couponValidationOutputSchema
>;
