import { assertPackageEditableFor, packageIdOf } from "@/lib/catalog-scope";
import { o } from "@/rpc";
import { catalogProcedure, publicProcedure } from "@/rpc/procedures";
import { packageFeatures } from "@repo/db/schema";

import { PackageFeatureService } from "./service";

const manageServices = catalogProcedure;

export const packageFeaturesRouter = o.services.packages.features.router({
  create: manageServices.services.packages.features.create.handler(
    async ({ input, context }) => {
      await assertPackageEditableFor(context.user, input.packageId);
      return await PackageFeatureService.create(input);
    }
  ),

  update: manageServices.services.packages.features.update.handler(
    async ({ input, context }) => {
      await assertPackageEditableFor(
        context.user,
        await packageIdOf(packageFeatures, input.id)
      );
      return await PackageFeatureService.update(input);
    }
  ),

  delete: manageServices.services.packages.features.delete.handler(
    async ({ input, context }) => {
      await assertPackageEditableFor(
        context.user,
        await packageIdOf(packageFeatures, input.id)
      );
      return await PackageFeatureService.delete(input.id);
    }
  ),

  list: publicProcedure.services.packages.features.list.handler(
    async ({ input }) => await PackageFeatureService.list(input)
  ),

  get: publicProcedure.services.packages.features.get.handler(
    async ({ input }) => await PackageFeatureService.get(input)
  ),
});
