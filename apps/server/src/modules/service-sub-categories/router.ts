import { o } from "@/rpc";
import { adminProcedure, publicProcedure } from "@/rpc/procedures";

import { ServiceSubCategoryService } from "./service";

export const serviceSubCategoriesRouter = o.services.subCategories.router({
  create: adminProcedure.services.subCategories.create.handler(
    async ({ input }) => await ServiceSubCategoryService.create(input)
  ),

  update: adminProcedure.services.subCategories.update.handler(
    async ({ input }) => await ServiceSubCategoryService.update(input)
  ),

  list: publicProcedure.services.subCategories.list.handler(
    async ({ input }) => await ServiceSubCategoryService.list(input)
  ),

  get: publicProcedure.services.subCategories.get.handler(
    async ({ input }) => await ServiceSubCategoryService.get(input)
  ),
});
