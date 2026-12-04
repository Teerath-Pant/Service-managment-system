import { oc } from "@orpc/contract";
import { idInputSchema } from "@repo/schemas/global";
import { packageFeatureSchemas } from "@repo/schemas/package-feature";
import {
  offsetPaginationInputSchema,
  offsetPaginationOutputSchema,
} from "@repo/schemas/pagination";

export const packageFeaturesContract = {
  create: oc
    .input(packageFeatureSchemas.createSchema)
    .output(packageFeatureSchemas.outputSchema),

  update: oc
    .input(packageFeatureSchemas.updateSchema)
    .output(packageFeatureSchemas.outputSchema),

  list: oc
    .input(
      offsetPaginationInputSchema.extend({
        package: idInputSchema,
      })
    )
    .output(offsetPaginationOutputSchema(packageFeatureSchemas.outputSchema)),

  get: oc.input(idInputSchema).output(packageFeatureSchemas.outputSchema),
};
