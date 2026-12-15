import { queryOptions } from "@tanstack/react-query";
import { throwApiNotConnected } from "@/apis/unconnected";
import type {
  FranchiseBookingReportRow,
  FranchiseCommissionReportRow,
  FranchisePartnerPerformanceRow,
  FranchiseRevenueReportRow,
  FranchiseServicePerformanceRow,
  ReportDateRangeParams,
} from "@/schema/reports.schema";

export const franchiseReportKeys = {
  all: ["franchise", "reports"] as const,
  bookings: (params: ReportDateRangeParams) =>
    [...franchiseReportKeys.all, "bookings", params] as const,
  revenue: (params: ReportDateRangeParams) =>
    [...franchiseReportKeys.all, "revenue", params] as const,
  partners: (params: ReportDateRangeParams) =>
    [...franchiseReportKeys.all, "partners", params] as const,
  services: (params: ReportDateRangeParams) =>
    [...franchiseReportKeys.all, "services", params] as const,
  commission: (params: ReportDateRangeParams) =>
    [...franchiseReportKeys.all, "commission", params] as const,
};

export async function fetchBookingReport(
  _params: ReportDateRangeParams,
): Promise<FranchiseBookingReportRow[]> {
  return await Promise.reject(throwApiNotConnected("Booking reports endpoint"));
}

export async function fetchRevenueReport(
  _params: ReportDateRangeParams,
): Promise<FranchiseRevenueReportRow[]> {
  return await Promise.reject(throwApiNotConnected("Revenue reports endpoint"));
}

export async function fetchPartnerPerformanceReport(
  _params: ReportDateRangeParams,
): Promise<FranchisePartnerPerformanceRow[]> {
  return await Promise.reject(
    throwApiNotConnected("Partner performance report endpoint"),
  );
}

export async function fetchServicePerformanceReport(
  _params: ReportDateRangeParams,
): Promise<FranchiseServicePerformanceRow[]> {
  return await Promise.reject(
    throwApiNotConnected("Service performance report endpoint"),
  );
}

export async function fetchCommissionReport(
  _params: ReportDateRangeParams,
): Promise<FranchiseCommissionReportRow[]> {
  return await Promise.reject(
    throwApiNotConnected("Commission report endpoint"),
  );
}

export const franchiseReportQueries = {
  bookings: (params: ReportDateRangeParams) =>
    queryOptions({
      queryKey: franchiseReportKeys.bookings(params),
      queryFn: async () => await fetchBookingReport(params),
      enabled: false,
    }),
  revenue: (params: ReportDateRangeParams) =>
    queryOptions({
      queryKey: franchiseReportKeys.revenue(params),
      queryFn: async () => await fetchRevenueReport(params),
      enabled: false,
    }),
  partners: (params: ReportDateRangeParams) =>
    queryOptions({
      queryKey: franchiseReportKeys.partners(params),
      queryFn: async () => await fetchPartnerPerformanceReport(params),
      enabled: false,
    }),
  services: (params: ReportDateRangeParams) =>
    queryOptions({
      queryKey: franchiseReportKeys.services(params),
      queryFn: async () => await fetchServicePerformanceReport(params),
      enabled: false,
    }),
  commission: (params: ReportDateRangeParams) =>
    queryOptions({
      queryKey: franchiseReportKeys.commission(params),
      queryFn: async () => await fetchCommissionReport(params),
      enabled: false,
    }),
};
