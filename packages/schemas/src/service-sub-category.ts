import { z } from "zod";

import { createCrudSchemas } from "./utils/factory";

const fields = {
  categoryId: z.uuid(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  image: z.string().nullable(),
  isActive: z.boolean().default(true),
};

const crud = createCrudSchemas(fields, ["slug"]);

// franchiseId: null = a global item, set = the franchise that owns it.
export const serviceSubCategorySchemas = {
  ...crud,
  outputSchema: crud.outputSchema.extend({ franchiseId: z.uuid().nullable() }),
};

export type CreateServiceSubCategoryInput = z.input<
  typeof serviceSubCategorySchemas.createSchema
>;
export type UpdateServiceSubCategoryInput = z.input<
  typeof serviceSubCategorySchemas.updateSchema
>;

export type CreateServiceSubCategoryParsed = z.output<
  typeof serviceSubCategorySchemas.createSchema
>;
export type UpdateServiceSubCategoryParsed = z.output<
  typeof serviceSubCategorySchemas.updateSchema
>;

export type ServiceSubCategoryOutput = z.output<
  typeof serviceSubCategorySchemas.outputSchema
>;
