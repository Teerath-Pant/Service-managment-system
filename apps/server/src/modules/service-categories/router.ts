import { o } from "@/rpc";
import { adminProcedure, publicProcedure } from "@/rpc/procedures";

import { deleteCategory } from "./delete";
import { ServiceCategoryService } from "./service";

export const serviceCategoriesRouter = o.services.categories.router({
  create: adminProcedure.services.categories.create.handler(
    async ({ input }) => await ServiceCategoryService.create(input)
  ),

  update: adminProcedure.services.categories.update.handler(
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

  delete: adminProcedure.services.categories.delete.handler(
    async ({ input }) => await deleteCategory(input.id)
  ),
});
