import { oc } from "@orpc/contract";
import {
  bookingReportRowSchema,
  commissionReportRowSchema,
  franchiseOverviewOutputSchema,
  partnerReportRowSchema,
  reportRangeInputSchema,
  revenueReportRowSchema,
  serviceReportRowSchema,
} from "@repo/schemas/franchise-reports";
import { z } from "zod";

export const franchiseReportsContract = {
  overview: oc.output(franchiseOverviewOutputSchema),
  bookings: oc.input(reportRangeInputSchema).output(z.array(bookingReportRowSchema)),
  revenue: oc.input(reportRangeInputSchema).output(z.array(revenueReportRowSchema)),
  partners: oc.input(reportRangeInputSchema).output(z.array(partnerReportRowSchema)),
  services: oc.input(reportRangeInputSchema).output(z.array(serviceReportRowSchema)),
  commission: oc.input(reportRangeInputSchema).output(z.array(commissionReportRowSchema)),
};
