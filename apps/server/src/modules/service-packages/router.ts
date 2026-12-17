import { StaffPermission } from "@repo/shared/enums";
import { o } from "@/rpc";
import { operatorProcedure, publicProcedure } from "@/rpc/procedures";

import { packageAddonsRouter } from "../package-addons/router";
import { packageFeaturesRouter } from "../package-features/router";
import { ServicePackageService } from "./service";

const manageServices = operatorProcedure(StaffPermission.manage_services);

export const servicePackagesRouter = o.services.packages.router({
  create: manageServices.services.packages.create.handler(
    async ({ input }) => await ServicePackageService.create(input)
  ),

  update: manageServices.services.packages.update.handler(
    async ({ input }) => await ServicePackageService.update(input)
  ),

  list: publicProcedure.services.packages.list.handler(
    async ({ input }) => await ServicePackageService.list(input)
  ),

  get: publicProcedure.services.packages.get.handler(
    async ({ input }) => await ServicePackageService.get(input)
  ),

  features: packageFeaturesRouter,
  addons: packageAddonsRouter,
});
