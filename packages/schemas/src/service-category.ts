import { z } from "zod";

import { createCrudSchemas } from "./utils/factory";

const fields = {
  name: z.string(),
  slug: z.string(),
  icon: z.string().nullable(),
  image: z.string().nullable(),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  sortOrder: z.number().default(0),
};

const crud = createCrudSchemas(fields, ["slug"]);

// franchiseId: null = a global item, set = the franchise that owns it.
export const serviceCategorySchemas = {
  ...crud,
  outputSchema: crud.outputSchema.extend({ franchiseId: z.uuid().nullable() }),
};

export type CreateServiceCategoryInput = z.input<
  typeof serviceCategorySchemas.createSchema
>;
export type UpdateServiceCategoryInput = z.input<
  typeof serviceCategorySchemas.updateSchema
>;

export type CreateServiceCategoryParsed = z.output<
  typeof serviceCategorySchemas.createSchema
>;
export type UpdateServiceCategoryParsed = z.output<
  typeof serviceCategorySchemas.updateSchema
>;

export type ServiceCategoryOutput = z.output<
  typeof serviceCategorySchemas.outputSchema
>;
