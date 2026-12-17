import { ORPCError } from "@orpc/server";
import { StaffPermission } from "@repo/shared/enums";

import { o } from "@/rpc";
import { operatorProcedure, resolveOperatorFranchiseId } from "@/rpc/procedures";

import { FranchiseReportService } from "./service";

const franchiseOf = async (user: { id: string; role?: string | null }) => {
  const franchiseId = await resolveOperatorFranchiseId(user.id, user.role ?? "", []);
  if (franchiseId === undefined) {
    throw new ORPCError("FORBIDDEN", { message: "Only a franchise team member has franchise reports" });
  }
  return franchiseId;
};

// The dashboard is for the whole team; detailed reports need view_reports (owner always).
const team = operatorProcedure();
const reports = operatorProcedure(StaffPermission.view_reports);

export const franchiseReportsRouter = o.franchiseReports.router({
  overview: team.franchiseReports.overview.handler(
    async ({ context }) => await FranchiseReportService.overview(await franchiseOf(context.user))
  ),
  bookings: reports.franchiseReports.bookings.handler(
    async ({ input, context }) => await FranchiseReportService.bookings(await franchiseOf(context.user), input)
  ),
  revenue: reports.franchiseReports.revenue.handler(
    async ({ input, context }) => await FranchiseReportService.revenue(await franchiseOf(context.user), input)
  ),
  partners: reports.franchiseReports.partners.handler(
    async ({ input, context }) => await FranchiseReportService.partners(await franchiseOf(context.user), input)
  ),
  services: reports.franchiseReports.services.handler(
    async ({ input, context }) => await FranchiseReportService.services(await franchiseOf(context.user), input)
  ),
  commission: reports.franchiseReports.commission.handler(
    async ({ input, context }) => await FranchiseReportService.commission(await franchiseOf(context.user), input)
  ),
});
