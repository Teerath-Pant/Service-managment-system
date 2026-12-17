import { oc } from "@orpc/contract";
import { idInputSchema, idOrSlugInputSchema } from "@repo/schemas/global";
import { z } from "zod";
import {
  offsetPaginationInputSchema,
  offsetPaginationOutputSchema,
} from "@repo/schemas/pagination";
import { serviceSubCategorySchemas } from "@repo/schemas/service-sub-category";

export const serviceSubCategoriesContract = {
  create: oc
    .input(serviceSubCategorySchemas.createSchema)
    .output(serviceSubCategorySchemas.outputSchema),

  update: oc
    .input(serviceSubCategorySchemas.updateSchema)
    .output(serviceSubCategorySchemas.outputSchema),

  list: oc
    .input(
      offsetPaginationInputSchema.extend({
        category: idOrSlugInputSchema.optional(),
        postalCode: z.string().optional(),
      })
    )
    .output(
      offsetPaginationOutputSchema(serviceSubCategorySchemas.outputSchema)
    ),

  get: oc
    .input(idOrSlugInputSchema)
    .output(serviceSubCategorySchemas.outputSchema),

  // Refused once any booking used it: turn it inactive instead.
  delete: oc.input(idInputSchema).output(z.object({ ok: z.literal(true) })),
};
