import { PartnerApprovalStatus, PartnerStatus } from "@repo/shared/enums";
import z from "zod";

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
  "onlineStatus",
]);

export const partnerProfileListOutputSchema =
  partnerProfileSchemas.outputSchema.extend({
    name: z.string(),
    email: z.email(),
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
