import { StaffPermission } from "@repo/shared/enums";
import { o } from "@/rpc";
import { operatorProcedure, publicProcedure } from "@/rpc/procedures";

import { deleteSubCategory } from "@/modules/service-categories/delete";
import { ServiceSubCategoryService } from "./service";

const manageServices = operatorProcedure(StaffPermission.manage_services);

export const serviceSubCategoriesRouter = o.services.subCategories.router({
  create: manageServices.services.subCategories.create.handler(
    async ({ input }) => await ServiceSubCategoryService.create(input)
  ),

  update: manageServices.services.subCategories.update.handler(
    async ({ input }) => await ServiceSubCategoryService.update(input)
  ),

  list: publicProcedure.services.subCategories.list.handler(
    async ({ input }) => await ServiceSubCategoryService.list(input)
  ),

  get: publicProcedure.services.subCategories.get.handler(
    async ({ input }) => await ServiceSubCategoryService.get(input)
  ),

  delete: manageServices.services.subCategories.delete.handler(
    async ({ input }) => await deleteSubCategory(input.id)
  ),
});
