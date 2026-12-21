import { o } from "@/rpc";
import {
  adminProcedure,
  franchiseProcedure,
  protectedProcedure,
  publicProcedure,
  staffProcedure,
} from "@/rpc/procedures";

import { FranchiseService } from "./service";
import { FranchiseStaffService } from "./staff-service";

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

  postalCodeImpact: adminProcedure.franchises.postalCodeImpact.handler(
    async ({ input }) => await FranchiseService.postalCodeImpact(input)
  ),

  sitemap: publicProcedure.franchises.sitemap.handler(
    async () => await FranchiseService.sitemap()
  ),

  servedPostalCodes: protectedProcedure.franchises.servedPostalCodes.handler(
    async ({ input }) => await FranchiseService.servedPostalCodes(input.postalCodes)
  ),

  getMy: franchiseProcedure.franchises.getMy.handler(
    async ({ context }) => await FranchiseService.getMy(context.user.id)
  ),

  updateMy: franchiseProcedure.franchises.updateMy.handler(
    async ({ input, context }) =>
      await FranchiseService.updateMy(context.user.id, input)
  ),

  staff: o.franchises.staff.router({
    list: franchiseProcedure.franchises.staff.list.handler(
      async ({ input, context }) =>
        await FranchiseStaffService.list(context.user.id, input)
    ),

    create: franchiseProcedure.franchises.staff.create.handler(
      async ({ input, context }) =>
        await FranchiseStaffService.create(context.user.id, input)
    ),

    update: franchiseProcedure.franchises.staff.update.handler(
      async ({ input, context }) =>
        await FranchiseStaffService.update(context.user.id, input)
    ),

    delete: franchiseProcedure.franchises.staff.delete.handler(
      async ({ input, context }) =>
        await FranchiseStaffService.delete(context.user.id, input.id)
    ),
  }),

  staffMe: staffProcedure.franchises.staffMe.handler(
    async ({ context }) => await FranchiseStaffService.getStaffMe(context.user.id)
  ),
});
