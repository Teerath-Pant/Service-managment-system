import { assertPackageEditableFor, packageIdOf } from "@/lib/catalog-scope";
import { o } from "@/rpc";
import { catalogProcedure, publicProcedure } from "@/rpc/procedures";
import { packageAddons } from "@repo/db/schema";

import { PackageAddonService } from "./service";

const manageServices = catalogProcedure;

export const packageAddonsRouter = o.services.packages.addons.router({
  create: manageServices.services.packages.addons.create.handler(
    async ({ input, context }) => {
      await assertPackageEditableFor(context.user, input.packageId);
      return await PackageAddonService.create(input);
    }
  ),

  update: manageServices.services.packages.addons.update.handler(
    async ({ input, context }) => {
      await assertPackageEditableFor(
        context.user,
        await packageIdOf(packageAddons, input.id)
      );
      return await PackageAddonService.update(input);
    }
  ),

  delete: manageServices.services.packages.addons.delete.handler(
    async ({ input, context }) => {
      await assertPackageEditableFor(
        context.user,
        await packageIdOf(packageAddons, input.id)
      );
      return await PackageAddonService.delete(input.id);
    }
  ),

  list: publicProcedure.services.packages.addons.list.handler(
    async ({ input }) => await PackageAddonService.list(input)
  ),

  get: publicProcedure.services.packages.addons.get.handler(
    async ({ input }) => await PackageAddonService.get(input)
  ),
});
