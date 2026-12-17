import { o } from "@/rpc";
import { catalogProcedure, publicProcedure } from "@/rpc/procedures";

import { PackageAddonService } from "./service";

const manageServices = catalogProcedure;

export const packageAddonsRouter = o.services.packages.addons.router({
  create: manageServices.services.packages.addons.create.handler(
    async ({ input }) => await PackageAddonService.create(input)
  ),

  update: manageServices.services.packages.addons.update.handler(
    async ({ input }) => await PackageAddonService.update(input)
  ),

  list: publicProcedure.services.packages.addons.list.handler(
    async ({ input }) => await PackageAddonService.list(input)
  ),

  get: publicProcedure.services.packages.addons.get.handler(
    async ({ input }) => await PackageAddonService.get(input)
  ),
});
