import { PartnerApprovalStatus, PartnerStatus } from "@repo/shared/enums";
import type {
  DayOfWeek,
  DocumentType,
  EarningsStatus,
  KycStatus,
} from "@repo/shared/enums";
import type { OffsetPaginationInput } from "@repo/schemas/pagination";
import { z } from "zod";

export const franchisePartnerFormSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  email: z.email("Enter a valid email address"),
  phone: z
    .string()
    .trim()
    .min(10, "Enter a valid 10-digit phone number")
    .max(15),
  alternatePhone: z.string().trim().max(15).optional(),
  experienceYears: z.number().int().min(0, "Cannot be negative").max(60),
  bio: z.string().trim().max(500).optional(),
  status: z.enum(PartnerStatus.values),
  approvalStatus: z.enum(PartnerApprovalStatus.values),
  onlineStatus: z.boolean(),
});

export type FranchisePartnerFormInput = z.input<
  typeof franchisePartnerFormSchema
>;

export interface FranchisePartner {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  alternatePhone: string | null;
  bio: string | null;
  experienceYears: number;
  status: PartnerStatus;
  approvalStatus: PartnerApprovalStatus;
  kycStatus: KycStatus;
  onlineStatus: boolean;
  averageRating: string;
  totalReviews: number;
  completedJobs: number;
  totalEarned: string;
  pendingPayout: string;
  createdAt: string;
}

export interface FranchisePartnerDocument {
  id: string;
  partnerId: string;
  documentType: DocumentType;
  documentNumber: string;
  frontImage: string;
  backImage: string | null;
  verified: boolean;
  rejectionReason: string | null;
  updatedAt: string;
}

export interface FranchisePartnerAvailabilitySlot {
  dayOfWeek: DayOfWeek;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
}

export interface FranchisePartnerServiceAssignment {
  id: string;
  partnerId: string;
  serviceId: string;
  serviceName: string;
  categoryName: string;
  isActive: boolean;
  assignedAt: string;
}

export interface FranchisePartnerEarningRecord {
  id: string;
  bookingNumber: string;
  serviceName: string;
  grossAmount: string;
  commissionAmount: string;
  netEarning: string;
  status: EarningsStatus;
  /** Inside the hold period: not withdrawable yet. */
  held: boolean;
  createdAt: string;
}

export interface FranchisePartnerDetails {
  partner: FranchisePartner;
  documents: FranchisePartnerDocument[];
  availability: FranchisePartnerAvailabilitySlot[];
  assignedServices: FranchisePartnerServiceAssignment[];
  earnings: FranchisePartnerEarningRecord[];
}

export interface FranchisePartnerListParams extends OffsetPaginationInput {
  search?: string;
  status?: PartnerStatus | "all";
  approvalStatus?: PartnerApprovalStatus | "all";
  availability?: "all" | "online" | "offline";
}

export const assignServiceToPartnerSchema = z.object({
  partnerId: z.string().min(1, "Select a partner"),
  serviceId: z.string().min(1, "Select a service"),
});
