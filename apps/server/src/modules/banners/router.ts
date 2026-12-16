import { StaffPermission } from "@repo/shared/enums";
import { o } from "@/rpc";
import { operatorProcedure, publicProcedure } from "@/rpc/procedures";

import { BannerService } from "./service";

const manageBanners = operatorProcedure(StaffPermission.manage_banners);

export const bannersRouter = o.banners.router({
  create: manageBanners.banners.create.handler(
    async ({ input }) => await BannerService.create(input)
  ),

  update: manageBanners.banners.update.handler(
    async ({ input }) => await BannerService.update(input)
  ),

  delete: manageBanners.banners.delete.handler(
    async ({ input }) => await BannerService.delete(input.id)
  ),

  list: manageBanners.banners.list.handler(
    async () => await BannerService.list()
  ),

  forSubCategory: publicProcedure.banners.forSubCategory.handler(
    async ({ input }) => await BannerService.forSubCategory(input.subCategoryId)
  ),
});
