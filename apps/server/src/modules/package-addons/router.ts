import { o } from "@/rpc";
import { adminProcedure, publicProcedure } from "@/rpc/procedures";

import { PackageAddonService } from "./service";

export const packageAddonsRouter = o.services.packages.addons.router({
  create: adminProcedure.services.packages.addons.create.handler(
    async ({ input }) => await PackageAddonService.create(input)
  ),

  update: adminProcedure.services.packages.addons.update.handler(
    async ({ input }) => await PackageAddonService.update(input)
  ),

  list: publicProcedure.services.packages.addons.list.handler(
    async ({ input }) => await PackageAddonService.list(input)
  ),

  get: publicProcedure.services.packages.addons.get.handler(
    async ({ input }) => await PackageAddonService.get(input)
  ),
});
