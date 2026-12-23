import { oc } from "@orpc/contract";
import { idInputSchema } from "@repo/schemas/global";
import { bannerSchemas } from "@repo/schemas/banner";
import { z } from "zod";

export const bannersContract = {
  create: oc
    .input(bannerSchemas.createSchema)
    .output(bannerSchemas.outputSchema),

  update: oc
    .input(bannerSchemas.updateSchema)
    .output(bannerSchemas.outputSchema),

  delete: oc.input(idInputSchema).output(z.object({ ok: z.literal(true) })),

  // Everything, for the admin.
  list: oc.input(z.void()).output(z.array(bannerSchemas.outputSchema)),

  // Active banners for one service page: that sub-category's own, plus the
  // ones meant for every page.
  forSubCategory: oc
    .input(
      z.object({ subCategoryId: z.uuid(), postalCode: z.string().optional() })
    )
    .output(z.array(bannerSchemas.outputSchema)),

  // Active banners for the home page: every active one for this area, whatever
  // service page it points to.
  forHome: oc
    .input(z.object({ postalCode: z.string().optional() }))
    .output(z.array(bannerSchemas.outputSchema)),
};
