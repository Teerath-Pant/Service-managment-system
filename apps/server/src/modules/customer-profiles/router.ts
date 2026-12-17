import { StaffPermission } from "@repo/shared/enums";
import { o } from "@/rpc";
import {
  operatorProcedure,
  protectedProcedure,
  resolveOperatorFranchiseId,
} from "@/rpc/procedures";

import { CustomerProfileService } from "./service";

const manageCustomers = operatorProcedure(StaffPermission.manage_customers);

export const customerProfilesRouter = o.customerProfiles.router({
  update: protectedProcedure.customerProfiles.update.handler(
    async ({ input, context }) =>
      await CustomerProfileService.update(input, context.user.id)
  ),

  getMy: protectedProcedure.customerProfiles.getMy.handler(
    async ({ context }) => await CustomerProfileService.getMy(context.user.id)
  ),

  // Admin / Franchise / Staff
  listAll: manageCustomers.customerProfiles.listAll.handler(
    async ({ input, context }) => {
      const franchiseId = await resolveOperatorFranchiseId(
        context.user.id,
        context.user.role,
        [StaffPermission.manage_customers]
      );
      return await CustomerProfileService.listAll(input, franchiseId);
    }
  ),
});
