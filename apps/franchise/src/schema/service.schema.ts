import type { OffsetPaginationInput } from "@repo/schemas/pagination";
import { nonNegativeDecimalSchema } from "@repo/schemas/decimal";
import { z } from "zod";

export const franchiseServiceFormSchema = z.object({
  name: z.string().trim().min(2, "Service name is required").max(120),
  categoryId: z.string().min(1, "Select a category"),
  basePrice: nonNegativeDecimalSchema({ fieldName: "Base Price" }),
  discountPrice: z
    .union([
      z.literal(""),
      nonNegativeDecimalSchema({ fieldName: "Discount Price" }),
    ])
    .optional(),
  durationMinutes: z
    .number()
    .int()
    .min(5, "Minimum duration is 5 minutes")
    .max(1440),
  description: z.string().trim().max(1000).optional(),
  image: z.string().nullable().optional(),
  isActive: z.boolean(),
});

export type FranchiseServiceFormInput = z.input<
  typeof franchiseServiceFormSchema
>;

export interface FranchiseServiceCategory {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
}

export interface FranchisePlatformService {
  id: string;
  name: string;
  categoryId: string;
  categoryName: string;
  description: string | null;
  image: string | null;
  suggestedPrice: string;
  durationMinutes: number;
  selectedByFranchise: boolean;
}

export interface FranchiseServiceListing {
  id: string;
  platformServiceId: string | null;
  name: string;
  categoryId: string;
  categoryName: string;
  description: string | null;
  image: string | null;
  basePrice: string;
  discountPrice: string | null;
  durationMinutes: number;
  isActive: boolean;
  updatedAt: string;
}

export interface FranchiseServiceListParams extends OffsetPaginationInput {
  search?: string;
  categoryId?: string;
  status?: "all" | "active" | "disabled";
}
