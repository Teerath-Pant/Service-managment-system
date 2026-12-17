import { oc } from "@orpc/contract";
import { idInputSchema, idOrSlugInputSchema } from "@repo/schemas/global";
import {
  offsetPaginationInputSchema,
  offsetPaginationOutputSchema,
} from "@repo/schemas/pagination";
import { serviceCategorySchemas } from "@repo/schemas/service-category";
import { servicePackageSchemas } from "@repo/schemas/service-package";
import { z } from "zod";

export const serviceCategoriesContract = {
  create: oc
    .input(serviceCategorySchemas.createSchema)
    .output(serviceCategorySchemas.outputSchema),

  update: oc
    .input(serviceCategorySchemas.updateSchema)
    .output(serviceCategorySchemas.outputSchema),

  list: oc
    .input(
      offsetPaginationInputSchema.extend({ postalCode: z.string().optional() })
    )
    .output(offsetPaginationOutputSchema(serviceCategorySchemas.outputSchema)),

  // Deletes its sub-categories and packages too. Refused once any booking
  // used them: turn it inactive instead.
  delete: oc.input(idInputSchema).output(z.object({ ok: z.literal(true) })),

  get: oc
    .input(idOrSlugInputSchema)
    .output(serviceCategorySchemas.outputSchema),

  homeFeatured: oc
    .input(z.object({ postalCode: z.string().optional() }).optional()).output(
    z.array(
      serviceCategorySchemas.outputSchema.extend({
        packages: z.array(servicePackageSchemas.outputSchema),
      })
    )
  ),
};
