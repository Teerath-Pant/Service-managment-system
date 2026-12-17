import { BookingStatus } from "@repo/shared/enums";
import type { OffsetPaginationInput } from "@repo/schemas/pagination";
import { z } from "zod";

export type FranchiseBookingTab =
  | "all"
  | "new"
  | "pending"
  | "assigned"
  | "in_progress"
  | "completed"
  | "cancelled";

export const assignBookingPartnerSchema = z.object({
  bookingId: z.string().min(1, "Booking ID is required"),
  partnerId: z.string().min(1, "Select a partner to assign"),
  notes: z.string().trim().max(300).optional(),
});

export const updateBookingStatusFormSchema = z.object({
  bookingId: z.string().min(1, "Booking ID is required"),
  status: z.enum(BookingStatus.values),
  reason: z.string().trim().max(300).optional(),
});

export interface FranchiseBookingItem {
  id: string;
  serviceName: string;
  quantity: number;
  unitPrice: string;
  totalPrice: string;
}

export interface FranchiseBooking {
  id: string;
  bookingNumber: string;
  customerId: string;
  customerName: string;
  customerPhone: string | null;
  customerEmail: string;
  addressLine: string;
  partnerId: string | null;
  partnerName: string | null;
  status: BookingStatus;
  scheduledAt: string;
  subtotal: string;
  discountAmount: string;
  taxAmount: string;
  totalAmount: string;
  franchiseCommission: string;
  companyCommission: string;
  notes: string | null;
  cancelReason: string | null;
  items: FranchiseBookingItem[];
  createdAt: string;
}

export interface FranchiseBookingListParams extends OffsetPaginationInput {
  search?: string;
  tab?: FranchiseBookingTab;
  dateFrom?: string;
  dateTo?: string;
}
