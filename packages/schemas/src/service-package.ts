import { z } from "zod";

import { nonNegativeDecimalSchema } from "./decimal";
import { createCrudSchemas } from "./utils/factory";

const fields = {
  subcategoryId: z.uuid(),
  name: z.string(),
  description: z.string().nullable(),
  image: z.string().nullable(),
  durationMinutes: z.number(),
  basePrice: nonNegativeDecimalSchema({ fieldName: "Base Price" }),
  discountPrice: nonNegativeDecimalSchema({
    fieldName: "Discount Price",
  }).nullable(),
  taxPercentage: nonNegativeDecimalSchema({ fieldName: "Tax Percentage" }),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
};

const crud = createCrudSchemas(fields, []);

// franchiseId: null = a global item, set = the franchise that owns it.
export const servicePackageSchemas = {
  ...crud,
  outputSchema: crud.outputSchema.extend({ franchiseId: z.uuid().nullable() }),
};

export type CreateServicePackageInput = z.input<
  typeof servicePackageSchemas.createSchema
>;
export type UpdateServicePackageInput = z.input<
  typeof servicePackageSchemas.updateSchema
>;

export type CreateServicePackageParsed = z.output<
  typeof servicePackageSchemas.createSchema
>;
export type UpdateServicePackageParsed = z.output<
  typeof servicePackageSchemas.updateSchema
>;

export type ServicePackageOutput = z.output<
  typeof servicePackageSchemas.outputSchema
>;
