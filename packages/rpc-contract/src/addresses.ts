import { oc } from "@orpc/contract";
import { addressSchemas } from "@repo/schemas/address";
import { idInputSchema } from "@repo/schemas/global";
import {
  offsetPaginationInputSchema,
  offsetPaginationOutputSchema,
} from "@repo/schemas/pagination";

export const addressesContract = {
  create: oc
    .input(addressSchemas.createSchema)
    .output(addressSchemas.outputSchema),

  update: oc
    .input(addressSchemas.updateSchema)
    .output(addressSchemas.outputSchema),

  list: oc
    .input(offsetPaginationInputSchema)
    .output(offsetPaginationOutputSchema(addressSchemas.outputSchema)),

  get: oc.input(idInputSchema).output(addressSchemas.outputSchema),
};
