export type FranchiseReportCategory =
  | "bookings"
  | "revenue"
  | "partners"
  | "services"
  | "commission";

export interface ReportDateRangeParams {
  dateFrom?: string;
  dateTo?: string;
}

export interface FranchiseBookingReportRow {
  period: string;
  totalBookings: number;
  completed: number;
  cancelled: number;
  completionRate: string;
}

export interface FranchiseRevenueReportRow {
  period: string;
  grossRevenue: string;
  discounts: string;
  taxes: string;
  netRevenue: string;
}

export interface FranchisePartnerPerformanceRow {
  partnerId: string;
  partnerName: string;
  completedJobs: number;
  cancelledJobs: number;
  averageRating: string;
  revenueGenerated: string;
}

export interface FranchiseServicePerformanceRow {
  serviceId: string;
  serviceName: string;
  categoryName: string;
  bookingsCount: number;
  grossRevenue: string;
}

export interface FranchiseCommissionReportRow {
  period: string;
  grossRevenue: string;
  companyCommission: string;
  franchiseEarnings: string;
  partnerEarnings: string;
}
