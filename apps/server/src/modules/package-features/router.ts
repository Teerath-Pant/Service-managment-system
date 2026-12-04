import { o } from "@/rpc";
import { adminProcedure, publicProcedure } from "@/rpc/procedures";

import { PackageFeatureService } from "./service";

export const packageFeaturesRouter = o.services.packages.features.router({
  create: adminProcedure.services.packages.features.create.handler(
    async ({ input }) => await PackageFeatureService.create(input)
  ),

  update: adminProcedure.services.packages.features.update.handler(
    async ({ input }) => await PackageFeatureService.update(input)
  ),

  list: publicProcedure.services.packages.features.list.handler(
    async ({ input }) => await PackageFeatureService.list(input)
  ),

  get: publicProcedure.services.packages.features.get.handler(
    async ({ input }) => await PackageFeatureService.get(input)
  ),
});
