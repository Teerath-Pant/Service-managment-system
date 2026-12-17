import type { BookingStatus } from "@repo/shared/enums";
import type { OffsetPaginationInput } from "@repo/schemas/pagination";

export interface FranchiseCustomer {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  city: string | null;
  addressLine: string | null;
  totalBookings: number;
  totalSpent: string;
  lastBookingAt: string | null;
  joinedAt: string;
}

export interface FranchiseCustomerBookingHistoryItem {
  id: string;
  bookingNumber: string;
  serviceName: string;
  partnerName: string | null;
  status: BookingStatus;
  totalAmount: string;
  scheduledAt: string;
}

export interface FranchiseCustomerDetails {
  customer: FranchiseCustomer;
  bookings: FranchiseCustomerBookingHistoryItem[];
}

export interface FranchiseCustomerListParams extends OffsetPaginationInput {
  search?: string;
}
