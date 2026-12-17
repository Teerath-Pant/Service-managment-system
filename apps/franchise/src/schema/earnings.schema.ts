import type { PaymentStatus, PayoutStatus } from "@repo/shared/enums";
import type { OffsetPaginationInput } from "@repo/schemas/pagination";

export interface FranchiseEarningsSummary {
  grossRevenue: string;
  companyCommission: string;
  franchiseEarnings: string;
  partnerPayoutsTotal: string;
  pendingPayoutsTotal: string;
}

export interface FranchiseTransaction {
  id: string;
  bookingNumber: string;
  customerName: string;
  partnerName: string | null;
  grossAmount: string;
  companyCommission: string;
  franchiseEarning: string;
  partnerShare: string;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  createdAt: string;
}

export interface FranchisePartnerPayout {
  id: string;
  partnerId: string;
  partnerName: string;
  partnerPhone: string;
  amount: string;
  referenceId: string | null;
  status: PayoutStatus;
  requestedAt: string;
  processedAt: string | null;
}

export interface FranchiseTransactionListParams extends OffsetPaginationInput {
  search?: string;
  paymentStatus?: PaymentStatus | "all";
}

export interface FranchisePayoutListParams extends OffsetPaginationInput {
  search?: string;
  status?: PayoutStatus | "all";
}
