import { z } from "zod";

import { createCrudSchemas } from "./utils/factory";

const fields = {
  franchiseId: z.uuid().nullable().optional(),
  title: z.string(),
  subtitle: z.string().nullable(),
  image: z.string().nullable(),
  subCategoryId: z.uuid().nullable(),
  sortOrder: z.number().default(0),
  isActive: z.boolean().default(true),
};

export const bannerSchemas = createCrudSchemas(fields, ["franchiseId"]);

export type CreateBannerInput = z.input<typeof bannerSchemas.createSchema>;
export type UpdateBannerInput = z.input<typeof bannerSchemas.updateSchema>;
export type BannerOutput = z.output<typeof bannerSchemas.outputSchema>;
