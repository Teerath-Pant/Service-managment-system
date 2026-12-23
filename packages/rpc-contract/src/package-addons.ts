import { oc } from "@orpc/contract";
import { z } from "zod";
import { idInputSchema } from "@repo/schemas/global";
import { packageAddonSchemas } from "@repo/schemas/package-addon";
import {
  offsetPaginationInputSchema,
  offsetPaginationOutputSchema,
} from "@repo/schemas/pagination";

export const packageAddonsContract = {
  create: oc
    .input(packageAddonSchemas.createSchema)
    .output(packageAddonSchemas.outputSchema),

  update: oc
    .input(packageAddonSchemas.updateSchema)
    .output(packageAddonSchemas.outputSchema),

  delete: oc.input(idInputSchema).output(z.object({ ok: z.literal(true) })),

  list: oc
    .input(
      offsetPaginationInputSchema.extend({
        package: idInputSchema,
      })
    )
    .output(offsetPaginationOutputSchema(packageAddonSchemas.outputSchema)),

  get: oc.input(idInputSchema).output(packageAddonSchemas.outputSchema),
};
