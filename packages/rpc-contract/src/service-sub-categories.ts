import { oc } from "@orpc/contract";
import { idOrSlugInputSchema } from "@repo/schemas/global";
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
      })
    )
    .output(
      offsetPaginationOutputSchema(serviceSubCategorySchemas.outputSchema)
    ),

  get: oc
    .input(idOrSlugInputSchema)
    .output(serviceSubCategorySchemas.outputSchema),
};
