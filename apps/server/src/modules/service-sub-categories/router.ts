import { o } from "@/rpc";
import { catalogProcedure, publicProcedure } from "@/rpc/procedures";
import { viewerOf, writeScopeOf } from "@/lib/catalog-scope";

import { deleteSubCategory } from "@/modules/service-categories/delete";
import { ServiceSubCategoryService } from "./service";

const manageServices = catalogProcedure;

export const serviceSubCategoriesRouter = o.services.subCategories.router({
  create: manageServices.services.subCategories.create.handler(
    async ({ input, context }) =>
      await ServiceSubCategoryService.create(input, await writeScopeOf(context.user))
  ),

  update: manageServices.services.subCategories.update.handler(
    async ({ input, context }) =>
      await ServiceSubCategoryService.update(input, await writeScopeOf(context.user))
  ),

  list: publicProcedure.services.subCategories.list.handler(
    async ({ input, context }) =>
      await ServiceSubCategoryService.list(
        input,
        await viewerOf(context.session?.user, input.postalCode)
      )
  ),

  get: publicProcedure.services.subCategories.get.handler(
    async ({ input }) => await ServiceSubCategoryService.get(input)
  ),

  delete: manageServices.services.subCategories.delete.handler(
    async ({ input, context }) =>
      await deleteSubCategory(input.id, await writeScopeOf(context.user))
  ),
});
