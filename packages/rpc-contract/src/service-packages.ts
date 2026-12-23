import { oc } from "@orpc/contract";
import { idInputSchema, idOrSlugInputSchema } from "@repo/schemas/global";
import {
  offsetPaginationInputSchema,
  offsetPaginationOutputSchema,
} from "@repo/schemas/pagination";
import { servicePackageSchemas } from "@repo/schemas/service-package";
import { z } from "zod";

export const servicePackagesContract = {
  create: oc
    .input(servicePackageSchemas.createSchema)
    .output(servicePackageSchemas.outputSchema),

  update: oc
    .input(servicePackageSchemas.updateSchema)
    .output(servicePackageSchemas.outputSchema),

  list: oc
    .input(
      offsetPaginationInputSchema.extend({
        subCategory: idOrSlugInputSchema.optional(),
        isFeatured: z.boolean().optional(),
        postalCode: z.string().optional(),
        // Words to find in a package's name, description, sub-category or category (each must start a word).
        search: z.string().trim().max(100).optional(),
      })
    )
    .output(offsetPaginationOutputSchema(servicePackageSchemas.outputSchema)),

  get: oc.input(idInputSchema).output(servicePackageSchemas.outputSchema),
};
