import {
  DayOfWeek,
  DocumentType,
  EarningsStatus,
  KycStatus,
  PartnerApprovalStatus,
  PartnerStatus,
} from "@repo/shared/enums";
import { z } from "zod";

import { offsetPaginationInputSchema } from "./pagination";

export const franchisePartnerListInputSchema = offsetPaginationInputSchema.extend({
  /** Name, phone or email. */
  search: z.string().trim().max(100).optional(),
  status: z.enum(PartnerStatus.values).optional(),
  approvalStatus: z.enum(PartnerApprovalStatus.values).optional(),
  online: z.boolean().optional(),
});

export const franchisePartnerOutputSchema = z.object({
  id: z.uuid(),
  fullName: z.string(),
  email: z.string(),
  phone: z.string(),
  alternatePhone: z.string().nullable(),
  bio: z.string().nullable(),
  experienceYears: z.number().int(),
  status: z.enum(PartnerStatus.values),
  approvalStatus: z.enum(PartnerApprovalStatus.values),
  kycStatus: z.enum(KycStatus.values),
  onlineStatus: z.boolean(),
  averageRating: z.string(),
  totalReviews: z.number().int(),
  completedJobs: z.number().int(),
  /** Partner share of all non-refunded jobs. */
  totalEarned: z.string(),
  /** Withdrawals asked for and not yet paid. */
  pendingPayout: z.string(),
  createdAt: z.date(),
});

export const franchisePartnerDetailsOutputSchema = z.object({
  partner: franchisePartnerOutputSchema,
  documents: z.array(
    z.object({
      id: z.uuid(),
      partnerId: z.uuid(),
      documentType: z.enum(DocumentType.values),
      documentNumber: z.string(),
      frontImage: z.string(),
      backImage: z.string().nullable(),
      verified: z.boolean(),
      rejectionReason: z.string().nullable(),
      updatedAt: z.date(),
    })
  ),
  availability: z.array(
    z.object({
      dayOfWeek: z.enum(DayOfWeek.values),
      startTime: z.string(),
      endTime: z.string(),
      isAvailable: z.boolean(),
    })
  ),
  assignedServices: z.array(
    z.object({
      id: z.uuid(),
      partnerId: z.uuid(),
      serviceId: z.uuid(),
      serviceName: z.string(),
      categoryName: z.string(),
      isActive: z.boolean(),
      assignedAt: z.date(),
    })
  ),
  earnings: z.array(
    z.object({
      id: z.uuid(),
      bookingNumber: z.string(),
      serviceName: z.string(),
      grossAmount: z.string(),
      /** What the partner did not get: franchise share and our royalty. */
      commissionAmount: z.string(),
      netEarning: z.string(),
      status: z.enum(EarningsStatus.values),
      /** Still held (inside the hold period) or ready to withdraw. */
      held: z.boolean(),
      createdAt: z.date(),
    })
  ),
});

export const franchisePartnerUpdateInputSchema = z.object({
  id: z.uuid(),
  fullName: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().min(10).max(15).optional(),
  alternatePhone: z.string().trim().max(15).nullable().optional(),
  bio: z.string().trim().max(500).nullable().optional(),
  experienceYears: z.number().int().min(0).max(60).optional(),
});

export type FranchisePartnerOutput = z.infer<typeof franchisePartnerOutputSchema>;
export type FranchisePartnerDetailsOutput = z.infer<typeof franchisePartnerDetailsOutputSchema>;
