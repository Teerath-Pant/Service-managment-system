import { o } from "@/rpc";
import { partnerProcedure } from "@/rpc/procedures";

import { PartnerServicesService } from "./service";

export const partnerServicesRouter = o.partners.services.router({
  add: partnerProcedure.partners.services.add.handler(
    async ({ input, context }) =>
      await PartnerServicesService.add(input, context.user.id)
  ),

  remove: partnerProcedure.partners.services.remove.handler(
    async ({ input, context }) =>
      await PartnerServicesService.remove(input.id, context.user.id)
  ),

  list: partnerProcedure.partners.services.list.handler(
    async ({ input, context }) =>
      await PartnerServicesService.list(input, context.user.id)
  ),

  toggleActive: partnerProcedure.partners.services.toggleActive.handler(
    async ({ input, context }) =>
      await PartnerServicesService.toggleActive(
        input.id,
        input.isActive,
        context.user.id
      )
  ),
});
