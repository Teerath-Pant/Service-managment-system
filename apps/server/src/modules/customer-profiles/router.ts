import { o } from "@/rpc";
import { adminProcedure, protectedProcedure } from "@/rpc/procedures";

import { CustomerProfileService } from "./service";

export const customerProfilesRouter = o.customerProfiles.router({
  update: protectedProcedure.customerProfiles.update.handler(
    async ({ input, context }) =>
      await CustomerProfileService.update(input, context.user.id)
  ),

  getMy: protectedProcedure.customerProfiles.getMy.handler(
    async ({ context }) => await CustomerProfileService.getMy(context.user.id)
  ),

  // Admin
  listAll: adminProcedure.customerProfiles.listAll.handler(
    async ({ input }) => await CustomerProfileService.listAll(input)
  ),
});
