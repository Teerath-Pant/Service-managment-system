import { FranchiseServiceStatus } from "@repo/shared/enums";
import { z } from "zod";

import { offsetPaginationInputSchema } from "./pagination";

const statusSchema = z.enum(FranchiseServiceStatus.values);

export const listFranchiseServicesSchema = offsetPaginationInputSchema.extend({
  // Nahi diya to active + inactive. Add dialog ke liye "removed" bhejo.
  status: statusSchema.optional(),
  subCategoryId: z.uuid().optional(),
  search: z.string().trim().optional(),
});

export const setFranchiseServiceStatusSchema = z.object({
  packageId: z.uuid(),
  status: statusSchema,
});

export const setManyFranchiseServiceStatusSchema = z.object({
  packageIds: z.array(z.uuid()).min(1).max(200),
  status: statusSchema,
});

export const franchiseServiceOutputSchema = z.object({
  packageId: z.uuid(),
  packageName: z.string(),
  image: z.string().nullable(),
  durationMinutes: z.number().int(),
  basePrice: z.string(),
  discountPrice: z.string().nullable(),
  subCategoryId: z.uuid(),
  subCategoryName: z.string(),
  categoryId: z.uuid(),
  categoryName: z.string(),
  status: statusSchema,
  /** This franchise's own price. Null = the global package price is used. */
  priceOverrideBase: z.string().nullable(),
  priceOverrideDiscount: z.string().nullable(),
  /** The package is this franchise's own (not a global one). */
  isOwn: z.boolean(),
});

const priceString = z
  .string()
  .regex(/^\d{1,9}(\.\d{1,2})?$/, "Enter a valid price");

// basePrice null = back to the global price.
export const setFranchiseServicePriceSchema = z
  .object({
    packageId: z.uuid(),
    basePrice: priceString.nullable(),
    discountPrice: priceString.nullable().default(null),
  })
  .refine(
    (v) => v.basePrice !== null || v.discountPrice === null,
    "Set a base price with the discount price"
  )
  .refine(
    (v) =>
      v.basePrice === null ||
      v.discountPrice === null ||
      Number(v.discountPrice) <= Number(v.basePrice),
    "Discount price cannot be more than the base price"
  );

export const setFranchiseServicePriceOutputSchema = z.object({
  packageId: z.uuid(),
  priceOverrideBase: z.string().nullable(),
  priceOverrideDiscount: z.string().nullable(),
});

export const setFranchiseServiceStatusOutputSchema = z.object({
  packageId: z.uuid(),
  status: statusSchema,
});

export const setManyFranchiseServiceStatusOutputSchema = z.object({
  updated: z.number().int(),
});

export type ListFranchiseServicesParsed = z.output<
  typeof listFranchiseServicesSchema
>;
export type SetFranchiseServiceStatusParsed = z.output<
  typeof setFranchiseServiceStatusSchema
>;
export type SetManyFranchiseServiceStatusParsed = z.output<
  typeof setManyFranchiseServiceStatusSchema
>;
export type SetFranchiseServicePriceParsed = z.output<
  typeof setFranchiseServicePriceSchema
>;
export type FranchiseServiceOutput = z.output<
  typeof franchiseServiceOutputSchema
>;