import {
  KycStatus,
  PartnerApprovalStatus,
  PartnerStatus,
} from "@repo/shared/enums";
import { z } from "zod";

import { postalCodeSchema } from "./postal-code";
import { createCrudSchemas } from "./utils/factory";

const fields = {
  userId: z.uuid(),
  fullName: z.string().min(1),
  phone: z.string().min(1),
  alternatePhone: z.string().nullable(),
  bio: z.string().nullable(),
  experienceYears: z.number().int().min(0),
  status: z.enum(PartnerStatus.values),
  approvalStatus: z.enum(PartnerApprovalStatus.values),
  averageRating: z.string(),
  totalReviews: z.number().int(),
  completedJobs: z.number().int(),
  commissionPercentage: z.string(),
  // Where the partner works. It only changes through an admin-approved area request.
  postalCode: z.string().nullable(),
  onlineStatus: z.boolean(),
};

export const partnerProfileSchemas = createCrudSchemas(fields, [
  "userId",
  "status",
  "approvalStatus",
  "averageRating",
  "totalReviews",
  "completedJobs",
  "commissionPercentage",
  "postalCode",
  "onlineStatus",
]);

// Public partner sign-up: account + professional details in one step.
export const partnerRegisterSchema = partnerProfileSchemas.createSchema.extend({
  email: z.email(),
  password: z.string().min(8).max(128),
  franchiseId: z.uuid().optional(),
  // The area the partner works in: it decides which franchise the partner joins.
  postalCode: postalCodeSchema,
});

export type PartnerRegisterInput = z.input<typeof partnerRegisterSchema>;

export const partnerProfileListOutputSchema =
  partnerProfileSchemas.outputSchema.extend({
    name: z.string(),
    email: z.email(),
    kycStatus: z.enum(KycStatus.values),
    // The franchise the partner works for.
    franchiseName: z.string().nullable(),
  });

export type CreatePartnerProfileInput = z.input<
  typeof partnerProfileSchemas.createSchema
>;
export type UpdatePartnerProfileInput = z.input<
  typeof partnerProfileSchemas.updateSchema
>;

export type CreatePartnerProfileParsed = z.output<
  typeof partnerProfileSchemas.createSchema
>;
export type UpdatePartnerProfileParsed = z.output<
  typeof partnerProfileSchemas.updateSchema
>;

export type PartnerProfileOutput = z.output<
  typeof partnerProfileSchemas.outputSchema
>;

export type PartnerProfileListOutput = z.output<
  typeof partnerProfileListOutputSchema
>;

export const updatePartnerApprovalStatusSchema = z.object({
  partnerId: z.uuid(),
  approvalStatus: z.enum(PartnerApprovalStatus.values),
});

export const updatePartnerStatusSchema = z.object({
  partnerId: z.uuid(),
  status: z.enum(PartnerStatus.values),
});

// Percent we keep from a job, 0 to 100 with up to two decimals.
const commissionSchema = z
  .string()
  .regex(/^\d{1,3}(\.\d{1,2})?$/, "Enter a number like 10 or 12.5")
  .refine((value) => Number(value) <= 100, "Cannot be more than 100");

export const setCommissionSchema = z.object({
  commissionPercentage: commissionSchema,
});

export const commissionOutputSchema = z.object({
  commissionPercentage: z.string(),
  /** How many partner profiles were updated by a change. */
  updated: z.number().int(),
});

export type UpdatePartnerApprovalStatusInput = z.input<
  typeof updatePartnerApprovalStatusSchema
>;
export type UpdatePartnerStatusInput = z.input<
  typeof updatePartnerStatusSchema
>;

export type UpdatePartnerApprovalStatusParsed = z.output<
  typeof updatePartnerApprovalStatusSchema
>;
export type UpdatePartnerStatusParsed = z.output<
  typeof updatePartnerStatusSchema
>;
