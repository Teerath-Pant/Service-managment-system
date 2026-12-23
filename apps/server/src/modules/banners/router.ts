import { StaffPermission } from "@repo/shared/enums";
import { viewerOf } from "@/lib/catalog-scope";
import { o } from "@/rpc";
import {
  operatorProcedure,
  publicProcedure,
  resolveOperatorFranchiseId,
} from "@/rpc/procedures";

import { BannerService } from "./service";

const PERMISSION = StaffPermission.manage_banners;
const manageBanners = operatorProcedure(PERMISSION);

// Undefined for the admin (global banners); the franchise for owner and staff.
const scopeOf = async (user: { id: string; role?: string | null }) =>
  await resolveOperatorFranchiseId(user.id, user.role ?? "", [PERMISSION]);

export const bannersRouter = o.banners.router({
  create: manageBanners.banners.create.handler(
    async ({ input, context }) =>
      await BannerService.create(input, await scopeOf(context.user))
  ),

  update: manageBanners.banners.update.handler(
    async ({ input, context }) =>
      await BannerService.update(input, await scopeOf(context.user))
  ),

  delete: manageBanners.banners.delete.handler(
    async ({ input, context }) =>
      await BannerService.delete(input.id, await scopeOf(context.user))
  ),

  list: manageBanners.banners.list.handler(
    async ({ context }) =>
      await BannerService.list(await scopeOf(context.user))
  ),

  forSubCategory: publicProcedure.banners.forSubCategory.handler(
    async ({ input, context }) => {
      const viewer = await viewerOf(context.session?.user, input.postalCode);
      return await BannerService.forSubCategory(
        input.subCategoryId,
        viewer.all ? undefined : (viewer.franchiseId ?? undefined)
      );
    }
  ),

  forHome: publicProcedure.banners.forHome.handler(
    async ({ input, context }) => {
      const viewer = await viewerOf(context.session?.user, input.postalCode);
      return await BannerService.forHome(
        viewer.all ? undefined : (viewer.franchiseId ?? undefined)
      );
    }
  ),
});
