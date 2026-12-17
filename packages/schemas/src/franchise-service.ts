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
export type FranchiseServiceOutput = z.output<
  typeof franchiseServiceOutputSchema
>;