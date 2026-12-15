import type { BookingStatus } from "@repo/shared/enums";
import { z } from "zod";

export const franchiseDashboardStatsSchema = z.object({
  totalBookings: z.number().int().nonnegative(),
  totalPartners: z.number().int().nonnegative(),
  totalServices: z.number().int().nonnegative(),
  activeBookings: z.number().int().nonnegative(),
  completedBookings: z.number().int().nonnegative(),
  totalRevenue: z.string(),
  companyCommission: z.string(),
  franchiseEarnings: z.string(),
});

export type FranchiseDashboardStats = z.output<
  typeof franchiseDashboardStatsSchema
>;

export const franchiseRevenuePointSchema = z.object({
  period: z.string(),
  grossRevenue: z.number(),
  companyCommission: z.number(),
  franchiseEarnings: z.number(),
  bookingsCount: z.number().int(),
});

export type FranchiseRevenuePoint = z.output<
  typeof franchiseRevenuePointSchema
>;

export interface FranchiseRecentBookingSummary {
  id: string;
  bookingNumber: string;
  customerName: string;
  serviceName: string;
  partnerName: string | null;
  status: BookingStatus;
  totalAmount: string;
  scheduledAt: string;
}

export interface FranchiseDashboardOverview {
  stats: FranchiseDashboardStats;
  revenueSeries: FranchiseRevenuePoint[];
  recentBookings: FranchiseRecentBookingSummary[];
}
