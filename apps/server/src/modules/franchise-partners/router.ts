import { ORPCError } from "@orpc/server";
import { StaffPermission } from "@repo/shared/enums";

import { o } from "@/rpc";
import { operatorProcedure, resolveOperatorFranchiseId } from "@/rpc/procedures";

import { FranchisePartnerService } from "./service";

const PERMS = [StaffPermission.manage_partners, StaffPermission.verify_partners];
const ops = operatorProcedure(...PERMS);

const franchiseOf = async (user: { id: string; role?: string | null }) => {
  const franchiseId = await resolveOperatorFranchiseId(user.id, user.role ?? "", PERMS);
  if (franchiseId === undefined) {
    throw new ORPCError("FORBIDDEN", { message: "Only a franchise team member can manage its partners" });
  }
  return franchiseId;
};

export const franchisePartnersRouter = o.franchisePartners.router({
  list: ops.franchisePartners.list.handler(
    async ({ input, context }) => await FranchisePartnerService.list(await franchiseOf(context.user), input)
  ),
  details: ops.franchisePartners.details.handler(
    async ({ input, context }) => await FranchisePartnerService.details(await franchiseOf(context.user), input.id)
  ),
  update: ops.franchisePartners.update.handler(
    async ({ input, context }) => await FranchisePartnerService.update(await franchiseOf(context.user), input)
  ),
  setOnline: ops.franchisePartners.setOnline.handler(
    async ({ input, context }) =>
      await FranchisePartnerService.setOnline(await franchiseOf(context.user), input.partnerId, input.online)
  ),
  assignService: ops.franchisePartners.assignService.handler(
    async ({ input, context }) =>
      await FranchisePartnerService.assignService(await franchiseOf(context.user), input.partnerId, input.packageId)
  ),
});
