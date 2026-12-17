import { rpc } from "@shared/lib/rpc";
import type { ReportDateRangeParams } from "@/schema/reports.schema";

export const franchiseReportKeys = {
  all: ["franchise", "reports"] as const,
};

// Server-side aggregates for the franchise: daily rows for a short range, monthly otherwise.
export const franchiseReportQueries = {
  bookings: (params: ReportDateRangeParams) =>
    rpc.franchiseReports.bookings.queryOptions({ input: params }),
  revenue: (params: ReportDateRangeParams) =>
    rpc.franchiseReports.revenue.queryOptions({ input: params }),
  partners: (params: ReportDateRangeParams) =>
    rpc.franchiseReports.partners.queryOptions({ input: params }),
  services: (params: ReportDateRangeParams) =>
    rpc.franchiseReports.services.queryOptions({ input: params }),
  commission: (params: ReportDateRangeParams) =>
    rpc.franchiseReports.commission.queryOptions({ input: params }),
};
