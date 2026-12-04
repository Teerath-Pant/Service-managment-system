import { z } from "zod";

import { nonNegativeDecimalSchema } from "./decimal";
import { createCrudSchemas } from "./utils/factory";

const fields = {
  packageId: z.uuid(),
  name: z.string(),
  price: nonNegativeDecimalSchema({ fieldName: "Price" }),
  isActive: z.boolean(),
};

export const packageAddonSchemas = createCrudSchemas(fields, []);

export type CreatePackageAddonInput = z.input<
  typeof packageAddonSchemas.createSchema
>;
export type UpdatePackageAddonInput = z.input<
  typeof packageAddonSchemas.updateSchema
>;

export type CreatePackageAddonParsed = z.output<
  typeof packageAddonSchemas.createSchema
>;
export type UpdatePackageAddonParsed = z.output<
  typeof packageAddonSchemas.updateSchema
>;

export type PackageAddonOutput = z.output<
  typeof packageAddonSchemas.outputSchema
>;
