import { o } from "@/rpc";
import { protectedProcedure } from "@/rpc/procedures";

import { AddressService } from "./service";

export const addressesRouter = o.addresses.router({
  create: protectedProcedure.addresses.create.handler(
    async ({ input, context }) =>
      await AddressService.create(input, context.user.id)
  ),

  update: protectedProcedure.addresses.update.handler(
    async ({ input, context }) =>
      await AddressService.update(input, context.user.id)
  ),

  list: protectedProcedure.addresses.list.handler(
    async ({ input, context }) =>
      await AddressService.list(input, context.user.id)
  ),

  delete: protectedProcedure.addresses.delete.handler(
    async ({ input, context }) =>
      await AddressService.remove(input, context.user.id)
  ),

  get: protectedProcedure.addresses.get.handler(
    async ({ input, context }) =>
      await AddressService.get(input, context.user.id)
  ),
});
