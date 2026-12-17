import { FranchiseStatus, StaffPermission } from "@repo/shared/enums";
import { z } from "zod";

import { offsetPaginationInputSchema } from "./pagination";

const permissionSchema = z.enum(StaffPermission.values);

export const createFranchiseStaffSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  phone: z
    .string()
    .trim()
    .min(10, "Enter a valid phone number")
    .max(20),
  email: z.email("Enter a valid login email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
  designation: z.string().trim().max(80).nullable().optional(),
  permissions: z
    .array(permissionSchema)
    .min(1, "Select at least one permission"),
  isActive: z.boolean().default(true),
});

export const updateFranchiseStaffSchema = z.object({
  id: z.uuid(),
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().min(10).max(20).optional(),
  designation: z.string().trim().max(80).nullable().optional(),
  permissions: z
    .array(permissionSchema)
    .min(1, "Select at least one permission")
    .optional(),
  isActive: z.boolean().optional(),
});

export const listFranchiseStaffSchema = offsetPaginationInputSchema.extend({
  search: z.string().trim().optional(),
  isActive: z.boolean().optional(),
});

export const franchiseStaffOutputSchema = z.object({
  id: z.uuid(),
  userId: z.uuid(),
  franchiseId: z.uuid(),
  fullName: z.string(),
  email: z.email(),
  phone: z.string(),
  designation: z.string().nullable(),
  permissions: z.array(permissionSchema),
  isActive: z.boolean(),
  lastActiveAt: z.date().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const staffContextOutputSchema = z.object({
  memberId: z.uuid(),
  userId: z.uuid(),
  franchiseId: z.uuid(),
  franchiseName: z.string(),
  franchiseCity: z.string(),
  franchiseState: z.string(),
  franchiseStatus: z.enum(FranchiseStatus.values),
  fullName: z.string(),
  email: z.email(),
  phone: z.string(),
  designation: z.string().nullable(),
  permissions: z.array(permissionSchema),
  isActive: z.boolean(),
});

export type CreateFranchiseStaffInput = z.input<
  typeof createFranchiseStaffSchema
>;
export type CreateFranchiseStaffParsed = z.output<
  typeof createFranchiseStaffSchema
>;
export type UpdateFranchiseStaffInput = z.input<
  typeof updateFranchiseStaffSchema
>;
export type UpdateFranchiseStaffParsed = z.output<
  typeof updateFranchiseStaffSchema
>;
export type ListFranchiseStaffInput = z.input<typeof listFranchiseStaffSchema>;
export type ListFranchiseStaffParsed = z.output<
  typeof listFranchiseStaffSchema
>;
export type FranchiseStaffOutput = z.output<typeof franchiseStaffOutputSchema>;
export type StaffContextOutput = z.output<typeof staffContextOutputSchema>;
