import { o } from "@/rpc";
import { catalogProcedure, publicProcedure } from "@/rpc/procedures";
import { viewerOf, writeScopeOf } from "@/lib/catalog-scope";

import { packageAddonsRouter } from "../package-addons/router";
import { packageFeaturesRouter } from "../package-features/router";
import { ServicePackageService } from "./service";

const manageServices = catalogProcedure;

export const servicePackagesRouter = o.services.packages.router({
  create: manageServices.services.packages.create.handler(
    async ({ input, context }) =>
      await ServicePackageService.create(input, await writeScopeOf(context.user))
  ),

  update: manageServices.services.packages.update.handler(
    async ({ input, context }) =>
      await ServicePackageService.update(input, await writeScopeOf(context.user))
  ),

  list: publicProcedure.services.packages.list.handler(
    async ({ input, context }) =>
      await ServicePackageService.list(
        input,
        await viewerOf(context.session?.user, input.postalCode)
      )
  ),

  get: publicProcedure.services.packages.get.handler(
    async ({ input, context }) =>
      await ServicePackageService.get(
        input,
        await viewerOf(context.session?.user)
      )
  ),

  features: packageFeaturesRouter,
  addons: packageAddonsRouter,
});
