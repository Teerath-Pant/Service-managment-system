import { o } from "@/rpc";
import { adminProcedure, publicProcedure } from "@/rpc/procedures";

import { BannerService } from "./service";

export const bannersRouter = o.banners.router({
  create: adminProcedure.banners.create.handler(
    async ({ input }) => await BannerService.create(input)
  ),

  update: adminProcedure.banners.update.handler(
    async ({ input }) => await BannerService.update(input)
  ),

  delete: adminProcedure.banners.delete.handler(
    async ({ input }) => await BannerService.delete(input.id)
  ),

  list: adminProcedure.banners.list.handler(
    async () => await BannerService.list()
  ),

  forSubCategory: publicProcedure.banners.forSubCategory.handler(
    async ({ input }) => await BannerService.forSubCategory(input.subCategoryId)
  ),
});
