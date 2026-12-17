import { ORPCError } from "@orpc/server";
import { StaffPermission } from "@repo/shared/enums";

import { o } from "@/rpc";
import {
  operatorProcedure,
  resolveOperatorFranchiseId,
} from "@/rpc/procedures";

import { FranchiseCatalogService } from "./service";

const PERMISSION = StaffPermission.manage_franchise_services;
const manage = operatorProcedure(PERMISSION);

const franchiseOf = async (user: {
  id: string;
  role?: string | null;
}): Promise<string> => {
  const franchiseId = await resolveOperatorFranchiseId(
    user.id,
    user.role ?? "",
    [PERMISSION]
  );
  if (franchiseId === undefined) {
    throw new ORPCError("FORBIDDEN", {
      message: "Only a franchise team member can manage franchise services",
    });
  }
  return franchiseId;
};

export const franchiseServicesRouter = o.franchiseServices.router({
  list: manage.franchiseServices.list.handler(
    async ({ input, context }) =>
      await FranchiseCatalogService.list(await franchiseOf(context.user), input)
  ),

  setStatus: manage.franchiseServices.setStatus.handler(
    async ({ input, context }) =>
      await FranchiseCatalogService.setStatus(
        await franchiseOf(context.user),
        input
      )
  ),

  setPrice: manage.franchiseServices.setPrice.handler(
    async ({ input, context }) =>
      await FranchiseCatalogService.setPrice(await franchiseOf(context.user), input)
  ),

  setMany: manage.franchiseServices.setMany.handler(
    async ({ input, context }) =>
      await FranchiseCatalogService.setMany(
        await franchiseOf(context.user),
        input
      )
  ),
});