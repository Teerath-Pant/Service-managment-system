import { o } from "@/rpc";
import { adminProcedure, franchiseProcedure } from "@/rpc/procedures";

import { FranchiseService } from "./service";

export const franchisesRouter = o.franchises.router({
  list: adminProcedure.franchises.list.handler(
    async ({ input }) => await FranchiseService.list(input)
  ),

  get: adminProcedure.franchises.get.handler(
    async ({ input }) => await FranchiseService.get(input.id)
  ),

  create: adminProcedure.franchises.create.handler(
    async ({ input, context }) =>
      await FranchiseService.create(input, context.user.id)
  ),

  update: adminProcedure.franchises.update.handler(
    async ({ input }) => await FranchiseService.update(input)
  ),

  delete: adminProcedure.franchises.delete.handler(
    async ({ input }) => await FranchiseService.delete(input.id)
  ),

  getMy: franchiseProcedure.franchises.getMy.handler(
    async ({ context }) => await FranchiseService.getMy(context.user.id)
  ),

  updateMy: franchiseProcedure.franchises.updateMy.handler(
    async ({ input, context }) =>
      await FranchiseService.updateMy(context.user.id, input)
  ),
});
