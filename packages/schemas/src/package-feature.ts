import { z } from "zod";

import { createCrudSchemas } from "./utils/factory";

const fields = {
  packageId: z.uuid(),
  title: z.string(),
  displayOrder: z.number(),
};

export const packageFeatureSchemas = createCrudSchemas(fields, []);

export type CreatePackageFeatureInput = z.input<
  typeof packageFeatureSchemas.createSchema
>;
export type UpdatePackageFeatureInput = z.input<
  typeof packageFeatureSchemas.updateSchema
>;

export type CreatePackageFeatureParsed = z.output<
  typeof packageFeatureSchemas.createSchema
>;
export type UpdatePackageFeatureParsed = z.output<
  typeof packageFeatureSchemas.updateSchema
>;

export type PackageFeatureOutput = z.output<
  typeof packageFeatureSchemas.outputSchema
>;
