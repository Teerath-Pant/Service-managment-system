import { oc } from "@orpc/contract";
import { idInputSchema } from "@repo/schemas/global";
import {
  offsetPaginationInputSchema,
  offsetPaginationOutputSchema,
} from "@repo/schemas/pagination";
import { partnerServiceSchemas } from "@repo/schemas/partner-service";
import { z } from "zod";

export const partnerServicesContract = {
  add: oc
    .input(partnerServiceSchemas.createSchema)
    .output(partnerServiceSchemas.outputSchema),

  remove: oc.input(idInputSchema).output(partnerServiceSchemas.outputSchema),

  list: oc
    .input(offsetPaginationInputSchema)
    .output(offsetPaginationOutputSchema(partnerServiceSchemas.outputSchema)),

  toggleActive: oc
    .input(z.object({ id: z.uuid(), isActive: z.boolean() }))
    .output(partnerServiceSchemas.outputSchema),
};
