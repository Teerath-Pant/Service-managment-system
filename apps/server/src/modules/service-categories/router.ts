import { StaffPermission } from "@repo/shared/enums";
import { o } from "@/rpc";
import { operatorProcedure, publicProcedure } from "@/rpc/procedures";

import { deleteCategory } from "./delete";
import { ServiceCategoryService } from "./service";

const manageServices = operatorProcedure(StaffPermission.manage_services);

export const serviceCategoriesRouter = o.services.categories.router({
  create: manageServices.services.categories.create.handler(
    async ({ input }) => await ServiceCategoryService.create(input)
  ),

  update: manageServices.services.categories.update.handler(
    async ({ input }) => await ServiceCategoryService.update(input)
  ),

  list: publicProcedure.services.categories.list.handler(
    async ({ input }) => await ServiceCategoryService.list(input)
  ),

  get: publicProcedure.services.categories.get.handler(
    async ({ input }) => await ServiceCategoryService.get(input)
  ),

  homeFeatured: publicProcedure.services.categories.homeFeatured.handler(
    async () => await ServiceCategoryService.homeFeatured()
  ),

  delete: manageServices.services.categories.delete.handler(
    async ({ input }) => await deleteCategory(input.id)
  ),
});
