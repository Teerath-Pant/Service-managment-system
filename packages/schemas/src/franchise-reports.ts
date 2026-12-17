import { BookingStatus } from "@repo/shared/enums";
import { z } from "zod";

/** Both dates are YYYY-MM-DD and inclusive. */
export const reportRangeInputSchema = z.object({
  dateFrom: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dateTo: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

export const franchiseOverviewOutputSchema = z.object({
  stats: z.object({
    totalBookings: z.number().int(),
    totalPartners: z.number().int(),
    totalServices: z.number().int(),
    activeBookings: z.number().int(),
    completedBookings: z.number().int(),
    /** Gross of completed, non-refunded jobs. */
    totalRevenue: z.string(),
    /** Our royalty. */
    companyCommission: z.string(),
    /** Franchise net, after the partner share and our royalty. */
    franchiseEarnings: z.string(),
  }),
  /** Last 30 days, one point per day that had jobs. */
  revenueSeries: z.array(
    z.object({
      period: z.string(),
      grossRevenue: z.number(),
      companyCommission: z.number(),
      franchiseEarnings: z.number(),
      bookingsCount: z.number().int(),
    })
  ),
  recentBookings: z.array(
    z.object({
      id: z.uuid(),
      bookingNumber: z.string(),
      customerName: z.string(),
      serviceName: z.string(),
      partnerName: z.string().nullable(),
      status: z.enum(BookingStatus.values),
      totalAmount: z.string(),
      scheduledAt: z.date(),
    })
  ),
});

export const bookingReportRowSchema = z.object({
  period: z.string(),
  totalBookings: z.number().int(),
  completed: z.number().int(),
  cancelled: z.number().int(),
  completionRate: z.string(),
});

export const revenueReportRowSchema = z.object({
  period: z.string(),
  grossRevenue: z.string(),
  discounts: z.string(),
  taxes: z.string(),
  netRevenue: z.string(),
});

export const partnerReportRowSchema = z.object({
  partnerId: z.uuid(),
  partnerName: z.string(),
  completedJobs: z.number().int(),
  cancelledJobs: z.number().int(),
  averageRating: z.string(),
  revenueGenerated: z.string(),
});

export const serviceReportRowSchema = z.object({
  serviceId: z.uuid(),
  serviceName: z.string(),
  categoryName: z.string(),
  bookingsCount: z.number().int(),
  grossRevenue: z.string(),
});

export const commissionReportRowSchema = z.object({
  period: z.string(),
  grossRevenue: z.string(),
  companyCommission: z.string(),
  franchiseEarnings: z.string(),
  partnerEarnings: z.string(),
});

export type FranchiseOverviewOutput = z.infer<typeof franchiseOverviewOutputSchema>;
export type ReportRangeInput = z.infer<typeof reportRangeInputSchema>;
