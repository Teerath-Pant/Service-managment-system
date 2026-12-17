import { o } from "@/rpc";
import { catalogProcedure, publicProcedure } from "@/rpc/procedures";
import { viewerOf, writeScopeOf } from "@/lib/catalog-scope";

import { deleteCategory } from "./delete";
import { ServiceCategoryService } from "./service";

const manageServices = catalogProcedure;

export const serviceCategoriesRouter = o.services.categories.router({
  create: manageServices.services.categories.create.handler(
    async ({ input, context }) =>
      await ServiceCategoryService.create(input, await writeScopeOf(context.user))
  ),

  update: manageServices.services.categories.update.handler(
    async ({ input, context }) =>
      await ServiceCategoryService.update(input, await writeScopeOf(context.user))
  ),

  list: publicProcedure.services.categories.list.handler(
    async ({ input, context }) =>
      await ServiceCategoryService.list(
        input,
        await viewerOf(context.session?.user, input.postalCode)
      )
  ),

  get: publicProcedure.services.categories.get.handler(
    async ({ input }) => await ServiceCategoryService.get(input)
  ),

  homeFeatured: publicProcedure.services.categories.homeFeatured.handler(
    async ({ input, context }) =>
      await ServiceCategoryService.homeFeatured(
        await viewerOf(context.session?.user, input?.postalCode)
      )
  ),

  delete: manageServices.services.categories.delete.handler(
    async ({ input, context }) =>
      await deleteCategory(input.id, await writeScopeOf(context.user))
  ),
});
